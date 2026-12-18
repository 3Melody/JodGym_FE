import { Flame, Minus, Sparkles, TrendingDown } from 'lucide-react';
import {
  formatWeightDisplay,
  type ProgressiveOverloadResult,
  type UnitSystem,
} from '@/domain';

export function OverloadVerdictBadge({
  result,
  unitSystem,
}: {
  result: ProgressiveOverloadResult;
  unitSystem: UnitSystem;
}) {
  if (!result.hasCompletedWorkingSets) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary/50 px-2.5 py-0.5 text-[11px] text-muted-foreground">
        ติ๊กถูกเซตทำงาน (Working Set) เพื่อคำนวณสถิติ
      </span>
    );
  }

  if (result.verdict === 'first_time') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/40 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-violet-300">
        <Sparkles className="h-3 w-3" />
        First Time • บันทึกสถิติตั้งต้น
      </span>
    );
  }

  if (result.verdict === 'overloaded') {
    const detail =
      result.comparisonMode === 'bodyweight_reps'
        ? `+${result.deltas?.totalWorkingReps.delta ?? 0} Reps รวม`
        : (result.deltas?.topSetE1rmKg.delta ?? 0) > 0
          ? `e1RM +${formatWeightDisplay(result.deltas?.topSetE1rmKg.delta ?? 0, unitSystem)} (+${result.deltas?.topSetE1rmKg.percentageChange ?? 0}%)`
          : `Vol +${formatWeightDisplay(result.deltas?.workingVolumeKg.delta ?? 0, unitSystem)} (+${result.deltas?.workingVolumeKg.percentageChange ?? 0}%)`;

    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
        <Flame className="h-3 w-3" />
        Overloaded • {detail}
      </span>
    );
  }

  if (result.verdict === 'maintained') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
        <Minus className="h-3 w-3" />
        Maintained • รักษามาตรฐานเดิม
      </span>
    );
  }

  const dropDetail =
    result.comparisonMode === 'bodyweight_reps'
      ? `${result.deltas?.totalWorkingReps.delta ?? 0} Reps`
      : `e1RM ${result.deltas?.topSetE1rmKg.percentageChange ?? 0}%`;

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
      <TrendingDown className="h-3 w-3" />
      Regressed • {dropDetail}
    </span>
  );
}
