import { QueryClient } from '@tanstack/react-query';

/**
 * Offline-First QueryClient:
 * `networkMode: 'always'` is critical because queries and mutations read/write
 * directly against Dexie (IndexedDB) locally without blocking when offline.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'always',
      staleTime: 30_000,
      gcTime: 1000 * 60 * 30,
      retry: false,
      refetchOnWindowFocus: false,
    },
    mutations: {
      networkMode: 'always',
      retry: false,
    },
  },
});
