import { Award, TrendingUp } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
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

  // Exercises that have at least 1 completed working set in history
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

  // Chronological e1RM & Working Volume series for the selected exercise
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

  // 7-day working sets per muscle group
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

  // 7-day Calorie & Protein series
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
      days.push({
        dateLabel: iso.slice(5), // MM-DD
        kcal: Math.round(agg.consumed.kcal),
        proteinG: Math.round(agg.consumed.proteinG),
      });
    }
    return days;
  }, [todayIso, rangeFoodLogs, profile]);

  return (
    <div className="space-y-4">
      {/* 1. Progressive Overload e1RM Chart */}
      <Card>
        <CardHeader className="pb-2 space-y-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-primary" />
              กราฟพัฒนาการ e1RM รายท่า
            </CardTitle>
            {allTimePeakE1rm > 0 && (
              <Badge variant="default" className="text-[11px] gap-1">
                <Award className="h-3 w-3" />
                PR {allTimePeakE1rm} {unitLabel}
              </Badge>
            )}
          </div>

          <select
            aria-label="เลือกท่าดูสถิติ"
            value={activeExerciseId}
            onChange={(e) => setSelectedExerciseId(e.target.value)}
            className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-semibold"
          >
            {(trainedExercises.length > 0
              ? trainedExercises
              : Array.from(exerciseMap.values()).slice(0, 15)
            ).map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} {ex.nameTh ? `(${ex.nameTh})` : ''}
              </option>
            ))}
          </select>
        </CardHeader>

        <CardContent className="pt-2">
          {exerciseSeries.length === 0 ? (
            <p className="py-10 text-center text-xs text-muted-foreground">
              ยังไม่มีเซสชันที่จบแล้วสำหรับท่านี้ บันทึกและกดจบการซ้อมเพื่อดูกราฟพัฒนาการ
            </p>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={exerciseSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="dateLabel" stroke="#a1a1aa" fontSize={11} />
                  <YAxis stroke="#a1a1aa" fontSize={11} width={42} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="e1rm"
                    name={`Top e1RM (${unitLabel})`}
                    stroke="#22c55e"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#22c55e' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Weekly Working Sets per Muscle Group */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">
            จำนวนเซตทำงาน 7 วันล่าสุด (แยกกลุ่มกล้ามเนื้อ)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {weeklyMuscleSetsData.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              ยังไม่มีเซตทำงานในรอบ 7 วันที่ผ่านมา
            </p>
          ) : (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyMuscleSetsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="muscle" stroke="#a1a1aa" fontSize={11} />
                  <YAxis stroke="#a1a1aa" fontSize={11} allowDecimals={false} width={32} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="sets"
                    name="Working Sets"
                    fill="#38bdf8"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. 7-Day Calorie Adherence */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">แคลอรี่ 7 วันย้อนหลัง</CardTitle>
          <span className="text-xs text-muted-foreground">
            เป้า {profile?.targetKcal ?? 2200} kcal
          </span>
        </CardHeader>
        <CardContent>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={nutrition7DaySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="dateLabel" stroke="#a1a1aa" fontSize={11} />
                <YAxis stroke="#a1a1aa" fontSize={11} width={44} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#27272a',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine
                  y={profile?.targetKcal ?? 2200}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                />
                <Bar
                  dataKey="kcal"
                  name="แคลอรี่ (kcal)"
                  fill="#22c55e"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
