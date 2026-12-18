import { Timer, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getRestTimerSnapshot } from '@/domain';
import { useActiveWorkoutStore } from '@/features/workout/store/active-workout.store';

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function RestTimerBar() {
  const {
    restTimer,
    adjustActiveRestTimer,
    skipActiveRestTimer,
    completeActiveRestTimer,
  } = useActiveWorkoutStore();

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!restTimer.isRunning || restTimer.targetEndTimestamp === null) {
      return;
    }

    const tick = () => {
      const currentNow = Date.now();
      setNowMs(currentNow);
      if (
        restTimer.targetEndTimestamp !== null &&
        currentNow >= restTimer.targetEndTimestamp
      ) {
        completeActiveRestTimer();
      }
    };

    tick();
    const interval = setInterval(tick, 250);
    const onVis = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [restTimer.isRunning, restTimer.targetEndTimestamp, completeActiveRestTimer]);

  const snap = getRestTimerSnapshot(restTimer, nowMs);
  if (!snap.isRunning) {
    return null;
  }

  return (
    <div className="fixed bottom-[4.5rem] left-0 right-0 z-40 px-3 pointer-events-none">
      <div className="mx-auto max-w-lg pointer-events-auto rounded-2xl border border-primary/40 bg-zinc-900/95 backdrop-blur-md shadow-2xl overflow-hidden">
        <div
          className="h-1 bg-primary transition-all duration-200"
          style={{ width: `${Math.round((1 - snap.progressRatio) * 100)}%` }}
        />
        <div className="flex items-center justify-between px-3.5 py-2.5 gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Timer className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground leading-none">
                พักเซต (Rest Timer)
              </p>
              <p className="font-mono text-xl font-bold tracking-tight text-foreground">
                {formatClock(snap.remainingSeconds)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => adjustActiveRestTimer(-15)}
              className="h-9 rounded-lg border border-border bg-secondary px-2.5 text-xs font-semibold hover:bg-secondary/80"
            >
              -15วิ
            </button>
            <button
              type="button"
              onClick={() => adjustActiveRestTimer(15)}
              className="h-9 rounded-lg border border-border bg-secondary px-2.5 text-xs font-semibold hover:bg-secondary/80"
            >
              +15วิ
            </button>
            <button
              type="button"
              onClick={() => skipActiveRestTimer()}
              className="flex h-9 items-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground"
            >
              <X className="h-3.5 w-3.5" />
              ข้าม
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
