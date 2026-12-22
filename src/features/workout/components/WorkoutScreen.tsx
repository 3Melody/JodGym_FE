import { Link } from '@tanstack/react-router';
import {
  ArrowDownToLine,
  BookmarkPlus,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Dumbbell,
  Footprints,
  Globe2,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  type Exercise,
  fromCanonicalKg,
  getArchetypeMeta,
  summarizeExerciseWorkingSets,
  type WorkoutPreset,
  type WorkoutPresetItem,
  type WorkoutSet,
} from '@/domain';
import {
  useActiveProfile,
  useExerciseMap,
  useInProgressWorkout,
  useMyPresets,
  useOverloadHistory,
  usePresetMutations,
  useRecentWorkouts,
  useWorkoutMutations,
} from '../hooks/useWorkoutQueries';
import { useActiveWorkoutStore } from '../store/active-workout.store';
import { ExercisePickerDialog } from './ExercisePickerDialog';
import { ExerciseSetCard } from './ExerciseSetCard';
import { PresetBuilderDialog } from './PresetBuilderDialog';

const ROUTINES = [
  { name: 'Push', label: 'Push', icon: Dumbbell },
  { name: 'Pull', label: 'Pull', icon: ArrowDownToLine },
  { name: 'Legs', label: 'Legs', icon: Footprints },
  { name: 'Upper / Full', label: 'Upper', icon: Dumbbell },
] as const;

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function formatElapsedDuration(startedAtIso: string, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - Date.parse(startedAtIso)) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  const mm = mins.toString().padStart(2, '0');
  const ss = secs.toString().padStart(2, '0');
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

function greetingForNow(): string {
  const h = new Date().getHours();
  if (h < 12) return 'สวัสดีตอนเช้า';
  if (h < 17) return 'สวัสดีตอนบ่าย';
  return 'สวัสดีตอนเย็น';
}

/** Drop any "(...)" suffix so internal labels never show up as a person's name. */
function friendlyName(name: string | null | undefined): string {
  const cleaned = (name ?? '').replace(/\s*\(.*\)\s*$/, '').trim();
  return cleaned || 'นักเพาะกาย';
}

export function WorkoutScreen() {
  const { data: profile } = useActiveProfile();
  const { data: activeWorkout, isLoading } = useInProgressWorkout();
  const { data: myPresets = [] } = useMyPresets();
  const { data: recentWorkouts = [] } = useRecentWorkouts(30);
  const { data: overloadHistory = [] } = useOverloadHistory();
  const { data: exerciseMap = new Map<string, Exercise>() } = useExerciseMap();

  const {
    startSession,
    startFromPreset,
    updateSessionMeta,
    addSet,
    updateSet,
    deleteSet,
    completeSession,
    discardSession,
  } = useWorkoutMutations();
  const { deletePreset } = usePresetMutations();

  const { restTimer, triggerRestTimer, skipActiveRestTimer } =
    useActiveWorkoutStore();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [presetBuilderOpen, setPresetBuilderOpen] = useState(false);
  const [editingPreset, setEditingPreset] = useState<WorkoutPreset | null>(null);
  const [activeSeedPreset, setActiveSeedPreset] = useState<{
    title: string;
    items: WorkoutPresetItem[];
  } | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!activeWorkout) return;
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [activeWorkout]);

  const unitSystem = profile?.unitSystem ?? 'metric';
  const unitLabel = unitSystem === 'imperial' ? 'lbs' : 'kg';
  const defaultRestSeconds = profile?.defaultRestSeconds ?? 90;
  const activeArchetype = getArchetypeMeta(profile?.physiqueGoal);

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
        return { exercise: ex, sets: byExercise.get(exId) ?? [] };
      })
      .filter((g): g is { exercise: Exercise; sets: WorkoutSet[] } => g !== null);
  }, [activeWorkout, exerciseMap]);

  const completedSessions = useMemo(
    () =>
      recentWorkouts
        .filter((w) => w.session.status === 'completed')
        .map(({ session, sets }) => {
          const ids = Array.from(new Set(sets.map((s) => s.exerciseId)));
          let volumeKg = 0;
          let workingSets = 0;
          for (const exId of ids) {
            const m = summarizeExerciseWorkingSets({
              sets,
              exerciseId: exId,
              equipmentType: exerciseMap.get(exId)?.equipmentType,
              userBodyweightKg: session.sessionBodyweightKg,
            });
            volumeKg += m.totalWorkingVolumeKg;
            workingSets += m.workingSetCount;
          }
          return { session, volumeKg, workingSets, exerciseCount: ids.length };
        }),
    [recentWorkouts, exerciseMap],
  );

  const week = useMemo(() => {
    const cutoff = Date.now() - WEEK_MS;
    const recent = completedSessions.filter(
      (s) => Date.parse(s.session.startedAt) >= cutoff,
    );
    return {
      count: recent.length,
      volumeKg: recent.reduce((sum, s) => sum + s.volumeKg, 0),
      sets: recent.reduce((sum, s) => sum + s.workingSets, 0),
    };
  }, [completedSessions]);

  function openSaveCurrentSessionAsPreset() {
    if (!activeWorkout || groupedExercises.length === 0) return;
    const items: WorkoutPresetItem[] = groupedExercises.map(({ exercise, sets }) => {
      const workingCount = Math.max(
        1,
        sets.filter((s) => s.setType !== 'warmup').length || sets.length,
      );
      const sampleReps = sets[0]?.reps || 10;
      return {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        exerciseNameTh: exercise.nameTh ?? null,
        muscleGroup: exercise.muscleGroup,
        equipmentType: exercise.equipmentType,
        targetSets: workingCount,
        targetRepsLabel: `${Math.max(6, sampleReps - 2)}-${sampleReps + 2}`,
        defaultReps: sampleReps,
        restSeconds: defaultRestSeconds,
      };
    });
    setEditingPreset(null);
    setActiveSeedPreset({
      title: activeWorkout.session.name,
      items,
    });
    setPresetBuilderOpen(true);
  }

  if (isLoading) {
    return (
      <div className="py-12 text-center text-sm text-muted-foreground">กำลังโหลด...</div>
    );
  }

  // ---------- Active workout ----------
  if (activeWorkout) {
    const { session, sets } = activeWorkout;
    const completedSetsCount = sets.filter((s) => s.isCompleted).length;

    return (
      <div className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <Input
              value={session.name}
              onChange={(e) =>
                updateSessionMeta.mutate({
                  sessionId: session.id,
                  name: e.target.value || 'Workout',
                })
              }
              aria-label="ชื่อการซ้อม"
              className="h-11 border-transparent bg-transparent px-0 text-2xl font-bold tracking-tight focus-visible:bg-fill/10 focus-visible:px-3"
            />
            <div className="flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-fill/10 px-3 text-sm font-semibold tabular-nums">
              <Clock className="h-3.5 w-3.5 text-brand" />
              {formatElapsedDuration(session.startedAt, nowMs)}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-sm tabular-nums text-muted-foreground">
              เสร็จแล้ว{' '}
              <strong className="font-semibold text-foreground">{completedSetsCount}</strong> /{' '}
              {sets.length} เซต
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => triggerRestTimer(defaultRestSeconds)}
              >
                <Timer className="h-4 w-4" />
                <span className="tabular-nums">พัก {defaultRestSeconds}s</span>
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  skipActiveRestTimer();
                  completeSession.mutate({ sessionId: session.id });
                }}
              >
                <CheckCircle2 className="h-4 w-4" />
                จบซ้อม
              </Button>
            </div>
          </div>
        </div>

        {groupedExercises.length === 0 ? (
          <Card>
            <CardContent className="space-y-3 py-10 text-center">
              <Dumbbell className="mx-auto h-9 w-9 text-muted-foreground" />
              <div className="space-y-1">
                <p className="font-semibold">เริ่มจากเลือกท่าแรก</p>
                <p className="text-sm text-muted-foreground">
                  เราจะแสดงค่าครั้งก่อนให้ดูตอนจด
                </p>
              </div>
              <Button onClick={() => setPickerOpen(true)}>
                <Plus className="h-4 w-4" />
                เพิ่มท่า
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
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

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPickerOpen(true)}
              >
                <Plus className="h-4 w-4" />
                เพิ่มท่า
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={openSaveCurrentSessionAsPreset}
              >
                <BookmarkPlus className="h-4 w-4" />
                บันทึกเป็นตารางประจำ
              </Button>
            </div>
          </div>
        )}

        <div className="pt-2">
          {confirmDiscard ? (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-rose-500/10 p-3">
              <span className="text-sm text-rose-600 dark:text-rose-400">
                ลบการซ้อมนี้ทิ้งไหม?
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDiscard(false)}
                >
                  เก็บไว้
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    skipActiveRestTimer();
                    setConfirmDiscard(false);
                    discardSession.mutate(session.id);
                  }}
                >
                  ลบ
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDiscard(true)}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 text-sm text-muted-foreground"
            >
              <Trash2 className="h-4 w-4" />
              ยกเลิกการซ้อมนี้
            </button>
          )}
        </div>

        <ExercisePickerDialog
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          onSelectExercise={(exercise) => {
            addSet.mutate({ sessionId: session.id, exercise });
          }}
        />

        <PresetBuilderDialog
          open={presetBuilderOpen}
          onOpenChange={setPresetBuilderOpen}
          initialPreset={editingPreset}
          seedFromActiveSession={activeSeedPreset}
        />
      </div>
    );
  }

  // ---------- Home ----------
  const todayLabel = new Date().toLocaleDateString('th-TH', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  return (
    <div className="min-w-0 space-y-5">
      <div>
        <p className="text-sm text-muted-foreground">{greetingForNow()}</p>
        <h2 className="text-2xl font-bold tracking-tight">
          {friendlyName(profile?.displayName)}
        </h2>
      </div>

      {/* Summary hero */}
      <div
        className="relative h-48 overflow-hidden rounded-3xl p-5 text-white shadow-lg"
        style={{
          backgroundImage:
            'radial-gradient(70% 60% at 100% 0%, rgba(255,92,0,0.22), transparent 70%), repeating-linear-gradient(135deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 7px), linear-gradient(150deg, #2A2A30, #0B0B0D)',
        }}
      >
        <div className="relative flex items-start justify-between text-sm">
          <span className="text-white/70">{todayLabel}</span>
          <span className="flex items-center gap-1.5 tabular-nums text-white/90">
            <span className="h-2 w-2 rounded-full bg-brand" />7 วันล่าสุด
          </span>
        </div>

        <div className="absolute inset-x-5 bottom-5 flex items-end justify-between">
          <div>
            <p className="text-sm text-white/60">ซ้อมแล้ว</p>
            <p className="text-5xl font-bold leading-none tracking-tight tabular-nums">
              {week.count}
              <span className="ml-1.5 text-lg font-medium text-white/60">ครั้ง</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-white/60">น้ำหนักรวม</p>
            <p className="text-xl font-semibold tabular-nums">
              {Math.round(fromCanonicalKg(week.volumeKg, unitSystem)).toLocaleString('en-US')}{' '}
              <span className="text-sm font-medium text-white/60">{unitLabel}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Personal Coach Banner / Active Blueprint Pill */}
      {activeArchetype && profile?.onboardingCompleted ? (
        <Link
          to="/coach"
          className="glass flex min-h-[72px] items-center gap-3.5 rounded-3xl p-3.5 transition-opacity active:opacity-75"
        >
          <img
            src={activeArchetype.imageUrl}
            alt={activeArchetype.title}
            className="h-12 w-12 shrink-0 rounded-2xl object-cover object-top"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{activeArchetype.title}</p>
            <p className="truncate text-xs tabular-nums text-muted-foreground">
              เป้าต่อวัน {profile.targetKcal.toLocaleString('en-US')} kcal · โปรตีน{' '}
              {profile.targetProteinG}g
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-brand/15 px-2.5 py-1 text-[11px] font-bold text-brand">
            ดูไกด์โค้ช
          </span>
        </Link>
      ) : (
        <Link
          to="/coach"
          className="glass flex min-h-[82px] items-center gap-3.5 rounded-3xl p-4 transition-opacity active:opacity-75"
        >
          <div className="flex -space-x-2 shrink-0">
            <img
              src="/images/physiques/v_taper.jpg"
              alt="V-Taper"
              className="h-12 w-12 rounded-2xl object-cover object-top ring-2 ring-background"
            />
            <img
              src="/images/physiques/hourglass_glutes.jpg"
              alt="Hourglass"
              className="h-12 w-12 rounded-2xl object-cover object-top ring-2 ring-background"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-sm font-bold">
              <Sparkles className="h-4 w-4 shrink-0 text-brand" />
              <span className="truncate">ให้โค้ชช่วยวางแผนหุ่น & แคลอรี่</span>
            </p>
            <p className="line-clamp-2 text-xs text-muted-foreground">
              เลือกหุ่นที่ต้องการ คำนวณปริมาณอาหาร และรับตารางซ้อมประจำเดือนทันที
            </p>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/60" />
        </Link>
      )}

      {/* Monthly Reusable Presets Section */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-semibold text-muted-foreground">
            ตารางซ้อมประจำของฉัน
          </h3>
          <div className="flex items-center gap-3">
            <Link
              to="/presets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <Compass className="h-3.5 w-3.5" />
              ดูตารางคนอื่น
            </Link>
            <button
              type="button"
              onClick={() => {
                setEditingPreset(null);
                setActiveSeedPreset(null);
                setPresetBuilderOpen(true);
              }}
              className="text-xs font-bold text-brand"
            >
              + สร้างตาราง
            </button>
          </div>
        </div>

        {myPresets.length === 0 ? (
          <div className="glass space-y-3 rounded-3xl p-5 text-center">
            <p className="text-sm text-muted-foreground">
              บันทึกเซตท่าที่เล่นประจำไว้กดซ้อมซ้ำได้ตลอดทั้งเดือน ไม่ต้องจัดท่าใหม่ทุกครั้ง
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="flex-1"
                onClick={() => {
                  setEditingPreset(null);
                  setActiveSeedPreset(null);
                  setPresetBuilderOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                สร้างตารางของฉัน
              </Button>
              <Link
                to="/presets"
                className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
              >
                <Compass className="h-3.5 w-3.5" />
                ดูตารางคนอื่น
              </Link>
            </div>
          </div>
        ) : (
          <div className="glass divide-y divide-fill/5 rounded-3xl px-4">
            {myPresets.map((preset) => {
              const totalSets = preset.items.reduce((s, i) => s + i.targetSets, 0);
              return (
                <div
                  key={preset.id}
                  className="flex min-h-[72px] items-center gap-2.5 py-3"
                >
                  <button
                    type="button"
                    onClick={() => startFromPreset.mutate(preset)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                      <Play className="h-4 w-4 fill-current" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-semibold">{preset.title}</p>
                        {preset.isPublic && (
                          <Globe2
                            aria-label="แชร์สาธารณะแล้ว"
                            className="h-3.5 w-3.5 shrink-0 text-brand"
                          />
                        )}
                      </div>
                      <p className="truncate text-xs tabular-nums text-muted-foreground">
                        {preset.items.length} ท่า · {totalSets} เซต
                        {preset.isPublic ? ' · สาธารณะ' : ''}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    aria-label="แก้ไขตาราง"
                    onClick={() => {
                      setEditingPreset(preset);
                      setActiveSeedPreset(null);
                      setPresetBuilderOpen(true);
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-fill/10 hover:text-foreground"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="ลบตาราง"
                    onClick={() => deletePreset.mutate(preset.id)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick blank routine shortcuts */}
      <div className="space-y-2">
        <h3 className="px-1 text-sm font-semibold text-muted-foreground">
          เริ่มเซสชันด่วน
        </h3>
        <div className="glass grid grid-cols-4 divide-x divide-fill/10 overflow-hidden rounded-3xl">
          {ROUTINES.map(({ name, label, icon: Icon }) => (
            <button
              key={name}
              type="button"
              onClick={() => startSession.mutate({ name })}
              className="flex min-h-[80px] flex-col items-center justify-center gap-2 text-sm font-medium active:bg-fill/10"
            >
              <Icon className="h-5 w-5 text-muted-foreground" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* History */}
      <div className="space-y-2">
        <h3 className="px-1 text-sm font-semibold text-muted-foreground">ประวัติล่าสุด</h3>

        {completedSessions.length === 0 ? (
          <div className="glass rounded-3xl px-5 py-8 text-center text-sm text-muted-foreground">
            ยังไม่มีประวัติ กด “เริ่มซ้อม” หรือเลือกตารางซ้อมประจำด้านบนได้เลย
          </div>
        ) : (
          <div className="glass divide-y divide-fill/5 rounded-3xl px-4">
            {completedSessions.slice(0, 8).map(({ session, volumeKg, exerciseCount }) => (
              <div key={session.id} className="flex min-h-[68px] items-center gap-3 py-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-fill/10">
                  <Dumbbell className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{session.name}</p>
                  <p className="text-sm tabular-nums text-muted-foreground">
                    {new Date(session.startedAt).toLocaleDateString('th-TH', {
                      day: 'numeric',
                      month: 'short',
                    })}{' '}
                    ·{' '}
                    {new Date(session.startedAt).toLocaleTimeString('th-TH', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold tabular-nums">
                    {Math.round(fromCanonicalKg(volumeKg, unitSystem)).toLocaleString('en-US')}{' '}
                    {unitLabel}
                  </p>
                  <p className="text-sm tabular-nums text-muted-foreground">
                    {exerciseCount} ท่า
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating primary action (hidden while rest timer sheet is visible) */}
      {!restTimer.isRunning && (
        <div className="pointer-events-none fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-1/2 z-20 flex w-full max-w-[430px] -translate-x-1/2 justify-center">
          <button
            type="button"
            onClick={() => startSession.mutate({})}
            className="pointer-events-auto flex min-h-[52px] items-center gap-2 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground shadow-xl active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-current" />
            เริ่มซ้อม
          </button>
        </div>
      )}

      <PresetBuilderDialog
        open={presetBuilderOpen}
        onOpenChange={setPresetBuilderOpen}
        initialPreset={editingPreset}
        seedFromActiveSession={activeSeedPreset}
      />
    </div>
  );
}
