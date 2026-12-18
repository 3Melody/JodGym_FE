import { create } from 'zustand';
import { GUEST_USER_ID } from '../db/dexie-db';

export interface AuthUser {
  id: string;
  email: string;
}

export interface SyncSessionState {
  isHydrated: boolean;
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  activeUserId: string;
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  failedCount: number;
  lastSyncedAt: string | null;
  lastError: string | null;

  setAuthSession: (params: {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
  }) => void;
  clearAuthSession: () => void;
  setHydrated: (hydrated: boolean) => void;
  setOnline: (online: boolean) => void;
  setSyncing: (syncing: boolean) => void;
  setQueueCounts: (counts: { pendingCount: number; failedCount: number }) => void;
  setSyncResult: (params: { lastSyncedAt?: string; lastError: string | null }) => void;
}

export const useSyncSessionStore = create<SyncSessionState>((set) => ({
  isHydrated: false,
  user: null,
  accessToken: null,
  refreshToken: null,
  activeUserId: GUEST_USER_ID,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  isSyncing: false,
  pendingCount: 0,
  failedCount: 0,
  lastSyncedAt: null,
  lastError: null,

  setAuthSession: ({ user, accessToken, refreshToken }) =>
    set({
      user,
      accessToken,
      refreshToken,
      activeUserId: user.id,
      lastError: null,
    }),

  clearAuthSession: () =>
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      activeUserId: GUEST_USER_ID,
      isSyncing: false,
    }),

  setHydrated: (isHydrated) => set({ isHydrated }),
  setOnline: (isOnline) => set({ isOnline }),
  setSyncing: (isSyncing) => set({ isSyncing }),
  setQueueCounts: ({ pendingCount, failedCount }) =>
    set({ pendingCount, failedCount }),
  setSyncResult: ({ lastSyncedAt, lastError }) =>
    set((prev) => ({
      lastSyncedAt: lastSyncedAt ?? prev.lastSyncedAt,
      lastError,
    })),
}));
