import { roundTo2 } from '../schemas/common.schema';
import type { UnitSystem } from '../schemas/profile.schema';

export const KG_TO_LBS_FACTOR = 2.20462262185;

/**
 * Converts canonical database weight (kg) into display unit value.
 */
export function fromCanonicalKg(weightKg: number, unitSystem: UnitSystem): number {
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    return 0;
  }
  if (unitSystem === 'imperial') {
    return roundTo2(weightKg * KG_TO_LBS_FACTOR);
  }
  return roundTo2(weightKg);
}

/**
 * Converts UI input value (in user's selected unitSystem) back to canonical kg
 * before storing in Dexie / PostgreSQL.
 */
export function toCanonicalKg(inputValue: number, unitSystem: UnitSystem): number {
  if (!Number.isFinite(inputValue) || inputValue <= 0) {
    return 0;
  }
  if (unitSystem === 'imperial') {
    return roundTo2(inputValue / KG_TO_LBS_FACTOR);
  }
  return roundTo2(inputValue);
}

export function formatWeightDisplay(
  weightKg: number,
  unitSystem: UnitSystem,
): string {
  const converted = fromCanonicalKg(weightKg, unitSystem);
  const unitLabel = unitSystem === 'imperial' ? 'lbs' : 'kg';
  const formatted = Number.isInteger(converted)
    ? converted.toString()
    : converted.toFixed(2).replace(/\.?0+$/, '');
  return `${formatted} ${unitLabel}`;
}
