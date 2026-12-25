import {
  type BodyCheckin,
  bodyCheckinSchema,
  getLocalIsoDate,
  profileSchema,
  type SaveBodyCheckinInput,
  saveBodyCheckinInputSchema,
} from '@/domain';
import {
  ensureLocalBootstrap,
  GUEST_USER_ID,
  localDb,
  upsertOutboxInTx,
} from '../db/dexie-db';
import { syncEngine } from '../sync/sync-engine';
import { useSyncSessionStore } from '../sync/sync-store';

export const bodyCheckinRepository = {
  async listCheckins(limit = 52): Promise<BodyCheckin[]> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const rows = await localDb.body_checkins
      .where('userId')
      .equals(userId)
      .filter((r) => r.deletedAt === null)
      .toArray();

    rows.sort((a, b) => {
      if (b.checkedDate !== a.checkedDate) {
        return b.checkedDate.localeCompare(a.checkedDate);
      }
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });

    return rows.slice(0, limit);
  },

  async saveCheckin(input: SaveBodyCheckinInput): Promise<BodyCheckin> {
    const parsed = saveBodyCheckinInputSchema.parse(input);
    const userId = useSyncSessionStore.getState().activeUserId;
    const profile = await ensureLocalBootstrap(userId);
    const nowIso = new Date().toISOString();
    const checkedDate = parsed.checkedDate ?? getLocalIsoDate();

    const record = bodyCheckinSchema.parse({
      id: crypto.randomUUID(),
      userId,
      checkedDate,
      weightKg: parsed.weightKg,
      bodyFatPercent: parsed.bodyFatPercent ?? null,
      muscleMassKg: parsed.muscleMassKg ?? null,
      waistCm: parsed.waistCm ?? null,
      notes: parsed.notes ?? null,
      createdAt: nowIso,
      updatedAt: nowIso,
      deletedAt: null,
    });

    // Keep profile bodyweight aligned with the latest check-in so e1RM stays accurate
    const updatedProfile = profileSchema.parse({
      ...profile,
      bodyweightKg: record.weightKg,
      updatedAt: nowIso,
    });

    const isCloud = userId !== GUEST_USER_ID;

    await localDb.transaction(
      'rw',
      [localDb.body_checkins, localDb.profiles, localDb.sync_outbox],
      async () => {
        await localDb.body_checkins.put({
          ...record,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        await localDb.profiles.put({
          ...updatedProfile,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('body_checkins', record.id, record, nowIso);
          await upsertOutboxInTx('profiles', updatedProfile.id, updatedProfile, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
    return record;
  },

  async softDeleteCheckin(id: string): Promise<void> {
    const existing = await localDb.body_checkins.get(id);
    if (!existing) return;

    const nowIso = new Date().toISOString();
    const tombstone = bodyCheckinSchema.parse({
      ...existing,
      deletedAt: nowIso,
      updatedAt: nowIso,
    });

    const isCloud = tombstone.userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.body_checkins, localDb.sync_outbox],
      async () => {
        await localDb.body_checkins.put({
          ...tombstone,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('body_checkins', tombstone.id, tombstone, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
  },
};
