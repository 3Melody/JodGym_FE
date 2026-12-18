import { describe, expect, it } from 'vitest';
import { aggregateDailyNutrition } from '../nutrition/macro-calculator';
import { createFoodLogFromItem, type FoodItem } from '../schemas/nutrition.schema';

const USER_ID = '11111111-1111-4111-8111-111111111111';

describe('Nutrition Macro Aggregation & Snapshot Immutability', () => {
  it('preserves historical FoodLog macro snapshots even after FoodItem is edited', () => {
    const chickenRice: FoodItem = {
      id: '22222222-2222-4222-8222-222222222222',
      userId: USER_ID,
      name: 'อกไก่ปั่น + ข้าวสวย',
      servingLabel: '1 เซต',
      kcal: 500,
      proteinG: 45,
      carbsG: 60,
      fatG: 8,
      isFavorite: true,
      createdAt: '2026-12-01T08:00:00.000Z',
      updatedAt: '2026-12-01T08:00:00.000Z',
      deletedAt: null,
    };

    const historicalLog = createFoodLogFromItem({
      id: '33333333-3333-4333-8333-333333333333',
      userId: USER_ID,
      item: chickenRice,
      loggedDate: '2026-12-18',
      mealType: 'lunch',
      servings: 1.5,
      nowIso: '2026-12-18T12:00:00.000Z',
    });

    // Mutate the library FoodItem recipe later
    chickenRice.kcal = 950;
    chickenRice.proteinG = 80;

    const summary = aggregateDailyNutrition({
      logs: [historicalLog],
      targets: {
        targetKcal: 2200,
        targetProteinG: 160,
        targetCarbsG: 220,
        targetFatG: 70,
      },
    });

    // Must reflect 1.5 * original 500 kcal = 750 kcal (NOT 1.5 * 950!)
    expect(summary.consumed.kcal).toBe(750);
    expect(summary.consumed.proteinG).toBe(67.5);
    expect(summary.consumed.carbsG).toBe(90);
    expect(summary.consumed.fatG).toBe(12);
    expect(summary.byMeal.lunch.kcal).toBe(750);
  });

  it('aggregates across meals, skips soft-deleted logs, and computes remaining/overage', () => {
    const summary = aggregateDailyNutrition({
      logs: [
        {
          mealType: 'breakfast',
          snapshotKcal: 400,
          snapshotProteinG: 35,
          snapshotCarbsG: 40,
          snapshotFatG: 10,
          servings: 1,
          deletedAt: null,
        },
        {
          mealType: 'dinner',
          snapshotKcal: 1000,
          snapshotProteinG: 70,
          snapshotCarbsG: 100,
          snapshotFatG: 35,
          servings: 2, // 2000 kcal, 140P, 200C, 70F
          deletedAt: null,
        },
        {
          mealType: 'snack',
          snapshotKcal: 600,
          snapshotProteinG: 20,
          snapshotCarbsG: 80,
          snapshotFatG: 25,
          servings: 1,
          deletedAt: '2026-12-18T15:00:00.000Z', // Soft-deleted!
        },
      ],
      targets: {
        targetKcal: 2200,
        targetProteinG: 180,
        targetCarbsG: 250,
        targetFatG: 70,
      },
    });

    expect(summary.activeLogCount).toBe(2);
    expect(summary.consumed.kcal).toBe(2400);
    expect(summary.progress.kcal.remaining).toBe(0);
    expect(summary.progress.kcal.overage).toBe(200);

    expect(summary.consumed.proteinG).toBe(175);
    expect(summary.progress.proteinG.remaining).toBe(5);
    expect(summary.progress.proteinG.overage).toBe(0);

    const splitSum =
      summary.macroCalorieSplitPct.proteinPct +
      summary.macroCalorieSplitPct.carbsPct +
      summary.macroCalorieSplitPct.fatPct;
    expect(splitSum).toBeCloseTo(100, 1);
  });
});
