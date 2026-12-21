import { Award } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  aggregateDailyNutrition,
  type Exercise,
  fromCanonicalKg,
  type MuscleGroup,
  summarizeExerciseWorkingSets,
} from '@/domain';
import {
  shiftLocalIsoDate,
  toLocalIsoDate,
  useNutritionRangeLogs,
} from '@/features/nutrition/hooks/useNutritionQueries';
import {
  useActiveProfile,
  useExerciseMap,
  useOverloadHistory,
} from '@/features/workout/hooks/useWorkoutQueries';

const MUSCLE_TH_LABELS: Record<MuscleGroup, string> = {
  chest: 'อก',
  back: 'หลัง',
  shoulders: 'ไหล่',
  quads: 'ขาหน้า',
  hamstrings: 'แฮมสตริง',
  glutes: 'สะโพก',
  calves: 'น่อง',
  biceps: 'หน้าแขน',
  triceps: 'หลังแขน',
  core: 'หน้าท้อง',
  full_body: 'ทั่วตัว',
};

export function AnalyticsScreen() {
  const { data: profile } = useActiveProfile();
  const { data: overloadHistory = [] } = useOverloadHistory();
  const { data: exerciseMap = new Map<string, Exercise>() } = useExerciseMap();

  const unitSystem = profile?.unitSystem ?? 'metric';
  const unitLabel = unitSystem === 'imperial' ? 'lbs' : 'kg';

  const todayIso = toLocalIsoDate();
  const start7DaysIso = shiftLocalIsoDate(todayIso, -6);
  const { data: rangeFoodLogs = [] } = useNutritionRangeLogs(start7DaysIso, todayIso);

  const trainedExercises = useMemo(() => {
    const counts = new Map<string, number>();
    for (const sess of overloadHistory) {
      for (const s of sess.sets) {
        if (s.isCompleted && s.setType !== 'warmup' && s.deletedAt == null) {
          counts.set(s.exerciseId, (counts.get(s.exerciseId) ?? 0) + 1);
        }
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => exerciseMap.get(id))
      .filter((ex): ex is Exercise => ex !== undefined);
  }, [overloadHistory, exerciseMap]);

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('');
  const activeExerciseId =
    selectedExerciseId ||
    trainedExercises[0]?.id ||
    '00000000-0000-4000-8000-000000000001';
  const activeExercise = exerciseMap.get(activeExerciseId);

  const exerciseSeries = useMemo(() => {
    const sortedSessions = [...overloadHistory].sort(
      (a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt),
    );

    const points: Array<{
      dateLabel: string;
      e1rm: number;
      volume: number;
      bestReps: number;
    }> = [];

    for (const sess of sortedSessions) {
      const summary = summarizeExerciseWorkingSets({
        sets: sess.sets,
        exerciseId: activeExerciseId,
        equipmentType: activeExercise?.equipmentType,
        userBodyweightKg: sess.sessionBodyweightKg,
      });

      if (summary.workingSetCount === 0) continue;

      points.push({
        dateLabel: new Date(sess.startedAt).toLocaleDateString('th-TH', {
          day: 'numeric',
          month: 'short',
        }),
        e1rm: fromCanonicalKg(summary.topSetE1rmKg, unitSystem),
        volume: fromCanonicalKg(summary.totalWorkingVolumeKg, unitSystem),
        bestReps: summary.bestSet?.reps ?? 0,
      });
    }

    return points;
  }, [overloadHistory, activeExerciseId, activeExercise, unitSystem]);

  const allTimePeakE1rm = useMemo(
    () => exerciseSeries.reduce((max, p) => Math.max(max, p.e1rm), 0),
    [exerciseSeries],
  );

  const weeklyMuscleSetsData = useMemo(() => {
    const cutoffMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const tally = new Map<MuscleGroup, number>();

    for (const sess of overloadHistory) {
      if (Date.parse(sess.startedAt) < cutoffMs) continue;
      for (const s of sess.sets) {
        if (!s.isCompleted || s.setType === 'warmup' || s.deletedAt != null) {
          continue;
        }
        const ex = exerciseMap.get(s.exerciseId);
        if (!ex) continue;
        tally.set(ex.muscleGroup, (tally.get(ex.muscleGroup) ?? 0) + 1);
      }
    }

    return Array.from(tally.entries())
      .map(([muscle, sets]) => ({
        muscle: MUSCLE_TH_LABELS[muscle],
        sets,
      }))
      .sort((a, b) => b.sets - a.sets);
  }, [overloadHistory, exerciseMap]);

  const totalWeeklySets = useMemo(
    () => weeklyMuscleSetsData.reduce((sum, m) => sum + m.sets, 0),
    [weeklyMuscleSetsData],
  );

  const nutrition7DaySeries = useMemo(() => {
    const days: Array<{ dateLabel: string; kcal: number; proteinG: number }> = [];
    for (let i = -6; i <= 0; i += 1) {
      const iso = shiftLocalIsoDate(todayIso, i);
      const logsForDay = rangeFoodLogs.filter((l) => l.loggedDate === iso);
      const agg = aggregateDailyNutrition({
        logs: logsForDay,
        targets: {
          targetKcal: profile?.targetKcal ?? 2200,
          targetProteinG: profile?.targetProteinG ?? 160,
          targetCarbsG: profile?.targetCarbsG ?? 220,
          targetFatG: profile?.targetFatG ?? 70,
        },
      });
      const [, m, d] = iso.split('-').map(Number);
      days.push({
        dateLabel: `${d}/${m}`,
        kcal: Math.round(agg.consumed.kcal),
        proteinG: Math.round(agg.consumed.proteinG),
      });
    }
    return days;
  }, [todayIso, rangeFoodLogs, profile]);

  const avgLoggedKcal = useMemo(() => {
    const activeDays = nutrition7DaySeries.filter((d) => d.kcal > 0);
    if (activeDays.length === 0) return 0;
    return Math.round(
      activeDays.reduce((s, d) => s + d.kcal, 0) / activeDays.length,
    );
  }, [nutrition7DaySeries]);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted-foreground">ภาพรวมความก้าวหน้า</p>
        <h2 className="text-2xl font-bold tracking-tight">สถิติของคุณ</h2>
      </div>

      {/* Hero Highlights Card */}
      <div
        className="relative overflow-hidden rounded-3xl p-5 text-white shadow-lg"
        style={{
          backgroundImage:
            'radial-gradient(70% 60% at 100% 0%, rgba(255,92,0,0.22), transparent 70%), repeating-linear-gradient(135deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 7px), linear-gradient(150deg, #2A2A30, #0B0B0D)',
        }}
      >
        <div className="flex items-center justify-between text-sm">
          <span className="truncate text-white/70">
            {activeExercise?.name ?? 'ความแข็งแรงสูงสุด'}
          </span>
          <span className="flex shrink-0 items-center gap-1.5 text-white/90">
            <Award className="h-4 w-4 text-brand" />
            สถิติสูงสุด
          </span>
        </div>

        <div className="mt-4 flex items-baseline gap-1.5 tabular-nums">
          <span className="text-4xl font-bold tracking-tight">
            {allTimePeakE1rm > 0 ? allTimePeakE1rm : '—'}
          </span>
          {allTimePeakE1rm > 0 && (
            <span className="text-sm text-white/60">{unitLabel} (e1RM)</span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-3.5 tabular-nums">
          <div>
            <p className="text-xs text-white/60">เซตสัปดาห์นี้</p>
            <p className="mt-0.5 text-base font-semibold">{totalWeeklySets} เซต</p>
          </div>
          <div>
            <p className="text-xs text-white/60">แคลอรี่เฉลี่ย 7 วัน</p>
            <p className="mt-0.5 text-base font-semibold">
              {avgLoggedKcal > 0
                ? `${avgLoggedKcal.toLocaleString('en-US')} kcal`
                : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* 1. Strength e1RM Trend */}
      <Card>
        <CardHeader className="space-y-3 pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">ความแข็งแรงรายท่า (e1RM)</CardTitle>
            {allTimePeakE1rm > 0 && (
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                PR {allTimePeakE1rm} {unitLabel}
              </span>
            )}
          </div>

          <select
            aria-label="เลือกท่าดูสถิติ"
            value={activeExerciseId}
            onChange={(e) => setSelectedExerciseId(e.target.value)}
            className="flex h-11 w-full rounded-2xl bg-fill/[0.07] px-3.5 text-sm font-semibold focus:outline-none"
          >
            {(trainedExercises.length > 0
              ? trainedExercises
              : Array.from(exerciseMap.values()).slice(0, 15)
            ).map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} {ex.nameTh ? `· ${ex.nameTh}` : ''}
              </option>
            ))}
          </select>
        </CardHeader>

        <CardContent className="pt-2">
          {exerciseSeries.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              จบการซ้อมอย่างน้อย 1 ครั้งเพื่อดูกราฟพัฒนาการของท่านี้
            </p>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={exerciseSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="dateLabel" stroke="#a1a1aa" fontSize={11} />
                  <YAxis stroke="#a1a1aa" fontSize={11} width={42} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      borderColor: 'hsl(var(--border))',
                      color: 'hsl(var(--popover-foreground))',
                      borderRadius: '1rem',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="e1rm"
                    name={`e1RM (${unitLabel})`}
                    stroke="#FF5C00"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#FF5C00' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Weekly Sets per Muscle Group */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">เซตแยกตามกล้ามเนื้อ · 7 วันล่าสุด</CardTitle>
        </CardHeader>
        <CardContent>
          {weeklyMuscleSetsData.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              ยังไม่มีบันทึกการซ้อมในรอบ 7 วันที่ผ่านมา
            </p>
          ) : (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyMuscleSetsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="muscle" stroke="#a1a1aa" fontSize={11} />
                  <YAxis stroke="#a1a1aa" fontSize={11} allowDecimals={false} width={32} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      borderColor: 'hsl(var(--border))',
                      color: 'hsl(var(--popover-foreground))',
                      borderRadius: '1rem',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="sets"
                    name="จำนวนเซต"
                    fill="hsl(var(--foreground))"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. 7-Day Calorie Adherence */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base">พลังงานรายวัน · 7 วัน</CardTitle>
          <span className="text-xs tabular-nums text-muted-foreground">
            เป้า {(profile?.targetKcal ?? 2200).toLocaleString('en-US')} kcal
          </span>
        </CardHeader>
        <CardContent>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={nutrition7DaySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="dateLabel" stroke="#a1a1aa" fontSize={11} />
                <YAxis stroke="#a1a1aa" fontSize={11} width={44} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    borderColor: 'hsl(var(--border))',
                    color: 'hsl(var(--popover-foreground))',
                    borderRadius: '1rem',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine
                  y={profile?.targetKcal ?? 2200}
                  stroke="hsl(var(--muted-foreground))"
                  strokeDasharray="4 4"
                />
                <Bar
                  dataKey="kcal"
                  name="แคลอรี่ (kcal)"
                  fill="#FF5C00"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
