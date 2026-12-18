import { z } from 'zod';
import {
  isoDateSchema,
  isoDateTimeSchema,
  syncTimestampsSchema,
  uuidSchema,
} from './common.schema';

export const mealTypeSchema = z.enum(['breakfast', 'lunch', 'dinner', 'snack']);
export type MealType = z.infer<typeof mealTypeSchema>;

export const foodItemSchema = syncTimestampsSchema.extend({
  id: uuidSchema,
  userId: uuidSchema,
  name: z.string().trim().min(1, 'กรุณาระบุชื่ออาหาร').max(150),
  servingLabel: z.string().trim().min(1).max(60).default('1 หน่วย'),
  kcal: z.number().min(0).max(15000),
  proteinG: z.number().min(0).max(1000).default(0),
  carbsG: z.number().min(0).max(1500).default(0),
  fatG: z.number().min(0).max(1000).default(0),
  isFavorite: z.boolean().default(false),
});

export type FoodItem = z.infer<typeof foodItemSchema>;

export const foodLogSchema = syncTimestampsSchema.extend({
  id: uuidSchema,
  userId: uuidSchema,
  foodItemId: uuidSchema.nullable().default(null),
  loggedDate: isoDateSchema,
  mealType: mealTypeSchema,
  snapshotFoodName: z.string().trim().min(1).max(150),
  snapshotServingLabel: z.string().trim().min(1).max(60).default('1 หน่วย'),
  snapshotKcal: z.number().min(0).max(15000),
  snapshotProteinG: z.number().min(0).max(1000).default(0),
  snapshotCarbsG: z.number().min(0).max(1500).default(0),
  snapshotFatG: z.number().min(0).max(1000).default(0),
  servings: z.number().gt(0).max(100).default(1),
  loggedAt: isoDateTimeSchema,
});

export type FoodLog = z.infer<typeof foodLogSchema>;

/**
 * Creates an immutable FoodLog snapshot from a reusable FoodItem so future edits
 * to the FoodItem never corrupt historical daily macro logs.
 */
export function createFoodLogFromItem(params: {
  id: string;
  userId: string;
  item: Pick<
    FoodItem,
    'id' | 'name' | 'servingLabel' | 'kcal' | 'proteinG' | 'carbsG' | 'fatG'
  >;
  loggedDate: string;
  mealType: MealType;
  servings?: number;
  nowIso?: string;
}): FoodLog {
  const timestamp = params.nowIso ?? new Date().toISOString();
  return foodLogSchema.parse({
    id: params.id,
    userId: params.userId,
    foodItemId: params.item.id,
    loggedDate: params.loggedDate,
    mealType: params.mealType,
    snapshotFoodName: params.item.name,
    snapshotServingLabel: params.item.servingLabel,
    snapshotKcal: params.item.kcal,
    snapshotProteinG: params.item.proteinG,
    snapshotCarbsG: params.item.carbsG,
    snapshotFatG: params.item.fatG,
    servings: params.servings ?? 1,
    loggedAt: timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
    deletedAt: null,
  });
}
