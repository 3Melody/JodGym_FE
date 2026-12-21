import { Check, Plus, Trash2 } from 'lucide-react';
import {
  evaluateProgressiveOverload,
  type Exercise,
  filterEligibleWorkingSets,
  findMostRecentCompletedExerciseSession,
  formatWeightDisplay,
  fromCanonicalKg,
  type HistoricalSessionInput,
  type SetType,
  toCanonicalKg,
  type UnitSystem,
  type WorkoutSet,
} from '@/domain';
import { platform } from '@/platform';
import { useActiveWorkoutStore } from '../store/active-workout.store';
import { OverloadVerdictBadge } from './OverloadVerdictBadge';

const SET_TYPE_CYCLE: readonly SetType[] = ['working', 'warmup', 'dropset', 'failure'];

function getSetBadge(setType: SetType, workingNumber: number) {
  switch (setType) {
    case 'warmup':
      return { label: 'W', className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' };
    case 'dropset':
      return { label: 'D', className: 'bg-violet-500/15 text-violet-600 dark:text-violet-300' };
    case 'failure':
      return { label: 'F', className: 'bg-rose-500/15 text-rose-600 dark:text-rose-400' };
    default:
      return { label: String(workingNumber), className: 'bg-fill/10 text-foreground' };
  }
}

const GRID = 'grid grid-cols-[40px_minmax(0,1fr)_64px_56px_44px] items-center gap-1.5';

export function ExerciseSetCard({
  exercise,
  sessionId,
  sessionBodyweightKg,
  sets,
  overloadHistory,
  unitSystem,
  defaultRestSeconds,
  onAddSet,
  onUpdateSet,
  onDeleteSet,
}: {
  exercise: Exercise;
  sessionId: string;
  sessionBodyweightKg: number | null;
  sets: WorkoutSet[];
  overloadHistory: HistoricalSessionInput[];
  unitSystem: UnitSystem;
  defaultRestSeconds: number;
  onAddSet: (params: { prefillWeightKg?: number; prefillReps?: number }) => void;
  onUpdateSet: (
    setId: string,
    patch: Partial<
      Pick<WorkoutSet, 'setType' | 'weightKg' | 'reps' | 'rpe' | 'isCompleted'>
    >,
  ) => void;
  onDeleteSet: (setId: string) => void;
}) {
  const triggerRestTimer = useActiveWorkoutStore((s) => s.triggerRestTimer);

  const prevSession = findMostRecentCompletedExerciseSession({
    exerciseId: exercise.id,
    currentSessionId: sessionId,
    history: overloadHistory,
  });

  const prevWorkingSets = prevSession
    ? filterEligibleWorkingSets(prevSession.sets, exercise.id)
    : [];

  const overloadResult = evaluateProgressiveOverload({
    exerciseId: exercise.id,
    equipmentType: exercise.equipmentType,
    currentSessionId: sessionId,
    currentSets: sets,
    currentBodyweightKg: sessionBodyweightKg,
    previousSessions: overloadHistory,
  });

  const lastSet = sets[sets.length - 1];
  let workingCounter = 0;

  return (
    <section className="glass rounded-3xl p-4">
      <div className="space-y-2">
        <div>
          <h3 className="text-base font-semibold tracking-tight">{exercise.name}</h3>
          {exercise.nameTh && (
            <p className="text-xs text-muted-foreground">{exercise.nameTh}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <OverloadVerdictBadge result={overloadResult} unitSystem={unitSystem} />
          {overloadResult.previous?.bestSet && (
            <span className="text-[11px] tabular-nums text-muted-foreground">
              ครั้งก่อน{' '}
              <strong className="font-semibold text-foreground">
                {formatWeightDisplay(overloadResult.previous.bestSet.weightKg, unitSystem)} ×{' '}
                {overloadResult.previous.bestSet.reps}
              </strong>
            </span>
          )}
        </div>
      </div>

      <div className={`${GRID} mt-4 px-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground`}>
        <span className="text-center">SET</span>
        <span>ก่อนหน้า</span>
        <span className="text-center">{unitSystem === 'imperial' ? 'LBS' : 'KG'}</span>
        <span className="text-center">REPS</span>
        <span className="text-center">✓</span>
      </div>

      <div className="mt-1 divide-y divide-fill/5">
        {sets.map((set) => {
          if (set.setType !== 'warmup') workingCounter += 1;
          const badge = getSetBadge(set.setType, workingCounter);
          const prevMatch =
            set.setType !== 'warmup' ? prevWorkingSets[workingCounter - 1] : undefined;
          const displayWeight = fromCanonicalKg(set.weightKg, unitSystem);

          return (
            <div
              key={set.id}
              className={`${GRID} -mx-2 rounded-xl px-2 py-1.5 transition-colors ${
                set.isCompleted ? 'bg-fill/[0.06]' : ''
              }`}
            >
              <button
                type="button"
                aria-label="เปลี่ยนประเภทเซต"
                onClick={() => {
                  const idx = SET_TYPE_CYCLE.indexOf(set.setType);
                  onUpdateSet(set.id, {
                    setType: SET_TYPE_CYCLE[(idx + 1) % SET_TYPE_CYCLE.length] ?? 'working',
                  });
                }}
                className={`flex min-h-[44px] items-center justify-center rounded-xl text-sm font-bold tabular-nums ${badge.className}`}
              >
                {badge.label}
              </button>

              {prevMatch ? (
                <button
                  type="button"
                  aria-label="ใช้ค่าจากครั้งก่อน"
                  onClick={() =>
                    onUpdateSet(set.id, { weightKg: prevMatch.weightKg, reps: prevMatch.reps })
                  }
                  className="min-h-[44px] truncate text-left text-sm tabular-nums text-muted-foreground"
                >
                  {fromCanonicalKg(prevMatch.weightKg, unitSystem)} × {prevMatch.reps}
                </button>
              ) : (
                <span className="text-sm text-muted-foreground/50">—</span>
              )}

              <input
                type="number"
                inputMode="decimal"
                step="0.25"
                min="0"
                aria-label="น้ำหนัก"
                value={displayWeight === 0 ? '' : displayWeight}
                placeholder="0"
                onChange={(e) => {
                  const raw = e.target.value === '' ? 0 : Number(e.target.value);
                  if (!Number.isNaN(raw)) {
                    onUpdateSet(set.id, { weightKg: toCanonicalKg(raw, unitSystem) });
                  }
                }}
                className="h-11 w-full rounded-xl bg-fill/10 text-center text-base font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-fill/30"
              />

              <input
                type="number"
                inputMode="numeric"
                min="0"
                aria-label="จำนวนครั้ง"
                value={set.reps === 0 ? '' : set.reps}
                placeholder="0"
                onChange={(e) => {
                  const raw = e.target.value === '' ? 0 : parseInt(e.target.value, 10);
                  if (!Number.isNaN(raw)) onUpdateSet(set.id, { reps: Math.max(0, raw) });
                }}
                className="h-11 w-full rounded-xl bg-fill/10 text-center text-base font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-fill/30"
              />

              <button
                type="button"
                aria-label="ทำเซตเสร็จ"
                onClick={() => {
                  const nextDone = !set.isCompleted;
                  onUpdateSet(set.id, { isCompleted: nextDone });
                  if (nextDone) {
                    void platform.haptics.impact('medium');
                    triggerRestTimer(defaultRestSeconds, exercise.name);
                  }
                }}
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                  set.isCompleted ? 'bg-primary text-primary-foreground' : 'bg-fill/10 text-muted-foreground'
                }`}
              >
                <Check className="h-5 w-5 stroke-[2.6px]" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            const nextPrev = prevWorkingSets[workingCounter];
            onAddSet({ prefillWeightKg: nextPrev?.weightKg, prefillReps: nextPrev?.reps });
          }}
          className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-fill/10 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          เพิ่มเซต
        </button>
        {lastSet && (
          <button
            type="button"
            aria-label="ลบเซตล่าสุด"
            onClick={() => onDeleteSet(lastSet.id)}
            className="flex min-h-[44px] w-11 items-center justify-center rounded-2xl bg-fill/5 text-muted-foreground"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </section>
  );
}
