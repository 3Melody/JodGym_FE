import { z } from 'zod';
import { syncTimestampsSchema, uuidSchema } from './common.schema';

export const goalTypeSchema = z.enum(['cut', 'maintain', 'bulk']);
export type GoalType = z.infer<typeof goalTypeSchema>;

export const unitSystemSchema = z.enum(['metric', 'imperial']);
export type UnitSystem = z.infer<typeof unitSystemSchema>;

export const profileSchema = syncTimestampsSchema.extend({
  id: uuidSchema,
  userId: uuidSchema,
  displayName: z.string().trim().min(1).max(100).nullable().default(null),
  goalType: goalTypeSchema.default('maintain'),
  targetKcal: z.number().int().min(500).max(15000).default(2200),
  targetProteinG: z.number().int().min(0).max(1000).default(160),
  targetCarbsG: z.number().int().min(0).max(2000).default(220),
  targetFatG: z.number().int().min(0).max(1000).default(70),
  bodyweightKg: z.number().gt(0).max(500).nullable().default(null),
  unitSystem: unitSystemSchema.default('metric'),
  defaultRestSeconds: z.number().int().min(10).max(900).default(90),
});

export type Profile = z.infer<typeof profileSchema>;

export const updateProfileGoalsInputSchema = profileSchema.pick({
  displayName: true,
  goalType: true,
  targetKcal: true,
  targetProteinG: true,
  targetCarbsG: true,
  targetFatG: true,
  bodyweightKg: true,
  unitSystem: true,
  defaultRestSeconds: true,
});

export type UpdateProfileGoalsInput = z.infer<typeof updateProfileGoalsInputSchema>;
