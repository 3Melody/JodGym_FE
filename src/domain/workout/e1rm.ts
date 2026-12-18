import { roundTo2 } from '../schemas/common.schema';
import type { EquipmentType } from '../schemas/exercise.schema';

export interface E1rmCalculationInput {
  weightKg: number;
  reps: number;
  equipmentType?: EquipmentType;
  userBodyweightKg?: number | null;
}

/**
 * Resolves effective load in kg.
 * For bodyweight movements (e.g. Pull-Up, Dip), combines userBodyweightKg (when known)
 * with added external weightKg; otherwise uses external weightKg directly.
 */
export function resolveEffectiveWeightKg(input: {
  weightKg: number;
  equipmentType?: EquipmentType;
  userBodyweightKg?: number | null;
}): number {
  const safeExternalWeight =
    Number.isFinite(input.weightKg) && input.weightKg > 0 ? input.weightKg : 0;

  if (
    input.equipmentType === 'bodyweight' &&
    typeof input.userBodyweightKg === 'number' &&
    Number.isFinite(input.userBodyweightKg) &&
    input.userBodyweightKg > 0
  ) {
    return roundTo2(input.userBodyweightKg + safeExternalWeight);
  }

  return roundTo2(safeExternalWeight);
}

/**
 * Calculates Estimated 1-Rep Max (e1RM) in kg using the Epley formula:
 *   e1RM = weight * (1 + reps / 30)
 *
 * Edge cases:
 * - reps <= 0 or effective weight <= 0 => 0
 * - reps === 1 => exact effective weight (avoids Epley's +3.33% inflation on true 1RM)
 * - bodyweight exercises => supports userBodyweightKg + added weightKg
 */
export function calculateEpleyE1rm(input: E1rmCalculationInput): number {
  if (!Number.isFinite(input.reps) || input.reps <= 0) {
    return 0;
  }

  const effectiveWeightKg = resolveEffectiveWeightKg({
    weightKg: input.weightKg,
    equipmentType: input.equipmentType,
    userBodyweightKg: input.userBodyweightKg,
  });

  if (effectiveWeightKg <= 0) {
    return 0;
  }

  if (input.reps === 1) {
    return effectiveWeightKg;
  }

  return roundTo2(effectiveWeightKg * (1 + input.reps / 30));
}
