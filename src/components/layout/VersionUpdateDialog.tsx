import { Check, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { APP_RELEASES, APP_VERSION, type AppReleaseEntry } from '@/config/releases';

const SEEN_VERSION_STORAGE_KEY = 'jodgym_seen_version_v1';

function ReleaseCardItem({
  release,
  isLatest,
}: {
  release: AppReleaseEntry;
  isLatest: boolean;
}) {
  return (
    <div className="min-w-0 space-y-3 rounded-2xl bg-fill/[0.04] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-xs font-bold tabular-nums text-brand">
            v{release.version}
          </span>
          {isLatest && (
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              เวอร์ชันปัจจุบัน
            </span>
          )}
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">
          {release.dateLabel}
        </span>
      </div>

      <div className="space-y-1">
        <h4 className="text-base font-bold leading-snug tracking-tight">
          {release.title}
        </h4>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {release.summary}
        </p>
      </div>

      <ul className="space-y-2 pt-0.5">
        {release.highlights.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
              <Check className="h-2.5 w-2.5 stroke-[3px]" />
            </span>
            <span className="min-w-0 flex-1 text-foreground/90">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Automatically pops up once whenever `APP_VERSION` advances past the user's last seen version.
 */
export function AutoVersionAnnouncement() {
  const [open, setOpen] = useState(false);
  const latestRelease = APP_RELEASES[0];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const seen = window.localStorage.getItem(SEEN_VERSION_STORAGE_KEY);
      if (seen !== APP_VERSION) {
        setOpen(true);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  function markSeenAndClose() {
    try {
      window.localStorage.setItem(SEEN_VERSION_STORAGE_KEY, APP_VERSION);
    } catch {
      // Ignore
    }
    setOpen(false);
  }

  if (!latestRelease) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          markSeenAndClose();
        }
      }}
    >
      <DialogContent className="overflow-hidden">
        <DialogHeader>
          <div className="mb-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1 text-xs font-semibold tabular-nums text-brand">
            <Sparkles className="h-3.5 w-3.5" />
            มีอะไรใหม่ใน v{latestRelease.version}
          </div>
          <DialogTitle>{latestRelease.title}</DialogTitle>
        </DialogHeader>

        <div className="max-h-[52dvh] min-w-0 space-y-3 overflow-y-auto overscroll-contain pr-0.5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {latestRelease.summary}
          </p>

          <div className="space-y-2.5 rounded-2xl bg-fill/[0.05] p-3.5">
            {latestRelease.highlights.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 text-sm leading-relaxed"
              >
                <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                  <Check className="h-2.5 w-2.5 stroke-[3px]" />
                </span>
                <span className="min-w-0 flex-1">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <Button
          type="button"
          size="lg"
          className="w-full shrink-0"
          onClick={markSeenAndClose}
        >
          รับทราบ · เริ่มใช้งาน
        </Button>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Full browsable changelog modal accessible anytime from Settings.
 */
export function VersionHistoryDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden">
        <DialogHeader>
          <DialogTitle>ประวัติการอัปเดตเวอร์ชัน</DialogTitle>
        </DialogHeader>

        <div className="max-h-[58dvh] min-w-0 space-y-3 overflow-y-auto overscroll-contain pr-0.5">
          {APP_RELEASES.map((rel, idx) => (
            <ReleaseCardItem
              key={rel.version}
              release={rel}
              isLatest={idx === 0}
            />
          ))}
        </div>

        <Button
          type="button"
          variant="secondary"
          className="w-full shrink-0"
          onClick={() => onOpenChange(false)}
        >
          ปิดหน้าต่าง
        </Button>
      </DialogContent>
    </Dialog>
  );
}
