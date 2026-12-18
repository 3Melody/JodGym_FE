import { roundTo2 } from '../schemas/common.schema';
import type { EquipmentType } from '../schemas/exercise.schema';
import type { SetType, WorkoutStatus } from '../schemas/workout.schema';
import { calculateEpleyE1rm, resolveEffectiveWeightKg } from './e1rm';

export type OverloadVerdict = 'overloaded' | 'maintained' | 'regressed' | 'first_time';

export type OverloadComparisonMode = 'weighted' | 'bodyweight_reps';

export interface OverloadSetInput {
  id?: string;
  exerciseId: string;
  setOrder: number;
  setType: SetType;
  weightKg: number;
  reps: number;
  rpe?: number | null;
  isCompleted: boolean;
  deletedAt?: string | null;
}

export interface HistoricalSessionInput {
  sessionId: string;
  status: WorkoutStatus;
  startedAt: string;
  endedAt?: string | null;
  sessionBodyweightKg?: number | null;
  deletedAt?: string | null;
  sets: readonly OverloadSetInput[];
}

export interface BestSetSummary {
  setOrder: number;
  weightKg: number;
  effectiveWeightKg: number;
  reps: number;
  e1rmKg: number;
}

export interface ExerciseSessionMetrics {
  workingSetCount: number;
  topSetE1rmKg: number;
  bestSet: BestSetSummary | null;
  totalWorkingVolumeKg: number;
  totalWorkingReps: number;
}

export interface MetricDelta {
  current: number;
  previous: number;
  delta: number;
  percentageChange: number | null;
}

export interface ProgressiveOverloadResult {
  exerciseId: string;
  verdict: OverloadVerdict;
  comparisonMode: OverloadComparisonMode;
  hasCompletedWorkingSets: boolean;
  previousSessionId: string | null;
  current: ExerciseSessionMetrics;
  previous: ExerciseSessionMetrics | null;
  deltas: {
    topSetE1rmKg: MetricDelta;
    bestSetWeightKg: MetricDelta;
    bestSetReps: MetricDelta;
    workingVolumeKg: MetricDelta;
    totalWorkingReps: MetricDelta;
  } | null;
}

const EPSILON = 0.01;

function computeMetricDelta(current: number, previous: number): MetricDelta {
  const delta = roundTo2(current - previous);
  const percentageChange =
    previous > 0 ? roundTo2(((current - previous) / previous) * 100) : null;
  return {
    current: roundTo2(current),
    previous: roundTo2(previous),
    delta,
    percentageChange,
  };
}

/**
 * Filters sets to completed, non-deleted, non-warmup working sets with >= 1 rep.
 */
export function filterEligibleWorkingSets(
  sets: readonly OverloadSetInput[],
  exerciseId: string,
): OverloadSetInput[] {
  return sets.filter(
    (set) =>
      set.exerciseId === exerciseId &&
      set.deletedAt == null &&
      set.isCompleted === true &&
      set.setType !== 'warmup' &&
      Number.isFinite(set.reps) &&
      set.reps > 0 &&
      Number.isFinite(set.weightKg) &&
      set.weightKg >= 0,
  );
}

/**
 * Summarizes working metrics for a single exercise within a session.
 * Warmup, incomplete, zero-rep, and soft-deleted sets are strictly excluded.
 */
export function summarizeExerciseWorkingSets(params: {
  sets: readonly OverloadSetInput[];
  exerciseId: string;
  equipmentType?: EquipmentType;
  userBodyweightKg?: number | null;
}): ExerciseSessionMetrics {
  const workingSets = filterEligibleWorkingSets(params.sets, params.exerciseId);

  if (workingSets.length === 0) {
    return {
      workingSetCount: 0,
      topSetE1rmKg: 0,
      bestSet: null,
      totalWorkingVolumeKg: 0,
      totalWorkingReps: 0,
    };
  }

  let bestSet: BestSetSummary | null = null;
  let totalVolume = 0;
  let totalReps = 0;

  for (const set of workingSets) {
    const effectiveWeightKg = resolveEffectiveWeightKg({
      weightKg: set.weightKg,
      equipmentType: params.equipmentType,
      userBodyweightKg: params.userBodyweightKg,
    });
    const e1rmKg = calculateEpleyE1rm({
      weightKg: set.weightKg,
      reps: set.reps,
      equipmentType: params.equipmentType,
      userBodyweightKg: params.userBodyweightKg,
    });

    totalVolume += effectiveWeightKg * set.reps;
    totalReps += set.reps;

    const candidate: BestSetSummary = {
      setOrder: set.setOrder,
      weightKg: roundTo2(set.weightKg),
      effectiveWeightKg,
      reps: set.reps,
      e1rmKg,
    };

    if (bestSet === null) {
      bestSet = candidate;
      continue;
    }

    const isBetterE1rm = candidate.e1rmKg > bestSet.e1rmKg + EPSILON;
    const isTiedE1rmHigherWeight =
      Math.abs(candidate.e1rmKg - bestSet.e1rmKg) <= EPSILON &&
      candidate.effectiveWeightKg > bestSet.effectiveWeightKg + EPSILON;
    const isTiedWeightMoreReps =
      Math.abs(candidate.e1rmKg - bestSet.e1rmKg) <= EPSILON &&
      Math.abs(candidate.effectiveWeightKg - bestSet.effectiveWeightKg) <= EPSILON &&
      candidate.reps > bestSet.reps;

    if (isBetterE1rm || isTiedE1rmHigherWeight || isTiedWeightMoreReps) {
      bestSet = candidate;
    }
  }

  return {
    workingSetCount: workingSets.length,
    topSetE1rmKg: bestSet?.e1rmKg ?? 0,
    bestSet,
    totalWorkingVolumeKg: roundTo2(totalVolume),
    totalWorkingReps: totalReps,
  };
}

/**
 * Selects the most recent COMPLETED, non-deleted previous session containing at
 * least one completed non-warmup set for `exerciseId`.
 */
export function findMostRecentCompletedExerciseSession(params: {
  exerciseId: string;
  currentSessionId?: string;
  history: readonly HistoricalSessionInput[];
}): HistoricalSessionInput | null {
  const candidates = params.history.filter((session) => {
    if (params.currentSessionId && session.sessionId === params.currentSessionId) {
      return false;
    }
    if (session.status !== 'completed' || session.deletedAt != null) {
      return false;
    }
    return filterEligibleWorkingSets(session.sets, params.exerciseId).length > 0;
  });

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort((a, b) => {
    const timeA = Date.parse(a.endedAt ?? a.startedAt);
    const timeB = Date.parse(b.endedAt ?? b.startedAt);
    return timeB - timeA;
  });

  return candidates[0] ?? null;
}

/**
 * Core Progressive Overload Verdict Engine.
 */
export function evaluateProgressiveOverload(params: {
  exerciseId: string;
  equipmentType?: EquipmentType;
  currentSessionId?: string;
  currentSets: readonly OverloadSetInput[];
  currentBodyweightKg?: number | null;
  previousSessions: readonly HistoricalSessionInput[];
}): ProgressiveOverloadResult {
  const current = summarizeExerciseWorkingSets({
    sets: params.currentSets,
    exerciseId: params.exerciseId,
    equipmentType: params.equipmentType,
    userBodyweightKg: params.currentBodyweightKg,
  });

  const hasCompletedWorkingSets = current.workingSetCount > 0;

  const prevSession = findMostRecentCompletedExerciseSession({
    exerciseId: params.exerciseId,
    currentSessionId: params.currentSessionId,
    history: params.previousSessions,
  });

  if (!prevSession) {
    const isUnweightedBodyweight =
      params.equipmentType === 'bodyweight' && current.topSetE1rmKg === 0;
    return {
      exerciseId: params.exerciseId,
      verdict: 'first_time',
      comparisonMode: isUnweightedBodyweight ? 'bodyweight_reps' : 'weighted',
      hasCompletedWorkingSets,
      previousSessionId: null,
      current,
      previous: null,
      deltas: null,
    };
  }

  const previous = summarizeExerciseWorkingSets({
    sets: prevSession.sets,
    exerciseId: params.exerciseId,
    equipmentType: params.equipmentType,
    userBodyweightKg: prevSession.sessionBodyweightKg ?? params.currentBodyweightKg,
  });

  const isPureUnweightedBodyweight =
    params.equipmentType === 'bodyweight' &&
    current.topSetE1rmKg === 0 &&
    previous.topSetE1rmKg === 0;

  const comparisonMode: OverloadComparisonMode = isPureUnweightedBodyweight
    ? 'bodyweight_reps'
    : 'weighted';

  const deltas = {
    topSetE1rmKg: computeMetricDelta(current.topSetE1rmKg, previous.topSetE1rmKg),
    bestSetWeightKg: computeMetricDelta(
      current.bestSet?.effectiveWeightKg ?? 0,
      previous.bestSet?.effectiveWeightKg ?? 0,
    ),
    bestSetReps: computeMetricDelta(
      current.bestSet?.reps ?? 0,
      previous.bestSet?.reps ?? 0,
    ),
    workingVolumeKg: computeMetricDelta(
      current.totalWorkingVolumeKg,
      previous.totalWorkingVolumeKg,
    ),
    totalWorkingReps: computeMetricDelta(
      current.totalWorkingReps,
      previous.totalWorkingReps,
    ),
  };

  if (!hasCompletedWorkingSets) {
    return {
      exerciseId: params.exerciseId,
      verdict: 'regressed',
      comparisonMode,
      hasCompletedWorkingSets: false,
      previousSessionId: prevSession.sessionId,
      current,
      previous,
      deltas,
    };
  }

  let verdict: OverloadVerdict;

  if (comparisonMode === 'bodyweight_reps') {
    if (
      deltas.bestSetReps.delta > 0 ||
      (deltas.bestSetReps.delta === 0 && deltas.totalWorkingReps.delta > 0)
    ) {
      verdict = 'overloaded';
    } else if (
      deltas.bestSetReps.delta === 0 &&
      deltas.totalWorkingReps.delta === 0
    ) {
      verdict = 'maintained';
    } else {
      verdict = 'regressed';
    }
  } else {
    const e1rmDelta = deltas.topSetE1rmKg.delta;
    const volumeDelta = deltas.workingVolumeKg.delta;

    if (
      e1rmDelta > EPSILON ||
      (Math.abs(e1rmDelta) <= EPSILON && volumeDelta > EPSILON)
    ) {
      verdict = 'overloaded';
    } else if (Math.abs(e1rmDelta) <= EPSILON && Math.abs(volumeDelta) <= EPSILON) {
      verdict = 'maintained';
    } else {
      verdict = 'regressed';
    }
  }

  return {
    exerciseId: params.exerciseId,
    verdict,
    comparisonMode,
    hasCompletedWorkingSets,
    previousSessionId: prevSession.sessionId,
    current,
    previous,
    deltas,
  };
}
