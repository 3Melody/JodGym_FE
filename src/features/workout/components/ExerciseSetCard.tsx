import { Check, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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

const SET_TYPE_CYCLE: readonly SetType[] = [
  'working',
  'warmup',
  'dropset',
  'failure',
];

function getSetBadgeLabel(setType: SetType, workingNumber: number): {
  label: string;
  className: string;
} {
  switch (setType) {
    case 'warmup':
      return {
        label: 'W',
        className: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
      };
    case 'dropset':
      return {
        label: 'D',
        className: 'border-purple-500/40 bg-purple-500/15 text-purple-300',
      };
    case 'failure':
      return {
        label: 'F',
        className: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
      };
    default:
      return {
        label: String(workingNumber),
        className: 'border-border bg-secondary text-foreground',
      };
  }
}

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

  const unitLabel = unitSystem === 'imperial' ? 'lbs' : 'kg';

  let workingCounter = 0;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2.5 space-y-2 bg-zinc-900/50 border-b border-border/60">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm leading-snug">{exercise.name}</h3>
            {exercise.nameTh && (
              <p className="text-xs text-muted-foreground">{exercise.nameTh}</p>
            )}
          </div>
          <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground uppercase">
            {exercise.equipmentType}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <OverloadVerdictBadge result={overloadResult} unitSystem={unitSystem} />

          {overloadResult.previous?.bestSet && (
            <span className="text-[11px] text-muted-foreground">
              ครั้งก่อน Top:{' '}
              <strong className="text-foreground">
                {formatWeightDisplay(
                  overloadResult.previous.bestSet.weightKg,
                  unitSystem,
                )}{' '}
                × {overloadResult.previous.bestSet.reps}
              </strong>
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-3 space-y-2">
        <div className="grid grid-cols-[34px_1fr_68px_56px_46px_40px_28px] items-center gap-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          <span className="text-center">เซต</span>
          <span>ครั้งก่อน</span>
          <span className="text-center">{unitLabel}</span>
          <span className="text-center">Reps</span>
          <span className="text-center">RPE</span>
          <span className="text-center">เสร็จ</span>
          <span />
        </div>

        {sets.map((set) => {
          if (set.setType !== 'warmup') {
            workingCounter += 1;
          }
          const badge = getSetBadgeLabel(set.setType, workingCounter);
          const prevMatch =
            set.setType !== 'warmup' ? prevWorkingSets[workingCounter - 1] : undefined;

          const displayWeight = fromCanonicalKg(set.weightKg, unitSystem);

          return (
            <div
              key={set.id}
              className={`grid grid-cols-[34px_1fr_68px_56px_46px_40px_28px] items-center gap-1.5 rounded-xl px-1 py-1 transition-colors ${
                set.isCompleted ? 'bg-emerald-500/10' : 'bg-background/40'
              }`}
            >
              <button
                type="button"
                title="แตะเพื่อเปลี่ยนประเภทเซต (Working / Warmup / Dropset / Failure)"
                onClick={() => {
                  const idx = SET_TYPE_CYCLE.indexOf(set.setType);
                  const nextType =
                    SET_TYPE_CYCLE[(idx + 1) % SET_TYPE_CYCLE.length] ?? 'working';
                  onUpdateSet(set.id, { setType: nextType });
                }}
                className={`h-9 w-8 rounded-lg border text-xs font-bold ${badge.className}`}
              >
                {badge.label}
              </button>

              {prevMatch ? (
                <button
                  type="button"
                  title="แตะเพื่อคัดลอกน้ำหนักและจำนวนครั้งจากรอบก่อน"
                  onClick={() =>
                    onUpdateSet(set.id, {
                      weightKg: prevMatch.weightKg,
                      reps: prevMatch.reps,
                    })
                  }
                  className="truncate text-left text-xs text-muted-foreground hover:text-foreground"
                >
                  {fromCanonicalKg(prevMatch.weightKg, unitSystem)} × {prevMatch.reps}
                </button>
              ) : (
                <span className="text-xs text-muted-foreground/50">—</span>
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
                    onUpdateSet(set.id, {
                      weightKg: toCanonicalKg(raw, unitSystem),
                    });
                  }
                }}
                className="h-9 w-full rounded-lg border border-input bg-background px-1.5 text-center text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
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
                  if (!Number.isNaN(raw)) {
                    onUpdateSet(set.id, { reps: Math.max(0, raw) });
                  }
                }}
                className="h-9 w-full rounded-lg border border-input bg-background px-1 text-center text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
              />

              <select
                aria-label="RPE"
                value={set.rpe ?? ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? null : Number(e.target.value);
                  onUpdateSet(set.id, { rpe: val });
                }}
                className="h-9 w-full rounded-lg border border-input bg-background px-0.5 text-center text-xs"
              >
                <option value="">-</option>
                {[6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              <button
                type="button"
                aria-label="บันทึกเซตเสร็จสิ้น"
                onClick={() => {
                  const nextDone = !set.isCompleted;
                  onUpdateSet(set.id, { isCompleted: nextDone });
                  if (nextDone) {
                    void platform.haptics.impact('medium');
                    triggerRestTimer(defaultRestSeconds, exercise.name);
                  }
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                  set.isCompleted
                    ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                    : 'border-border bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                <Check className="h-4 w-4 stroke-[2.6px]" />
              </button>

              <button
                type="button"
                aria-label="ลบเซต"
                onClick={() => onDeleteSet(set.id)}
                className="flex h-8 w-7 items-center justify-center rounded-md text-muted-foreground/70 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}

        <div className="flex items-center justify-between pt-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-full text-xs h-9"
            onClick={() => {
              const nextPrev = prevWorkingSets[workingCounter];
              onAddSet({
                prefillWeightKg: nextPrev?.weightKg,
                prefillReps: nextPrev?.reps,
              });
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            เพิ่มเซต ({exercise.name})
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
