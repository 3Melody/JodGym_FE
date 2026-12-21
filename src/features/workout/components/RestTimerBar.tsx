import { useEffect, useState } from 'react';
import { getRestTimerSnapshot } from '@/domain';
import { useActiveWorkoutStore } from '@/features/workout/store/active-workout.store';

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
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
    <div className="pointer-events-none fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-4">
      <div className="glass pointer-events-auto overflow-hidden rounded-3xl bg-card/70">
        <div className="h-1 w-full bg-fill/10">
          <div
            className="h-full bg-brand transition-all duration-200"
            style={{ width: `${Math.round((1 - snap.progressRatio) * 100)}%` }}
          />
        </div>
        <div className="flex flex-col items-center gap-2 px-4 pb-4 pt-3">
          <p className="text-xs text-muted-foreground">พักระหว่างเซต</p>
          <p className="text-5xl font-bold tabular-nums tracking-tight">
            {formatClock(snap.remainingSeconds)}
          </p>
          <div className="flex w-full items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => adjustActiveRestTimer(-15)}
              className="min-h-[44px] flex-1 rounded-2xl bg-fill/10 text-sm font-semibold tabular-nums"
            >
              -15s
            </button>
            <button
              type="button"
              onClick={() => adjustActiveRestTimer(15)}
              className="min-h-[44px] flex-1 rounded-2xl bg-fill/10 text-sm font-semibold tabular-nums"
            >
              +15s
            </button>
            <button
              type="button"
              onClick={() => skipActiveRestTimer()}
              className="min-h-[44px] flex-1 rounded-2xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm"
            >
              ข้าม
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
