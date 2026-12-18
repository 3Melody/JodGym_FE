import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  aggregateDailyNutrition,
  calculateFoodLogMacros,
  type MealType,
} from '@/domain';
import { useActiveProfile } from '@/features/workout/hooks/useWorkoutQueries';
import {
  shiftLocalIsoDate,
  toLocalIsoDate,
  useDailyFoodLogs,
  useNutritionMutations,
} from '../hooks/useNutritionQueries';
import { QuickAddFoodDialog } from './QuickAddFoodDialog';

const MEAL_SECTIONS: Array<{ type: MealType; label: string }> = [
  { type: 'breakfast', label: 'มื้อเช้า (Breakfast)' },
  { type: 'lunch', label: 'มื้อกลางวัน (Lunch)' },
  { type: 'dinner', label: 'มื้อเย็น (Dinner)' },
  { type: 'snack', label: 'ของว่าง / เวย์ (Snack)' },
];

const GOAL_BADGE: Record<'cut' | 'maintain' | 'bulk', string> = {
  cut: 'Cut • ลดไขมัน',
  maintain: 'Maintain • คงน้ำหนัก',
  bulk: 'Bulk • เพิ่มกล้ามเนื้อ',
};

export function NutritionScreen() {
  const todayIso = toLocalIsoDate();
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [activeDialogMeal, setActiveDialogMeal] = useState<{
    type: MealType;
    label: string;
  } | null>(null);

  const { data: profile } = useActiveProfile();
  const { data: dailyLogs = [] } = useDailyFoodLogs(selectedDate);
  const { deleteLog } = useNutritionMutations();

  const summary = useMemo(
    () =>
      aggregateDailyNutrition({
        logs: dailyLogs,
        targets: {
          targetKcal: profile?.targetKcal ?? 2200,
          targetProteinG: profile?.targetProteinG ?? 160,
          targetCarbsG: profile?.targetCarbsG ?? 220,
          targetFatG: profile?.targetFatG ?? 70,
        },
      }),
    [dailyLogs, profile],
  );

  const kcalPct = Math.min(100, summary.progress.kcal.percentage);

  return (
    <div className="space-y-4">
      {/* Date Navigator */}
      <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-2 py-1.5">
        <button
          type="button"
          onClick={() => setSelectedDate((d) => shiftLocalIsoDate(d, -1))}
          className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-secondary"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="text-center">
          <p className="text-xs font-bold">
            {selectedDate === todayIso ? 'วันนี้' : selectedDate}
          </p>
          <p className="text-[10px] text-muted-foreground">{selectedDate}</p>
        </div>

        <button
          type="button"
          onClick={() => setSelectedDate((d) => shiftLocalIsoDate(d, 1))}
          className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-secondary"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Macro Summary Dashboard */}
      <Card className="border-primary/30">
        <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">สรุปพลังงานและมาโครรายวัน</CardTitle>
          <Badge variant="secondary" className="text-[10px]">
            {GOAL_BADGE[profile?.goalType ?? 'maintain']}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-extrabold tracking-tight">
                  {Math.round(summary.consumed.kcal)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {' '}
                  / {summary.progress.kcal.target} kcal
                </span>
              </div>
              <span
                className={`text-xs font-semibold ${
                  summary.progress.kcal.overage > 0
                    ? 'text-amber-300'
                    : 'text-emerald-300'
                }`}
              >
                {summary.progress.kcal.overage > 0
                  ? `เกินเป้า +${Math.round(summary.progress.kcal.overage)} kcal`
                  : `เหลืออีก ${Math.round(summary.progress.kcal.remaining)} kcal`}
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  summary.progress.kcal.overage > 0 ? 'bg-amber-400' : 'bg-primary'
                }`}
                style={{ width: `${kcalPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              {
                label: 'โปรตีน (P)',
                prog: summary.progress.proteinG,
                barColor: 'bg-sky-400',
                splitPct: summary.macroCalorieSplitPct.proteinPct,
              },
              {
                label: 'คาร์บ (C)',
                prog: summary.progress.carbsG,
                barColor: 'bg-amber-400',
                splitPct: summary.macroCalorieSplitPct.carbsPct,
              },
              {
                label: 'ไขมัน (F)',
                prog: summary.progress.fatG,
                barColor: 'bg-rose-400',
                splitPct: summary.macroCalorieSplitPct.fatPct,
              },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-border bg-background/50 p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold">{m.label}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {Math.round(m.splitPct)}%
                  </span>
                </div>
                <p className="text-xs font-bold">
                  {Math.round(m.prog.consumed)}
                  <span className="font-normal text-muted-foreground">
                    /{m.prog.target}g
                  </span>
                </p>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`h-full rounded-full ${m.barColor}`}
                    style={{ width: `${Math.min(100, m.prog.percentage)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 4 Meal Sections */}
      <div className="space-y-3">
        {MEAL_SECTIONS.map((meal) => {
          const mealLogs = dailyLogs.filter((l) => l.mealType === meal.type);
          const mealTotals = summary.byMeal[meal.type];

          return (
            <Card key={meal.type}>
              <CardHeader className="py-3 px-3.5 flex-row items-center justify-between space-y-0 border-b border-border/60">
                <div>
                  <h3 className="font-semibold text-sm">{meal.label}</h3>
                  <p className="text-[11px] text-muted-foreground">
                    {Math.round(mealTotals.kcal)} kcal • P {Math.round(mealTotals.proteinG)}g • C{' '}
                    {Math.round(mealTotals.carbsG)}g • F {Math.round(mealTotals.fatG)}g
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="h-8 px-2.5 text-xs"
                  onClick={() => setActiveDialogMeal(meal)}
                >
                  <Plus className="h-3.5 w-3.5" />
                  เพิ่ม
                </Button>
              </CardHeader>

              <CardContent className="p-2.5 space-y-1.5">
                {mealLogs.length === 0 ? (
                  <p className="py-2 text-center text-xs text-muted-foreground/70">
                    ยังไม่มีรายการอาหารในมื้อนี้
                  </p>
                ) : (
                  mealLogs.map((log) => {
                    const rowMacros = calculateFoodLogMacros(log);
                    return (
                      <div
                        key={log.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-background/50 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">
                            {log.snapshotFoodName}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {log.servings} × {log.snapshotServingLabel} • P{' '}
                            {rowMacros.proteinG}g / C {rowMacros.carbsG}g / F{' '}
                            {rowMacros.fatG}g
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-bold">
                            {Math.round(rowMacros.kcal)} kcal
                          </span>
                          <button
                            type="button"
                            aria-label="ลบรายการอาหาร"
                            onClick={() => deleteLog.mutate(log.id)}
                            className="p-1 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {activeDialogMeal && (
        <QuickAddFoodDialog
          open={true}
          onOpenChange={(open) => {
            if (!open) setActiveDialogMeal(null);
          }}
          loggedDate={selectedDate}
          mealType={activeDialogMeal.type}
          mealLabel={activeDialogMeal.label}
        />
      )}
    </div>
  );
}
