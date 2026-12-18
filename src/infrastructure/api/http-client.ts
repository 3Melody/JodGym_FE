import { platform } from '@/platform';
import { type AuthUser, useSyncSessionStore } from '../sync/sync-store';

export const AUTH_STORAGE_KEY = 'jodgym_auth_session_v1';

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ??
  'http://localhost:8787';

export class ApiHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiHttpError';
    this.status = status;
    this.code = code;
  }
}

interface StoredAuthPayload {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export async function persistAuthSession(payload: StoredAuthPayload): Promise<void> {
  useSyncSessionStore.getState().setAuthSession(payload);
  await platform.storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
}

export async function clearPersistedAuthSession(): Promise<void> {
  useSyncSessionStore.getState().clearAuthSession();
  await platform.storage.removeItem(AUTH_STORAGE_KEY);
}

export async function hydratePersistedAuthSession(): Promise<StoredAuthPayload | null> {
  const raw = await platform.storage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    useSyncSessionStore.getState().setHydrated(true);
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as StoredAuthPayload;
    if (parsed?.user?.id && parsed.accessToken && parsed.refreshToken) {
      useSyncSessionStore.getState().setAuthSession(parsed);
      useSyncSessionStore.getState().setHydrated(true);
      return parsed;
    }
  } catch {
    // Corrupted local session JSON
  }

  await clearPersistedAuthSession();
  useSyncSessionStore.getState().setHydrated(true);
  return null;
}

let inflightRefresh: Promise<string | null> | null = null;

async function refreshAccessTokenSingleFlight(): Promise<string | null> {
  if (inflightRefresh) {
    return inflightRefresh;
  }

  inflightRefresh = (async () => {
    const { refreshToken } = useSyncSessionStore.getState();
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) {
        if (res.status === 401) {
          await clearPersistedAuthSession();
        }
        return null;
      }

      const json = (await res.json()) as {
        ok: boolean;
        data: StoredAuthPayload;
      };

      if (json.ok && json.data?.accessToken) {
        await persistAuthSession(json.data);
        return json.data.accessToken;
      }
      return null;
    } catch {
      return null;
    } finally {
      inflightRefresh = null;
    }
  })();

  return inflightRefresh;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit & { skipAuth?: boolean } = {},
): Promise<T> {
  const { skipAuth, headers: customHeaders, ...rest } = init;
  const state = useSyncSessionStore.getState();

  const buildHeaders = (token: string | null): HeadersInit => ({
    'Content-Type': 'application/json',
    ...(customHeaders ?? {}),
    ...(!skipAuth && token ? { Authorization: `Bearer ${token}` } : {}),
  });

  let res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: buildHeaders(state.accessToken),
  });

  if (res.status === 401 && !skipAuth && state.refreshToken) {
    const freshToken = await refreshAccessTokenSingleFlight();
    if (freshToken) {
      res = await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        headers: buildHeaders(freshToken),
      });
    }
  }

  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const errObj = (parsed as { error?: { code?: string; message?: string } } | null)
      ?.error;
    throw new ApiHttpError(
      res.status,
      errObj?.code ?? `HTTP_${res.status}`,
      errObj?.message ?? `Request failed with status ${res.status}`,
    );
  }

  return parsed as T;
}
