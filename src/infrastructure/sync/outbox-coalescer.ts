import type {
  BodyCheckin,
  Exercise,
  FoodItem,
  FoodLog,
  Profile,
  SyncEntityTable,
  SyncPushPayload,
  WorkoutPreset,
  WorkoutSession,
  WorkoutSet,
} from '@/domain';
import { type SyncOutboxEntry, TABLE_SYNC_PRIORITY } from '../db/dexie-db';

/**
 * Pure helper (100% unit-testable in Node without IndexedDB):
 * Coalesces a stream of offline mutations by [entityTable + entityId],
 * sorts by topological Foreign-Key priority, and builds a SyncPushPayload batch.
 */
export function coalesceAndOrderOutboxEntries(
  entries: readonly SyncOutboxEntry[],
): SyncOutboxEntry[] {
  const latestByKey = new Map<string, SyncOutboxEntry>();

  for (const entry of entries) {
    const key = `${entry.entityTable}:${entry.entityId}`;
    const prev = latestByKey.get(key);
    if (!prev || Date.parse(entry.updatedAt) >= Date.parse(prev.updatedAt)) {
      latestByKey.set(key, {
        ...entry,
        priority: TABLE_SYNC_PRIORITY[entry.entityTable],
      });
    }
  }

  return Array.from(latestByKey.values()).sort((a, b) => {
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    return (a.seq ?? 0) - (b.seq ?? 0);
  });
}

export function stripLocalSyncFields<T extends Record<string, unknown>>(row: T): T {
  const copy = { ...row };
  delete copy._syncState;
  return copy;
}

export function buildSyncPushPayload(
  orderedEntries: readonly SyncOutboxEntry[],
): SyncPushPayload {
  const payload: SyncPushPayload = {
    profiles: [],
    exercises: [],
    workout_presets: [],
    workout_sessions: [],
    workout_sets: [],
    food_items: [],
    food_logs: [],
    body_checkins: [],
  };

  for (const entry of orderedEntries) {
    const clean = stripLocalSyncFields(
      entry.payload as Record<string, unknown>,
    );
    switch (entry.entityTable) {
      case 'profiles':
        payload.profiles.push(clean as unknown as Profile);
        break;
      case 'exercises':
        payload.exercises.push(clean as unknown as Exercise);
        break;
      case 'workout_presets':
        payload.workout_presets.push(clean as unknown as WorkoutPreset);
        break;
      case 'workout_sessions':
        payload.workout_sessions.push(clean as unknown as WorkoutSession);
        break;
      case 'workout_sets':
        payload.workout_sets.push(clean as unknown as WorkoutSet);
        break;
      case 'food_items':
        payload.food_items.push(clean as unknown as FoodItem);
        break;
      case 'food_logs':
        payload.food_logs.push(clean as unknown as FoodLog);
        break;
      case 'body_checkins':
        payload.body_checkins.push(clean as unknown as BodyCheckin);
        break;
    }
  }

  return payload;
}

/**
 * Decides whether an incoming remote row from `/sync/pull` should overwrite
 * the local Dexie copy when there is an unsynced pending outbox entry.
 */
export function shouldApplyRemoteChange(params: {
  remoteUpdatedAt: string;
  localPendingOutboxUpdatedAt: string | null;
}): boolean {
  if (!params.localPendingOutboxUpdatedAt) {
    return true;
  }
  return (
    Date.parse(params.remoteUpdatedAt) >
    Date.parse(params.localPendingOutboxUpdatedAt)
  );
}

export function computeBackoffDelayMs(attempts: number): number {
  const base = Math.min(300_000, 2000 * 2 ** Math.max(0, attempts - 1));
  return base;
}

export type { SyncEntityTable };
