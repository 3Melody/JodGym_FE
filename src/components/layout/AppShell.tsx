import { Outlet } from '@tanstack/react-router';
import { useEffect } from 'react';
import { RestTimerBar } from '@/features/workout/components/RestTimerBar';
import { hydratePersistedAuthSession } from '@/infrastructure/api/http-client';
import { ensureLocalBootstrap, GUEST_USER_ID } from '@/infrastructure/db/dexie-db';
import { syncEngine } from '@/infrastructure/sync/sync-engine';
import { useSyncSessionStore } from '@/infrastructure/sync/sync-store';
import { queryClient } from '@/lib/query-client';
import { BottomTabNav } from './BottomTabNav';
import { SyncStatusBadge } from './SyncStatusBadge';
import { AutoVersionAnnouncement } from './VersionUpdateDialog';

export function AppShell() {
  const isHydrated = useSyncSessionStore((s) => s.isHydrated);

  useEffect(() => {
    let mounted = true;

    async function boot() {
      const savedSession = await hydratePersistedAuthSession();
      const userId = savedSession?.user.id ?? GUEST_USER_ID;
      await ensureLocalBootstrap(userId);
      await syncEngine.start();
      if (mounted) {
        queryClient.invalidateQueries();
      }
    }

    void boot();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="shell-backdrop mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-x-hidden border-x border-fill/5 bg-background text-foreground">
      <header className="sticky top-0 z-30 bg-background/85 px-5 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-md">
        <div className="flex min-h-[44px] items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">JodGym</h1>
          <SyncStatusBadge />
        </div>
      </header>

      <main className="flex-1 px-5 pb-32 pt-2">
        {isHydrated ? (
          <Outlet />
        ) : (
          <div className="py-16 text-center text-sm text-muted-foreground">
            กำลังโหลด...
          </div>
        )}
      </main>

      <AutoVersionAnnouncement />
      <RestTimerBar />
      <BottomTabNav />
    </div>
  );
}
