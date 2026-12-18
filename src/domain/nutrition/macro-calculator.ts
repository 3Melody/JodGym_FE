import { roundTo2 } from '../schemas/common.schema';
import type { FoodLog, MealType } from '../schemas/nutrition.schema';
import type { Profile } from '../schemas/profile.schema';

export interface MacroTotals {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface MacroTargetProgress {
  consumed: number;
  target: number;
  remaining: number;
  overage: number;
  percentage: number;
}

export interface DailyNutritionSummary {
  consumed: MacroTotals;
  byMeal: Record<MealType, MacroTotals>;
  progress: {
    kcal: MacroTargetProgress;
    proteinG: MacroTargetProgress;
    carbsG: MacroTargetProgress;
    fatG: MacroTargetProgress;
  };
  macroCalorieSplitPct: {
    proteinPct: number;
    carbsPct: number;
    fatPct: number;
  };
  activeLogCount: number;
}

const EMPTY_MACROS: MacroTotals = {
  kcal: 0,
  proteinG: 0,
  carbsG: 0,
  fatG: 0,
};

/**
 * Computes macros for a single FoodLog entry strictly from its immutable
 * log-time snapshot multiplied by servings.
 */
export function calculateFoodLogMacros(
  log: Pick<
    FoodLog,
    | 'snapshotKcal'
    | 'snapshotProteinG'
    | 'snapshotCarbsG'
    | 'snapshotFatG'
    | 'servings'
  >,
): MacroTotals {
  const servings = Number.isFinite(log.servings) && log.servings > 0 ? log.servings : 0;
  return {
    kcal: roundTo2(log.snapshotKcal * servings),
    proteinG: roundTo2(log.snapshotProteinG * servings),
    carbsG: roundTo2(log.snapshotCarbsG * servings),
    fatG: roundTo2(log.snapshotFatG * servings),
  };
}

function buildTargetProgress(consumed: number, target: number): MacroTargetProgress {
  const safeTarget = Math.max(0, target);
  const roundedConsumed = roundTo2(consumed);
  const remaining = roundTo2(Math.max(0, safeTarget - roundedConsumed));
  const overage = roundTo2(Math.max(0, roundedConsumed - safeTarget));
  const percentage =
    safeTarget > 0 ? roundTo2((roundedConsumed / safeTarget) * 100) : 0;

  return {
    consumed: roundedConsumed,
    target: safeTarget,
    remaining,
    overage,
    percentage,
  };
}

/**
 * Aggregates all active (non-deleted) food logs for a day and compares them
 * against the user's daily calorie & macro goals.
 */
export function aggregateDailyNutrition(params: {
  logs: readonly Pick<
    FoodLog,
    | 'mealType'
    | 'snapshotKcal'
    | 'snapshotProteinG'
    | 'snapshotCarbsG'
    | 'snapshotFatG'
    | 'servings'
    | 'deletedAt'
  >[];
  targets: Pick<
    Profile,
    'targetKcal' | 'targetProteinG' | 'targetCarbsG' | 'targetFatG'
  >;
}): DailyNutritionSummary {
  const byMeal: Record<MealType, MacroTotals> = {
    breakfast: { ...EMPTY_MACROS },
    lunch: { ...EMPTY_MACROS },
    dinner: { ...EMPTY_MACROS },
    snack: { ...EMPTY_MACROS },
  };

  let totalKcal = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  let activeLogCount = 0;

  for (const log of params.logs) {
    if (log.deletedAt != null) {
      continue;
    }

    const row = calculateFoodLogMacros(log);
    activeLogCount += 1;

    totalKcal += row.kcal;
    totalProtein += row.proteinG;
    totalCarbs += row.carbsG;
    totalFat += row.fatG;

    const bucket = byMeal[log.mealType];
    bucket.kcal = roundTo2(bucket.kcal + row.kcal);
    bucket.proteinG = roundTo2(bucket.proteinG + row.proteinG);
    bucket.carbsG = roundTo2(bucket.carbsG + row.carbsG);
    bucket.fatG = roundTo2(bucket.fatG + row.fatG);
  }

  const consumed: MacroTotals = {
    kcal: roundTo2(totalKcal),
    proteinG: roundTo2(totalProtein),
    carbsG: roundTo2(totalCarbs),
    fatG: roundTo2(totalFat),
  };

  const proteinKcal = consumed.proteinG * 4;
  const carbsKcal = consumed.carbsG * 4;
  const fatKcal = consumed.fatG * 9;
  const macroDerivedTotalKcal = proteinKcal + carbsKcal + fatKcal;

  const macroCalorieSplitPct =
    macroDerivedTotalKcal > 0
      ? {
          proteinPct: roundTo2((proteinKcal / macroDerivedTotalKcal) * 100),
          carbsPct: roundTo2((carbsKcal / macroDerivedTotalKcal) * 100),
          fatPct: roundTo2((fatKcal / macroDerivedTotalKcal) * 100),
        }
      : { proteinPct: 0, carbsPct: 0, fatPct: 0 };

  return {
    consumed,
    byMeal,
    progress: {
      kcal: buildTargetProgress(consumed.kcal, params.targets.targetKcal),
      proteinG: buildTargetProgress(consumed.proteinG, params.targets.targetProteinG),
      carbsG: buildTargetProgress(consumed.carbsG, params.targets.targetCarbsG),
      fatG: buildTargetProgress(consumed.fatG, params.targets.targetFatG),
    },
    macroCalorieSplitPct,
    activeLogCount,
  };
}
