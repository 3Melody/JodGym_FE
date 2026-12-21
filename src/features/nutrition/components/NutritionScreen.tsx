import {
  Apple,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Moon,
  Plus,
  Sun,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  aggregateDailyNutrition,
  calculateFoodLogMacros,
  type MealType,
} from '@/domain';
import { useActiveProfile } from '@/features/workout/hooks/useWorkoutQueries';
import { useActiveWorkoutStore } from '@/features/workout/store/active-workout.store';
import {
  shiftLocalIsoDate,
  toLocalIsoDate,
  useDailyFoodLogs,
  useNutritionMutations,
} from '../hooks/useNutritionQueries';
import { QuickAddFoodDialog } from './QuickAddFoodDialog';

const MEAL_META: ReadonlyArray<{
  type: MealType;
  shortLabel: string;
  fullLabel: string;
  icon: typeof Coffee;
  tintClass: string;
}> = [
  {
    type: 'breakfast',
    shortLabel: 'มื้อเช้า',
    fullLabel: 'มื้อเช้า',
    icon: Coffee,
    tintClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
  {
    type: 'lunch',
    shortLabel: 'มื้อเที่ยง',
    fullLabel: 'มื้อเที่ยง',
    icon: Sun,
    tintClass: 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
  },
  {
    type: 'dinner',
    shortLabel: 'มื้อเย็น',
    fullLabel: 'มื้อเย็น',
    icon: Moon,
    tintClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  },
  {
    type: 'snack',
    shortLabel: 'ของว่าง',
    fullLabel: 'ของว่าง',
    icon: Apple,
    tintClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  },
];

const GOAL_LABELS: Record<'cut' | 'maintain' | 'bulk', string> = {
  cut: 'เป้าหมาย · ลดไขมัน',
  maintain: 'เป้าหมาย · คงน้ำหนัก',
  bulk: 'เป้าหมาย · เพิ่มกล้ามเนื้อ',
};

function defaultMealForCurrentHour(): { type: MealType; label: string } {
  const h = new Date().getHours();
  if (h < 11) return { type: 'breakfast', label: 'มื้อเช้า' };
  if (h < 15) return { type: 'lunch', label: 'มื้อเที่ยง' };
  if (h < 21) return { type: 'dinner', label: 'มื้อเย็น' };
  return { type: 'snack', label: 'ของว่าง' };
}

function formatThaiIsoDate(isoDate: string, todayIso: string): string {
  if (isoDate === todayIso) return 'วันนี้';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
  return dt.toLocaleDateString('th-TH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function NutritionScreen() {
  const todayIso = toLocalIsoDate();
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [activeDialogMeal, setActiveDialogMeal] = useState<{
    type: MealType;
    label: string;
  } | null>(null);

  const restRunning = useActiveWorkoutStore((s) => s.restTimer.isRunning);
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
  const isOverTarget = summary.progress.kcal.overage > 0;

  return (
    <div className="space-y-5">
      {/* Top Circular Date Bar (matches bank-app header controls) */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="วันก่อนหน้า"
          onClick={() => setSelectedDate((d) => shiftLocalIsoDate(d, -1))}
          className="glass flex h-11 w-11 items-center justify-center rounded-full active:scale-95"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="text-center">
          <p className="text-base font-bold tracking-tight">
            {formatThaiIsoDate(selectedDate, todayIso)}
          </p>
          {selectedDate !== todayIso && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayIso)}
              className="text-xs font-medium text-brand"
            >
              กลับไปวันนี้
            </button>
          )}
        </div>

        <button
          type="button"
          aria-label="วันถัดไป"
          onClick={() => setSelectedDate((d) => shiftLocalIsoDate(d, 1))}
          className="glass flex h-11 w-11 items-center justify-center rounded-full active:scale-95"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Dark Textured Nutrition Balance Card */}
      <div
        className="relative overflow-hidden rounded-3xl p-5 text-white shadow-lg"
        style={{
          backgroundImage:
            'radial-gradient(70% 60% at 100% 0%, rgba(255,92,0,0.22), transparent 70%), repeating-linear-gradient(135deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 7px), linear-gradient(150deg, #2A2A30, #0B0B0D)',
        }}
      >
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/70">
            {GOAL_LABELS[profile?.goalType ?? 'maintain']}
          </span>
          <span className="flex items-center gap-1.5 font-medium tabular-nums text-white/95">
            <span
              className={`h-2 w-2 rounded-full ${
                isOverTarget ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
            />
            {isOverTarget
              ? `เกินเป้า +${Math.round(summary.progress.kcal.overage).toLocaleString('en-US')} kcal`
              : `เหลือ ${Math.round(summary.progress.kcal.remaining).toLocaleString('en-US')} kcal`}
          </span>
        </div>

        <div className="mt-5">
          <p className="text-xs text-white/60">พลังงานที่ทานวันนี้</p>
          <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
            <span className="text-4xl font-bold tracking-tight">
              {Math.round(summary.consumed.kcal).toLocaleString('en-US')}
            </span>
            <span className="text-sm text-white/60">
              / {summary.progress.kcal.target.toLocaleString('en-US')} kcal
            </span>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isOverTarget ? 'bg-amber-400' : 'bg-brand'
              }`}
              style={{ width: `${kcalPct}%` }}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-3.5 tabular-nums">
          {[
            { label: 'โปรตีน', prog: summary.progress.proteinG },
            { label: 'คาร์บ', prog: summary.progress.carbsG },
            { label: 'ไขมัน', prog: summary.progress.fatG },
          ].map((m) => (
            <div key={m.label}>
              <p className="text-xs text-white/60">{m.label}</p>
              <p className="mt-0.5 text-sm font-semibold">
                {Math.round(m.prog.consumed)}
                <span className="font-normal text-white/50">/{m.prog.target}g</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Segmented 4-Meal Quick Action Row */}
      <div className="glass grid grid-cols-4 divide-x divide-fill/10 overflow-hidden rounded-3xl">
        {MEAL_META.map((meal) => {
          const Icon = meal.icon;
          const mealKcal = Math.round(summary.byMeal[meal.type].kcal);
          return (
            <button
              key={meal.type}
              type="button"
              onClick={() =>
                setActiveDialogMeal({ type: meal.type, label: meal.fullLabel })
              }
              className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 px-1 text-center active:bg-fill/10"
            >
              <Icon className="h-5 w-5 text-muted-foreground" />
              <span className="text-xs font-semibold">{meal.shortLabel}</span>
              <span className="text-[11px] tabular-nums text-muted-foreground">
                {mealKcal > 0 ? `${mealKcal}` : '+ เพิ่ม'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Clean Transaction-Style Food Log List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-semibold text-muted-foreground">รายการที่ทาน</h3>
          {dailyLogs.length > 0 && (
            <span className="text-xs tabular-nums text-muted-foreground">
              {dailyLogs.length} รายการ
            </span>
          )}
        </div>

        {dailyLogs.length === 0 ? (
          <div className="glass rounded-3xl px-5 py-9 text-center text-sm text-muted-foreground">
            ยังไม่มีรายการอาหาร แตะมื้อด้านบนเพื่อเริ่มจดได้เลย
          </div>
        ) : (
          <div className="glass divide-y divide-fill/5 rounded-3xl px-4">
            {dailyLogs.map((log) => {
              const rowMacros = calculateFoodLogMacros(log);
              const meta =
                MEAL_META.find((m) => m.type === log.mealType) ?? MEAL_META[0]!;
              const MealIcon = meta.icon;

              return (
                <div
                  key={log.id}
                  className="flex min-h-[68px] items-center gap-3 py-3"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${meta.tintClass}`}
                  >
                    <MealIcon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{log.snapshotFoodName}</p>
                    <p className="truncate text-xs tabular-nums text-muted-foreground">
                      {meta.shortLabel} · {log.servings} × {log.snapshotServingLabel}
                    </p>
                  </div>

                  <div className="shrink-0 text-right tabular-nums">
                    <p className="font-semibold">
                      {Math.round(rowMacros.kcal)} kcal
                    </p>
                    <p className="text-xs text-muted-foreground">
                      โปรตีน {Math.round(rowMacros.proteinG)}g
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label="ลบรายการอาหาร"
                    onClick={() => deleteLog.mutate(log.id)}
                    className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground/70 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Pill CTA */}
      {!restRunning && (
        <div className="pointer-events-none fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-1/2 z-20 flex w-full max-w-[430px] -translate-x-1/2 justify-center">
          <button
            type="button"
            onClick={() => setActiveDialogMeal(defaultMealForCurrentHour())}
            className="pointer-events-auto flex min-h-[52px] items-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground shadow-xl active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            เพิ่มรายการอาหาร
          </button>
        </div>
      )}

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
