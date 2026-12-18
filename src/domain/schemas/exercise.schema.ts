import { z } from 'zod';
import { syncTimestampsSchema, uuidSchema } from './common.schema';

export const muscleGroupSchema = z.enum([
  'chest',
  'back',
  'shoulders',
  'quads',
  'hamstrings',
  'glutes',
  'calves',
  'biceps',
  'triceps',
  'core',
  'full_body',
]);
export type MuscleGroup = z.infer<typeof muscleGroupSchema>;

export const equipmentTypeSchema = z.enum([
  'barbell',
  'dumbbell',
  'machine',
  'bodyweight',
  'cable',
  'other',
]);
export type EquipmentType = z.infer<typeof equipmentTypeSchema>;

export const exerciseSchema = syncTimestampsSchema
  .extend({
    id: uuidSchema,
    userId: uuidSchema.nullable(),
    isSystem: z.boolean().default(false),
    name: z.string().trim().min(1, 'กรุณาระบุชื่อท่าออกกำลังกาย').max(120),
    nameTh: z.string().trim().min(1).max(120).nullable().default(null),
    muscleGroup: muscleGroupSchema,
    equipmentType: equipmentTypeSchema,
    notes: z.string().max(500).nullable().default(null),
  })
  .superRefine((val, ctx) => {
    if (val.isSystem && val.userId !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['userId'],
        message: 'System exercises must have userId = null',
      });
    }
    if (!val.isSystem && val.userId === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['userId'],
        message: 'Custom exercises must belong to a valid userId',
      });
    }
  });

export type Exercise = z.infer<typeof exerciseSchema>;

export const createCustomExerciseInputSchema = z.object({
  name: z.string().trim().min(1, 'กรุณาระบุชื่อท่าออกกำลังกาย').max(120),
  nameTh: z.string().trim().min(1).max(120).nullable().optional(),
  muscleGroup: muscleGroupSchema,
  equipmentType: equipmentTypeSchema,
  notes: z.string().max(500).nullable().optional(),
});

export type CreateCustomExerciseInput = z.infer<typeof createCustomExerciseInputSchema>;
