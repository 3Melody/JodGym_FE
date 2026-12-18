import {
  type Profile,
  profileSchema,
  type UpdateProfileGoalsInput,
  updateProfileGoalsInputSchema,
} from '@/domain';
import {
  ensureLocalBootstrap,
  GUEST_USER_ID,
  localDb,
  upsertOutboxInTx,
} from '../db/dexie-db';
import { syncEngine } from '../sync/sync-engine';
import { useSyncSessionStore } from '../sync/sync-store';

export const profileRepository = {
  async getActiveProfile(): Promise<Profile> {
    const userId = useSyncSessionStore.getState().activeUserId;
    return ensureLocalBootstrap(userId);
  },

  async updateGoals(input: UpdateProfileGoalsInput): Promise<Profile> {
    const parsedInput = updateProfileGoalsInputSchema.parse(input);
    const userId = useSyncSessionStore.getState().activeUserId;
    const current = await ensureLocalBootstrap(userId);
    const nowIso = new Date().toISOString();

    const updated = profileSchema.parse({
      ...current,
      ...parsedInput,
      updatedAt: nowIso,
    });

    const isCloudUser = userId !== GUEST_USER_ID;

    await localDb.transaction(
      'rw',
      [localDb.profiles, localDb.sync_outbox],
      async () => {
        await localDb.profiles.put({
          ...updated,
          _syncState: isCloudUser ? 'pending' : 'synced',
        });
        if (isCloudUser) {
          await upsertOutboxInTx('profiles', updated.id, updated, nowIso);
        }
      },
    );

    if (isCloudUser) {
      syncEngine.scheduleDebouncedSync();
    }

    return updated;
  },
};
