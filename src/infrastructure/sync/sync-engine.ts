import type { SyncEntityTable, SyncPullResponse, SyncPushPayload } from '@/domain';
import { queryClient } from '@/lib/query-client';
import { platform } from '@/platform';
import { ApiHttpError, apiRequest } from '../api/http-client';
import { GUEST_USER_ID, localDb, type SyncOutboxEntry } from '../db/dexie-db';
import {
  buildSyncPushPayload,
  coalesceAndOrderOutboxEntries,
  computeBackoffDelayMs,
  shouldApplyRemoteChange,
} from './outbox-coalescer';
import { useSyncSessionStore } from './sync-store';

const SYNC_SEQ_META_KEY = 'last_sync_seq';
const LAST_SYNC_ISO_META_KEY = 'last_synced_at';

class OfflineSyncEngine {
  private isRunning = false;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private unsubscribeNetwork: (() => void) | null = null;
  private started = false;

  async start(): Promise<void> {
    if (this.started) return;
    this.started = true;

    void platform.storage.ensurePersistentStorage();

    const netStatus = await platform.network.getStatus();
    useSyncSessionStore.getState().setOnline(netStatus.connected);

    const lastSyncedMeta = await localDb.sync_meta.get(LAST_SYNC_ISO_META_KEY);
    if (lastSyncedMeta?.value) {
      useSyncSessionStore.getState().setSyncResult({
        lastSyncedAt: lastSyncedMeta.value,
        lastError: null,
      });
    }

    await this.refreshQueueCounts();

    this.unsubscribeNetwork = platform.network.subscribe(({ connected }) => {
      useSyncSessionStore.getState().setOnline(connected);
      if (connected) {
        void this.syncNow();
      }
    });

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          void this.syncNow();
        }
      });
    }

    if (netStatus.connected && useSyncSessionStore.getState().user) {
      void this.syncNow();
    }
  }

  stop(): void {
    this.unsubscribeNetwork?.();
    this.unsubscribeNetwork = null;
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    this.started = false;
  }

  async refreshQueueCounts(): Promise<void> {
    const [pendingCount, failedCount] = await Promise.all([
      localDb.sync_outbox.where('status').equals('pending').count(),
      localDb.sync_outbox.where('status').equals('failed').count(),
    ]);
    useSyncSessionStore.getState().setQueueCounts({ pendingCount, failedCount });
  }

  scheduleDebouncedSync(delayMs = 700): void {
    void this.refreshQueueCounts();
    const { isOnline, user, activeUserId } = useSyncSessionStore.getState();
    if (!isOnline || !user || activeUserId === GUEST_USER_ID) {
      return;
    }
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      void this.syncNow();
    }, delayMs);
  }

  async retryFailedEntries(): Promise<void> {
    const failed = await localDb.sync_outbox
      .where('status')
      .equals('failed')
      .toArray();
    if (failed.length === 0) return;

    await localDb.sync_outbox.bulkPut(
      failed.map((item) => ({
        ...item,
        status: 'pending' as const,
        attempts: 0,
        nextRetryAt: 0,
        lastError: null,
      })),
    );
    await this.refreshQueueCounts();
    await this.syncNow();
  }

  async syncNow(): Promise<boolean> {
    if (this.isRunning) return false;
    const state = useSyncSessionStore.getState();
    if (!state.isOnline || !state.user || state.activeUserId === GUEST_USER_ID) {
      await this.refreshQueueCounts();
      return false;
    }

    this.isRunning = true;
    useSyncSessionStore.getState().setSyncing(true);

    try {
      await this.pushPendingOutbox();
      await this.pullRemoteDeltas();

      const nowIso = new Date().toISOString();
      await localDb.sync_meta.put({ key: LAST_SYNC_ISO_META_KEY, value: nowIso });
      useSyncSessionStore.getState().setSyncResult({
        lastSyncedAt: nowIso,
        lastError: null,
      });
      await this.refreshQueueCounts();
      queryClient.invalidateQueries();
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ซิงก์ข้อมูลไม่สำเร็จ';
      useSyncSessionStore.getState().setSyncResult({ lastError: msg });
      await this.refreshQueueCounts();
      return false;
    } finally {
      this.isRunning = false;
      useSyncSessionStore.getState().setSyncing(false);
    }
  }

  private async pushPendingOutbox(): Promise<void> {
    const now = Date.now();
    const rawPending = await localDb.sync_outbox
      .where('status')
      .equals('pending')
      .filter((entry) => entry.nextRetryAt <= now)
      .toArray();

    if (rawPending.length === 0) {
      return;
    }

    const ordered = coalesceAndOrderOutboxEntries(rawPending);
    const batchPayload = buildSyncPushPayload(ordered);

    try {
      const res = await apiRequest<{
        ok: true;
        applied: SyncPushPayload;
      }>('/api/v1/sync/push', {
        method: 'POST',
        body: JSON.stringify(batchPayload),
      });

      await this.applyServerConfirmedRows(res.applied, ordered);
    } catch (err) {
      const isPermanent4xx =
        err instanceof ApiHttpError &&
        err.status >= 400 &&
        err.status < 500 &&
        err.status !== 401 &&
        err.status !== 429;

      const updatedOutbox: SyncOutboxEntry[] = ordered.map((entry) => {
        const nextAttempts = entry.attempts + 1;
        return {
          ...entry,
          attempts: nextAttempts,
          status: isPermanent4xx || nextAttempts >= 8 ? 'failed' : 'pending',
          lastError: err instanceof Error ? err.message : 'Push failed',
          nextRetryAt: isPermanent4xx
            ? 0
            : Date.now() + computeBackoffDelayMs(nextAttempts),
        };
      });

      await localDb.sync_outbox.bulkPut(updatedOutbox);
      throw err;
    }
  }

  private async applyServerConfirmedRows(
    applied: SyncPushPayload,
    pushedEntries: readonly SyncOutboxEntry[],
  ): Promise<void> {
    await localDb.transaction(
      'rw',
      [
        localDb.profiles,
        localDb.exercises,
        localDb.workout_presets,
        localDb.workout_sessions,
        localDb.workout_sets,
        localDb.food_items,
        localDb.food_logs,
        localDb.body_checkins,
        localDb.sync_outbox,
      ],
      async () => {
        for (const row of applied.profiles) {
          await localDb.profiles.put({ ...row, _syncState: 'synced' });
        }
        for (const row of applied.exercises) {
          await localDb.exercises.put({ ...row, _syncState: 'synced' });
        }
        for (const row of applied.workout_presets ?? []) {
          await localDb.workout_presets.put({ ...row, _syncState: 'synced' });
        }
        for (const row of applied.workout_sessions) {
          await localDb.workout_sessions.put({ ...row, _syncState: 'synced' });
        }
        for (const row of applied.workout_sets) {
          await localDb.workout_sets.put({ ...row, _syncState: 'synced' });
        }
        for (const row of applied.food_items) {
          await localDb.food_items.put({ ...row, _syncState: 'synced' });
        }
        for (const row of applied.food_logs) {
          await localDb.food_logs.put({ ...row, _syncState: 'synced' });
        }
        for (const row of applied.body_checkins ?? []) {
          await localDb.body_checkins.put({ ...row, _syncState: 'synced' });
        }

        // Remove outbox entry ONLY if no newer local mutation arrived during the HTTP flight!
        for (const pushed of pushedEntries) {
          const current = await localDb.sync_outbox
            .where('[entityTable+entityId]')
            .equals([pushed.entityTable, pushed.entityId])
            .first();
          if (current && current.updatedAt === pushed.updatedAt && current.seq) {
            await localDb.sync_outbox.delete(current.seq);
          }
        }
      },
    );
  }

  private async pullRemoteDeltas(): Promise<void> {
    const seqMeta = await localDb.sync_meta.get(SYNC_SEQ_META_KEY);
    let cursor = seqMeta ? Number(seqMeta.value) || 0 : 0;
    let safetyPages = 0;

    while (safetyPages < 20) {
      safetyPages += 1;
      const res = await apiRequest<SyncPullResponse>(
        `/api/v1/sync/pull?after_seq=${cursor}&limit=500`,
      );

      await this.mergePulledChanges(res.changes);

      cursor = res.nextSeq;
      await localDb.sync_meta.put({
        key: SYNC_SEQ_META_KEY,
        value: String(cursor),
      });

      if (!res.hasMore) {
        break;
      }
    }
  }

  private async mergePulledChanges(changes: SyncPushPayload): Promise<void> {
    await localDb.transaction(
      'rw',
      [
        localDb.profiles,
        localDb.exercises,
        localDb.workout_presets,
        localDb.workout_sessions,
        localDb.workout_sets,
        localDb.food_items,
        localDb.food_logs,
        localDb.body_checkins,
        localDb.sync_outbox,
      ],
      async () => {
        const checkGuard = async (
          table: SyncEntityTable,
          id: string,
          remoteUpdatedAt: string,
        ): Promise<boolean> => {
          const pending = await localDb.sync_outbox
            .where('[entityTable+entityId]')
            .equals([table, id])
            .first();

          const apply = shouldApplyRemoteChange({
            remoteUpdatedAt,
            localPendingOutboxUpdatedAt: pending?.updatedAt ?? null,
          });

          if (apply && pending?.seq) {
            await localDb.sync_outbox.delete(pending.seq);
          }
          return apply;
        };

        for (const row of changes.profiles) {
          if (await checkGuard('profiles', row.id, row.updatedAt)) {
            const existingByUser = await localDb.profiles
              .where('userId')
              .equals(row.userId)
              .first();
            if (existingByUser && existingByUser.id !== row.id) {
              await localDb.profiles.delete(existingByUser.id);
            }
            await localDb.profiles.put({ ...row, _syncState: 'synced' });
          }
        }
        for (const row of changes.exercises) {
          if (await checkGuard('exercises', row.id, row.updatedAt)) {
            await localDb.exercises.put({ ...row, _syncState: 'synced' });
          }
        }
        for (const row of changes.workout_presets ?? []) {
          if (await checkGuard('workout_presets', row.id, row.updatedAt)) {
            await localDb.workout_presets.put({ ...row, _syncState: 'synced' });
          }
        }
        for (const row of changes.food_items) {
          if (await checkGuard('food_items', row.id, row.updatedAt)) {
            await localDb.food_items.put({ ...row, _syncState: 'synced' });
          }
        }
        for (const row of changes.workout_sessions) {
          if (await checkGuard('workout_sessions', row.id, row.updatedAt)) {
            await localDb.workout_sessions.put({ ...row, _syncState: 'synced' });
          }
        }
        for (const row of changes.workout_sets) {
          if (await checkGuard('workout_sets', row.id, row.updatedAt)) {
            await localDb.workout_sets.put({ ...row, _syncState: 'synced' });
          }
        }
        for (const row of changes.food_logs) {
          if (await checkGuard('food_logs', row.id, row.updatedAt)) {
            await localDb.food_logs.put({ ...row, _syncState: 'synced' });
          }
        }
        for (const row of changes.body_checkins ?? []) {
          if (await checkGuard('body_checkins', row.id, row.updatedAt)) {
            await localDb.body_checkins.put({ ...row, _syncState: 'synced' });
          }
        }
      },
    );
  }
}

export const syncEngine = new OfflineSyncEngine();
