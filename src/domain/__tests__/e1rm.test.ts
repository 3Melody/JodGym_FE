import { describe, expect, it } from 'vitest';
import { calculateEpleyE1rm, resolveEffectiveWeightKg } from '../workout/e1rm';

describe('Epley e1RM Calculator', () => {
  it('computes standard Epley e1RM for multi-rep sets rounded to 2 decimals', () => {
    // 100 * (1 + 10/30) = 133.333... -> 133.33
    expect(calculateEpleyE1rm({ weightKg: 100, reps: 10 })).toBe(133.33);
    // 80 * (1 + 8/30) = 101.333... -> 101.33
    expect(calculateEpleyE1rm({ weightKg: 80, reps: 8 })).toBe(101.33);
  });

  it('returns exact weight when reps === 1 without +3.33% Epley inflation', () => {
    expect(calculateEpleyE1rm({ weightKg: 140, reps: 1 })).toBe(140);
    expect(calculateEpleyE1rm({ weightKg: 62.5, reps: 1 })).toBe(62.5);
  });

  it('returns 0 for zero or negative reps or zero effective load', () => {
    expect(calculateEpleyE1rm({ weightKg: 100, reps: 0 })).toBe(0);
    expect(calculateEpleyE1rm({ weightKg: 100, reps: -3 })).toBe(0);
    expect(calculateEpleyE1rm({ weightKg: 0, reps: 10 })).toBe(0);
    expect(calculateEpleyE1rm({ weightKg: -20, reps: 5 })).toBe(0);
  });

  it('combines userBodyweightKg + added weightKg for bodyweight movements', () => {
    expect(
      resolveEffectiveWeightKg({
        weightKg: 20,
        equipmentType: 'bodyweight',
        userBodyweightKg: 75,
      }),
    ).toBe(95);

    // 95 * (1 + 5/30) = 110.833... -> 110.83
    expect(
      calculateEpleyE1rm({
        weightKg: 20,
        reps: 5,
        equipmentType: 'bodyweight',
        userBodyweightKg: 75,
      }),
    ).toBe(110.83);
  });

  it('returns 0 e1RM for pure unweighted bodyweight when userBodyweightKg is unknown', () => {
    expect(
      calculateEpleyE1rm({
        weightKg: 0,
        reps: 12,
        equipmentType: 'bodyweight',
        userBodyweightKg: null,
      }),
    ).toBe(0);
  });
});
