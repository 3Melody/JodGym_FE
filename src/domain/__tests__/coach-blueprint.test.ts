import { describe, expect, it } from 'vitest';
import {
  calculateCoachBlueprint,
  getArchetypesByGender,
  PHYSIQUE_ARCHETYPES,
} from '../coach/coach-blueprint';

describe('Coach Blueprint Engine', () => {
  it('separates male and female physique archetypes cleanly with images', () => {
    const male = getArchetypesByGender('male');
    const female = getArchetypesByGender('female');

    expect(male.length).toBe(3);
    expect(female.length).toBe(3);
    expect(PHYSIQUE_ARCHETYPES.every((a) => a.imageUrl.startsWith('/images/physiques/'))).toBe(
      true,
    );
  });

  it('computes male V-Taper calories, high protein, and starter routines accurately', () => {
    const plan = calculateCoachBlueprint({
      gender: 'male',
      age: 26,
      heightCm: 176,
      bodyweightKg: 70,
      trainingDaysPerWeek: 4,
      physiqueGoal: 'v_taper',
    });

    // Mifflin-St Jeor Male: 10*70 + 6.25*176 - 5*26 + 5 = 700 + 1100 - 130 + 5 = 1675
    expect(plan.bmrKcal).toBe(1675);
    expect(plan.tdeeKcal).toBe(Math.round(1675 * 1.55));
    expect(plan.targetKcal).toBeGreaterThan(plan.tdeeKcal);
    expect(plan.targetProteinG).toBe(140);
    expect(plan.starterPresets.length).toBeGreaterThanOrEqual(2);
  });

  it('computes female Hourglass & Lean Toned plans with healthy calorie floors', () => {
    const hourglass = calculateCoachBlueprint({
      gender: 'female',
      age: 25,
      heightCm: 163,
      bodyweightKg: 54,
      trainingDaysPerWeek: 4,
      physiqueGoal: 'hourglass_glutes',
    });

    // Mifflin-St Jeor Female: 10*54 + 6.25*163 - 5*25 - 161 = 540 + 1018.75 - 125 - 161 = 1272.75
    expect(hourglass.bmrKcal).toBe(1273);
    expect(hourglass.starterPresets.length).toBeGreaterThanOrEqual(2);

    const tinyCut = calculateCoachBlueprint({
      gender: 'female',
      age: 35,
      heightCm: 152,
      bodyweightKg: 45,
      trainingDaysPerWeek: 2,
      physiqueGoal: 'lean_toned',
    });
    expect(tinyCut.targetKcal).toBeGreaterThanOrEqual(1250);
  });

  it('builds strictly bodyweight-only routines for home users with no equipment', () => {
    const homeBw = calculateCoachBlueprint({
      gender: 'male',
      age: 26,
      heightCm: 175,
      bodyweightKg: 68,
      trainingDaysPerWeek: 4,
      physiqueGoal: 'v_taper',
      trainingLocation: 'home',
      homeEquipment: [],
    });

    expect(homeBw.trainingLocation).toBe('home');
    expect(homeBw.starterPresets.length).toBe(2);
    for (const preset of homeBw.starterPresets) {
      expect(preset.locationTarget).toBe('home_bodyweight');
      expect(
        preset.items.every((it) => it.equipmentType === 'bodyweight'),
      ).toBe(true);
    }
  });

  it('tailors home routines strictly to owned equipment (e.g. dumbbells)', () => {
    const homeDb = calculateCoachBlueprint({
      gender: 'female',
      age: 24,
      heightCm: 162,
      bodyweightKg: 52,
      trainingDaysPerWeek: 3,
      physiqueGoal: 'hourglass_glutes',
      trainingLocation: 'home',
      homeEquipment: ['dumbbell'],
    });

    expect(homeDb.starterPresets.length).toBe(2);
    for (const preset of homeDb.starterPresets) {
      expect(preset.locationTarget).toBe('home_equipped');
      expect(
        preset.items.every(
          (it) => it.equipmentType === 'dumbbell' || it.equipmentType === 'bodyweight',
        ),
      ).toBe(true);
    }
  });
});
