import { Link } from '@tanstack/react-router';
import { syncEngine } from '@/infrastructure/sync/sync-engine';
import { useSyncSessionStore } from '@/infrastructure/sync/sync-store';
import { cn } from '@/lib/utils';

/** Minimal status dot: no technical wording in the main UI. */
export function SyncStatusBadge() {
  const { user, isOnline, isSyncing, pendingCount, failedCount } =
    useSyncSessionStore();

  let dot = 'bg-zinc-500';
  let label = 'บัญชี';
  let hint: string | null = null;

  if (!isOnline) {
    dot = 'bg-amber-400';
    label = 'ออฟไลน์';
    hint = 'ออฟไลน์';
  } else if (user && failedCount > 0) {
    dot = 'bg-rose-400';
    label = 'ซิงก์ไม่สำเร็จ แตะเพื่อลองใหม่';
  } else if (user && isSyncing) {
    dot = 'animate-pulse bg-sky-400';
    label = 'กำลังซิงก์';
  } else if (user) {
    dot = pendingCount > 0 ? 'bg-sky-400' : 'bg-emerald-400';
    label = 'ซิงก์แล้ว';
  }

  const content = (
    <span className="flex min-h-[44px] min-w-[44px] items-center justify-end gap-2">
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      <span className={cn('h-2 w-2 rounded-full', dot)} />
    </span>
  );

  if (!user) {
    return (
      <Link to="/login" aria-label="เข้าสู่ระบบ">
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() =>
        void (failedCount > 0 ? syncEngine.retryFailedEntries() : syncEngine.syncNow())
      }
    >
      {content}
    </button>
  );
}
