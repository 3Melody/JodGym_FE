import type { GoalType, Profile, UnitSystem } from '@/domain';
import { queryClient } from '@/lib/query-client';
import {
  adoptGuestDataForUser,
  ensureLocalBootstrap,
  GUEST_USER_ID,
  localDb,
} from '../db/dexie-db';
import { syncEngine } from '../sync/sync-engine';
import { type AuthUser, useSyncSessionStore } from '../sync/sync-store';
import {
  apiRequest,
  clearPersistedAuthSession,
  persistAuthSession,
} from './http-client';

interface AuthSuccessEnvelope {
  ok: true;
  data: {
    user: AuthUser;
    profile: Profile | null;
    accessToken: string;
    refreshToken: string;
  };
}

async function finalizeAuthenticatedLogin(envelope: AuthSuccessEnvelope): Promise<void> {
  const { user, profile, accessToken, refreshToken } = envelope.data;
  await persistAuthSession({ user, accessToken, refreshToken });
  await adoptGuestDataForUser(user.id, profile);
  await ensureLocalBootstrap(user.id);
  await syncEngine.refreshQueueCounts();
  queryClient.invalidateQueries();
  void syncEngine.syncNow();
}

export const authApi = {
  async register(input: {
    email: string;
    password: string;
    displayName?: string;
    goalType?: GoalType;
    unitSystem?: UnitSystem;
  }): Promise<AuthUser> {
    const res = await apiRequest<AuthSuccessEnvelope>('/api/v1/auth/register', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(input),
    });
    await finalizeAuthenticatedLogin(res);
    return res.data.user;
  },

  async login(input: { email: string; password: string }): Promise<AuthUser> {
    const res = await apiRequest<AuthSuccessEnvelope>('/api/v1/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(input),
    });
    await finalizeAuthenticatedLogin(res);
    return res.data.user;
  },

  async loginWithOAuth(params: {
    provider: 'google' | 'apple';
    idToken: string;
    displayName?: string;
  }): Promise<AuthUser> {
    const res = await apiRequest<AuthSuccessEnvelope>(
      `/api/v1/auth/oauth/${params.provider}`,
      {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({
          idToken: params.idToken,
          displayName: params.displayName,
        }),
      },
    );
    await finalizeAuthenticatedLogin(res);
    return res.data.user;
  },

  async logout(): Promise<void> {
    const { refreshToken } = useSyncSessionStore.getState();
    if (refreshToken) {
      try {
        await apiRequest('/api/v1/auth/logout', {
          method: 'POST',
          skipAuth: true,
          body: JSON.stringify({ refreshToken }),
        });
      } catch {
        // Offline logout still clears local credentials cleanly
      }
    }
    await clearPersistedAuthSession();
    await ensureLocalBootstrap(GUEST_USER_ID);
    queryClient.invalidateQueries();
  },

  /**
   * App Store Guideline 5.1.1(v): Permanently deletes cloud user & wipes local IndexedDB.
   */
  async deleteAccountPermanently(): Promise<void> {
    const { user } = useSyncSessionStore.getState();
    if (user) {
      await apiRequest('/api/v1/users/me', {
        method: 'DELETE',
      });
    }

    await clearPersistedAuthSession();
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
        localDb.sync_meta,
      ],
      async () => {
        await Promise.all([
          localDb.profiles.clear(),
          localDb.exercises.clear(),
          localDb.workout_presets.clear(),
          localDb.workout_sessions.clear(),
          localDb.workout_sets.clear(),
          localDb.food_items.clear(),
          localDb.food_logs.clear(),
          localDb.body_checkins.clear(),
          localDb.sync_outbox.clear(),
          localDb.sync_meta.clear(),
        ]);
      },
    );

    await ensureLocalBootstrap(GUEST_USER_ID);
    await syncEngine.refreshQueueCounts();
    queryClient.invalidateQueries();
  },
};
