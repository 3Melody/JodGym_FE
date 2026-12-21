import { Flame, Minus, Sparkles, TrendingDown } from 'lucide-react';
import {
  formatWeightDisplay,
  type ProgressiveOverloadResult,
  type UnitSystem,
} from '@/domain';

const PILL =
  'inline-flex min-h-[26px] items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold tabular-nums';

export function OverloadVerdictBadge({
  result,
  unitSystem,
}: {
  result: ProgressiveOverloadResult;
  unitSystem: UnitSystem;
}) {
  if (!result.hasCompletedWorkingSets) {
    return (
      <span className={`${PILL} bg-fill/5 font-medium text-muted-foreground`}>
        ติ๊ก ✓ เมื่อทำเซตเสร็จ
      </span>
    );
  }

  if (result.verdict === 'first_time') {
    return (
      <span className={`${PILL} bg-fill/10 text-foreground`}>
        <Sparkles className="h-3 w-3" />
        ครั้งแรกของท่านี้
      </span>
    );
  }

  if (result.verdict === 'overloaded') {
    const detail =
      result.comparisonMode === 'bodyweight_reps'
        ? `+${result.deltas?.totalWorkingReps.delta ?? 0} reps`
        : (result.deltas?.topSetE1rmKg.delta ?? 0) > 0
          ? `e1RM +${formatWeightDisplay(result.deltas?.topSetE1rmKg.delta ?? 0, unitSystem)}`
          : `Vol +${formatWeightDisplay(result.deltas?.workingVolumeKg.delta ?? 0, unitSystem)}`;

    return (
      <span className={`${PILL} bg-emerald-500/15 text-emerald-600 dark:text-emerald-400`}>
        <Flame className="h-3 w-3 text-brand" />
        ดีกว่าครั้งก่อน · {detail}
      </span>
    );
  }

  if (result.verdict === 'maintained') {
    return (
      <span className={`${PILL} bg-amber-500/15 text-amber-600 dark:text-amber-400`}>
        <Minus className="h-3 w-3" />
        เท่าครั้งก่อน
      </span>
    );
  }

  const dropDetail =
    result.comparisonMode === 'bodyweight_reps'
      ? `${result.deltas?.totalWorkingReps.delta ?? 0} reps`
      : `${result.deltas?.topSetE1rmKg.percentageChange ?? 0}%`;

  return (
    <span className={`${PILL} bg-rose-500/15 text-rose-600 dark:text-rose-400`}>
      <TrendingDown className="h-3 w-3" />
      ต่ำกว่าครั้งก่อน · {dropDetail}
    </span>
  );
}
