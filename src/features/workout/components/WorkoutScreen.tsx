import {
  CheckCircle2,
  Clock,
  Dumbbell,
  Play,
  Plus,
  Timer,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  type Exercise,
  formatWeightDisplay,
  summarizeExerciseWorkingSets,
  type WorkoutSet,
} from '@/domain';
import {
  useActiveProfile,
  useExerciseMap,
  useInProgressWorkout,
  useOverloadHistory,
  useRecentWorkouts,
  useWorkoutMutations,
} from '../hooks/useWorkoutQueries';
import { useActiveWorkoutStore } from '../store/active-workout.store';
import { ExercisePickerDialog } from './ExercisePickerDialog';
import { ExerciseSetCard } from './ExerciseSetCard';

const QUICK_SPLIT_TEMPLATES = [
  { name: 'Push Day (อก / ไหล่ / หลังแขน)' },
  { name: 'Pull Day (หลัง / หน้าแขน)' },
  { name: 'Leg Day (ขา / สะโพก / น่อง)' },
  { name: 'Upper / Full Body' },
] as const;

function formatElapsedDuration(startedAtIso: string, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - Date.parse(startedAtIso)) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function WorkoutScreen() {
  const { data: profile } = useActiveProfile();
  const { data: activeWorkout, isLoading } = useInProgressWorkout();
  const { data: recentWorkouts = [] } = useRecentWorkouts(12);
  const { data: overloadHistory = [] } = useOverloadHistory();
  const { data: exerciseMap = new Map<string, Exercise>() } = useExerciseMap();

  const {
    startSession,
    updateSessionMeta,
    addSet,
    updateSet,
    deleteSet,
    completeSession,
    discardSession,
  } = useWorkoutMutations();

  const { triggerRestTimer, skipActiveRestTimer } = useActiveWorkoutStore();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!activeWorkout) return;
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [activeWorkout]);

  const unitSystem = profile?.unitSystem ?? 'metric';
  const defaultRestSeconds = profile?.defaultRestSeconds ?? 90;

  const groupedExercises = useMemo(() => {
    if (!activeWorkout) return [];
    const order: string[] = [];
    const byExercise = new Map<string, WorkoutSet[]>();

    for (const s of activeWorkout.sets) {
      if (!byExercise.has(s.exerciseId)) {
        order.push(s.exerciseId);
        byExercise.set(s.exerciseId, []);
      }
      byExercise.get(s.exerciseId)?.push(s);
    }

    return order
      .map((exId) => {
        const ex = exerciseMap.get(exId);
        if (!ex) return null;
        return {
          exercise: ex,
          sets: byExercise.get(exId) ?? [],
        };
      })
      .filter((g): g is { exercise: Exercise; sets: WorkoutSet[] } => g !== null);
  }, [activeWorkout, exerciseMap]);

  if (isLoading) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">
        กำลังโหลดข้อมูลการซ้อม...
      </div>
    );
  }

  // --- ACTIVE IN-PROGRESS WORKOUT VIEW ---
  if (activeWorkout) {
    const { session, sets } = activeWorkout;
    const completedSetsCount = sets.filter((s) => s.isCompleted).length;

    return (
      <div className="space-y-4">
        <Card className="border-primary/40 bg-zinc-900/80">
          <CardContent className="p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Input
                value={session.name}
                onChange={(e) =>
                  updateSessionMeta.mutate({
                    sessionId: session.id,
                    name: e.target.value || 'Workout',
                  })
                }
                className="h-9 font-bold text-base border-transparent bg-transparent px-1.5 focus-visible:border-input focus-visible:bg-background"
              />
              <div className="flex items-center gap-1.5 shrink-0 rounded-full bg-primary/15 px-3 py-1 text-xs font-mono font-bold text-primary">
                <Clock className="h-3.5 w-3.5" />
                {formatElapsedDuration(session.startedAt, nowMs)}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                เสร็จแล้ว <strong className="text-foreground">{completedSetsCount}</strong> /{' '}
                {sets.length} เซต
              </span>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 px-2.5 text-xs"
                  onClick={() => triggerRestTimer(defaultRestSeconds)}
                >
                  <Timer className="h-3.5 w-3.5" />
                  พัก {defaultRestSeconds}วิ
                </Button>

                <Button
                  type="button"
                  size="sm"
                  className="h-8 px-3 text-xs"
                  onClick={() => {
                    skipActiveRestTimer();
                    completeSession.mutate({ sessionId: session.id });
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  จบการซ้อม
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {groupedExercises.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-10 text-center space-y-3">
              <Dumbbell className="h-9 w-9 text-muted-foreground mx-auto" />
              <div className="space-y-1">
                <p className="font-semibold text-sm">ยังไม่มีท่าออกกำลังกายในเซสชันนี้</p>
                <p className="text-xs text-muted-foreground">
                  กดเพิ่มท่าด้านล่างเพื่อดูสถิติครั้งก่อนและเริ่มบันทึก Progressive Overload
                </p>
              </div>
              <Button onClick={() => setPickerOpen(true)}>
                <Plus className="h-4 w-4" />
                เพิ่มท่าออกกำลังกาย
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3.5">
            {groupedExercises.map(({ exercise, sets: exSets }) => (
              <ExerciseSetCard
                key={exercise.id}
                exercise={exercise}
                sessionId={session.id}
                sessionBodyweightKg={session.sessionBodyweightKg}
                sets={exSets}
                overloadHistory={overloadHistory}
                unitSystem={unitSystem}
                defaultRestSeconds={defaultRestSeconds}
                onAddSet={({ prefillWeightKg, prefillReps }) =>
                  addSet.mutate({
                    sessionId: session.id,
                    exercise,
                    prefillWeightKg,
                    prefillReps,
                  })
                }
                onUpdateSet={(setId, patch) =>
                  updateSet.mutate({
                    setId,
                    equipmentType: exercise.equipmentType,
                    sessionBodyweightKg: session.sessionBodyweightKg,
                    patch,
                  })
                }
                onDeleteSet={(setId) => deleteSet.mutate(setId)}
              />
            ))}

            <Button
              type="button"
              variant="outline"
              className="w-full border-dashed border-primary/50 text-primary"
              onClick={() => setPickerOpen(true)}
            >
              <Plus className="h-4 w-4" />
              เพิ่มท่าออกกำลังกายอื่น
            </Button>
          </div>
        )}

        <div className="pt-2">
          {confirmDiscard ? (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 flex items-center justify-between gap-2">
              <span className="text-xs text-red-200">ยืนยันยกเลิกเซสชันนี้?</span>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => setConfirmDiscard(false)}
                >
                  เก็บไว้
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => {
                    skipActiveRestTimer();
                    setConfirmDiscard(false);
                    discardSession.mutate(session.id);
                  }}
                >
                  ลบเซสชัน
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDiscard(true)}
              className="w-full py-2 text-center text-xs text-muted-foreground hover:text-destructive inline-flex items-center justify-center gap-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
              ยกเลิกเซสชันการซ้อมนี้
            </button>
          )}
        </div>

        <ExercisePickerDialog
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          onSelectExercise={(exercise) => {
            addSet.mutate({
              sessionId: session.id,
              exercise,
            });
          }}
        />
      </div>
    );
  }

  // --- IDLE / START NEW WORKOUT & RECENT HISTORY VIEW ---
  const completedSessions = recentWorkouts.filter(
    (w) => w.session.status === 'completed',
  );

  return (
    <div className="space-y-5">
      <Card className="border-primary/30 bg-gradient-to-br from-emerald-950/40 via-card to-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">เริ่มบันทึกการซ้อม (Offline-First)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            className="w-full text-base font-bold"
            size="lg"
            onClick={() => startSession.mutate({})}
          >
            <Play className="h-4 w-4 fill-current" />
            เริ่มซ้อมทันที (Quick Start)
          </Button>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {QUICK_SPLIT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.name}
                type="button"
                onClick={() => startSession.mutate({ name: tpl.name })}
                className="rounded-xl border border-border bg-background/70 p-2.5 text-left text-xs font-medium hover:border-primary/50 hover:bg-secondary/60 transition-colors"
              >
                {tpl.name}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold tracking-tight">ประวัติการซ้อมล่าสุด</h2>
          <span className="text-xs text-muted-foreground">
            {completedSessions.length} เซสชัน
          </span>
        </div>

        {completedSessions.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-xs text-muted-foreground">
              ยังไม่มีประวัติการซ้อม เริ่มเซสชันแรกด้านบนเพื่อเก็บสถิติ e1RM และ Volume ได้เลย!
            </CardContent>
          </Card>
        ) : (
          completedSessions.map(({ session, sets }) => {
            const uniqueExerciseIds = Array.from(
              new Set(sets.map((s) => s.exerciseId)),
            );

            let totalVolumeKg = 0;
            for (const exId of uniqueExerciseIds) {
              const ex = exerciseMap.get(exId);
              const metrics = summarizeExerciseWorkingSets({
                sets,
                exerciseId: exId,
                equipmentType: ex?.equipmentType,
                userBodyweightKg: session.sessionBodyweightKg,
              });
              totalVolumeKg += metrics.totalWorkingVolumeKg;
            }

            const dateStr = new Date(session.startedAt).toLocaleDateString('th-TH', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <Card key={session.id}>
                <CardContent className="p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-sm">{session.name}</h3>
                      <p className="text-[11px] text-muted-foreground">{dateStr}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      Vol {formatWeightDisplay(totalVolumeKg, unitSystem)}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {uniqueExerciseIds.map((exId) => {
                      const ex = exerciseMap.get(exId);
                      const workingCount = sets.filter(
                        (s) =>
                          s.exerciseId === exId &&
                          s.isCompleted &&
                          s.setType !== 'warmup',
                      ).length;
                      if (!ex || workingCount === 0) return null;
                      return (
                        <span
                          key={exId}
                          className="rounded-md border border-border bg-background/70 px-2 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {ex.name} × {workingCount} เซต
                        </span>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
