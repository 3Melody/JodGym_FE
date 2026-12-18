import { Outlet } from '@tanstack/react-router';
import { Dumbbell } from 'lucide-react';
import { useEffect } from 'react';
import { RestTimerBar } from '@/features/workout/components/RestTimerBar';
import { hydratePersistedAuthSession } from '@/infrastructure/api/http-client';
import { ensureLocalBootstrap, GUEST_USER_ID } from '@/infrastructure/db/dexie-db';
import { syncEngine } from '@/infrastructure/sync/sync-engine';
import { useSyncSessionStore } from '@/infrastructure/sync/sync-store';
import { queryClient } from '@/lib/query-client';
import { BottomTabNav } from './BottomTabNav';
import { SyncStatusBadge } from './SyncStatusBadge';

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
    <div className="min-h-dvh bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-zinc-950/90 backdrop-blur-md px-4 py-3">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Dumbbell className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-none tracking-tight">
                JodGym <span className="text-primary">จดยิม</span>
              </h1>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Progressive Overload &amp; Macro
              </p>
            </div>
          </div>

          <SyncStatusBadge />
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 px-3.5 pt-4 pb-28">
        {isHydrated ? (
          <Outlet />
        ) : (
          <div className="py-16 text-center text-sm text-muted-foreground">
            กำลังเตรียมฐานข้อมูลในเครื่อง...
          </div>
        )}
      </main>

      <RestTimerBar />
      <BottomTabNav />
    </div>
  );
}
