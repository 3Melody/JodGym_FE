import { describe, expect, it } from 'vitest';
import { LOCAL_SYSTEM_EXERCISES_SEED } from '@/infrastructure/db/seed-local';
import { exerciseSchema } from '../schemas/exercise.schema';
import {
  formatWeightDisplay,
  fromCanonicalKg,
  toCanonicalKg,
} from '../units/weight-converter';
import {
  adjustRestTimer,
  getRestTimerSnapshot,
  startRestTimer,
} from '../workout/rest-timer';

describe('Timestamp Rest Timer, Weight Units & Seed Schemas', () => {
  it('computes accurate rest timer countdown after background sleep without setInterval ticks', () => {
    const t0 = 1_700_000_000_000;
    const timer = startRestTimer(90, t0);

    expect(timer.targetEndTimestamp).toBe(t0 + 90_000);

    // Simulate OS backgrounding the WebView for 62.4 seconds with zero JS ticks
    const mid = getRestTimerSnapshot(timer, t0 + 62_400);
    expect(mid.isRunning).toBe(true);
    expect(mid.isCompleted).toBe(false);
    expect(mid.remainingSeconds).toBe(28);

    // User taps +15s
    const extended = adjustRestTimer(timer, 15, t0 + 62_400);
    expect(getRestTimerSnapshot(extended, t0 + 62_400).remainingSeconds).toBe(43);

    // Time passes targetEndTimestamp while screen is locked
    const done = getRestTimerSnapshot(extended, t0 + 120_000);
    expect(done.isCompleted).toBe(true);
    expect(done.isRunning).toBe(false);
    expect(done.remainingMs).toBe(0);
    expect(done.progressRatio).toBe(1);
  });

  it('converts canonical kg <-> imperial lbs cleanly at UI boundary', () => {
    expect(fromCanonicalKg(100, 'metric')).toBe(100);
    expect(fromCanonicalKg(100, 'imperial')).toBe(220.46);
    expect(toCanonicalKg(225, 'imperial')).toBe(102.06);
    expect(formatWeightDisplay(100, 'metric')).toBe('100 kg');
    expect(formatWeightDisplay(100, 'imperial')).toBe('220.46 lbs');
  });

  it('validates all 52 seeded bilingual system exercises against strict Zod exerciseSchema', () => {
    expect(LOCAL_SYSTEM_EXERCISES_SEED.length).toBe(52);
    for (const seedEx of LOCAL_SYSTEM_EXERCISES_SEED) {
      const parsed = exerciseSchema.safeParse(seedEx);
      expect(parsed.success).toBe(true);
    }

    // Custom exercise without userId must fail ownership invariant
    const invalidCustom = exerciseSchema.safeParse({
      ...LOCAL_SYSTEM_EXERCISES_SEED[0],
      isSystem: false,
      userId: null,
    });
    expect(invalidCustom.success).toBe(false);
  });
});
