import { Link } from '@tanstack/react-router';
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  HardDrive,
  RefreshCw,
} from 'lucide-react';
import { syncEngine } from '@/infrastructure/sync/sync-engine';
import { useSyncSessionStore } from '@/infrastructure/sync/sync-store';
import { cn } from '@/lib/utils';

export function SyncStatusBadge() {
  const { user, isOnline, isSyncing, pendingCount, failedCount } =
    useSyncSessionStore();

  if (!isOnline) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300">
        <CloudOff className="h-3.5 w-3.5" />
        <span>ออฟไลน์{pendingCount > 0 ? ` (${pendingCount})` : ''}</span>
      </div>
    );
  }

  if (!user) {
    return (
      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <HardDrive className="h-3.5 w-3.5 text-primary" />
        <span>ในเครื่อง • ผูก Cloud</span>
      </Link>
    );
  }

  if (isSyncing) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
        <span>กำลังซิงก์...</span>
      </div>
    );
  }

  if (failedCount > 0) {
    return (
      <button
        type="button"
        onClick={() => void syncEngine.retryFailedEntries()}
        className="inline-flex items-center gap-1.5 rounded-full border border-destructive/50 bg-destructive/15 px-2.5 py-1 text-xs font-medium text-red-300"
      >
        <AlertTriangle className="h-3.5 w-3.5" />
        <span>คิวติด ({failedCount}) • ลองใหม่</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void syncEngine.syncNow()}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
        pendingCount > 0
          ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
          : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
      )}
    >
      <CheckCircle2 className="h-3.5 w-3.5" />
      <span>{pendingCount > 0 ? `รอซิงก์ (${pendingCount})` : 'ออนไลน์'}</span>
    </button>
  );
}
