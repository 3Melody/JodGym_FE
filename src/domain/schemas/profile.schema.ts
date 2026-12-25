import { z } from 'zod';
import { syncTimestampsSchema, uuidSchema } from './common.schema';

export const goalTypeSchema = z.enum(['cut', 'maintain', 'bulk']);
export type GoalType = z.infer<typeof goalTypeSchema>;

export const unitSystemSchema = z.enum(['metric', 'imperial']);
export type UnitSystem = z.infer<typeof unitSystemSchema>;

export const genderSchema = z.enum(['male', 'female']);
export type Gender = z.infer<typeof genderSchema>;

export const physiqueGoalSchema = z.enum([
  'v_taper',
  'lean_defined',
  'muscle_mass',
  'hourglass_glutes',
  'lean_toned',
  'athletic_fit',
]);
export type PhysiqueGoal = z.infer<typeof physiqueGoalSchema>;

export const trainingLocationSchema = z.enum(['gym', 'home']);
export type TrainingLocation = z.infer<typeof trainingLocationSchema>;

export const homeEquipmentItemSchema = z.enum([
  'dumbbell',
  'barbell',
  'pullup_bar',
  'band',
  'bench',
]);
export type HomeEquipmentItem = z.infer<typeof homeEquipmentItemSchema>;

export const checkinFrequencySchema = z.enum(['weekly', 'monthly', 'off']);
export type CheckinFrequency = z.infer<typeof checkinFrequencySchema>;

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
  gender: genderSchema.nullable().default(null),
  age: z.number().int().min(12).max(100).nullable().default(null),
  heightCm: z.number().min(100).max(250).nullable().default(null),
  trainingDaysPerWeek: z.number().int().min(1).max(7).nullable().default(null),
  physiqueGoal: physiqueGoalSchema.nullable().default(null),
  trainingLocation: trainingLocationSchema.default('gym'),
  homeEquipment: z.array(homeEquipmentItemSchema).max(10).default([]),
  onboardingCompleted: z.boolean().default(false),
  checkinFrequency: checkinFrequencySchema.default('weekly'),
  checkinWeekday: z.number().int().min(0).max(6).default(0),
  checkinMonthDay: z.number().int().min(1).max(28).default(1),
});

export type Profile = z.infer<typeof profileSchema>;

export const updateProfileGoalsInputSchema = z.object({
  displayName: z.string().trim().min(1).max(100).nullable(),
  goalType: goalTypeSchema,
  targetKcal: z.number().int().min(500).max(15000),
  targetProteinG: z.number().int().min(0).max(1000),
  targetCarbsG: z.number().int().min(0).max(2000),
  targetFatG: z.number().int().min(0).max(1000),
  bodyweightKg: z.number().gt(0).max(500).nullable(),
  unitSystem: unitSystemSchema,
  defaultRestSeconds: z.number().int().min(10).max(900),
  gender: genderSchema.nullable().optional(),
  age: z.number().int().min(12).max(100).nullable().optional(),
  heightCm: z.number().min(100).max(250).nullable().optional(),
  trainingDaysPerWeek: z.number().int().min(1).max(7).nullable().optional(),
  physiqueGoal: physiqueGoalSchema.nullable().optional(),
  trainingLocation: trainingLocationSchema.optional(),
  homeEquipment: z.array(homeEquipmentItemSchema).max(10).optional(),
  onboardingCompleted: z.boolean().optional(),
  checkinFrequency: checkinFrequencySchema.optional(),
  checkinWeekday: z.number().int().min(0).max(6).optional(),
  checkinMonthDay: z.number().int().min(1).max(28).optional(),
});

export type UpdateProfileGoalsInput = z.infer<typeof updateProfileGoalsInputSchema>;
