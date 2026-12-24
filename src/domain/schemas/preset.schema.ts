import { z } from 'zod';
import { syncTimestampsSchema, uuidSchema } from './common.schema';
import { equipmentTypeSchema, muscleGroupSchema } from './exercise.schema';

export const presetFocusTagSchema = z.enum([
  'general',
  'v_taper',
  'lean_defined',
  'muscle_mass',
  'hourglass_glutes',
  'lean_toned',
  'athletic_fit',
]);
export type PresetFocusTag = z.infer<typeof presetFocusTagSchema>;

export const presetGenderTargetSchema = z.enum(['male', 'female', 'all']);
export type PresetGenderTarget = z.infer<typeof presetGenderTargetSchema>;

export const presetLocationTargetSchema = z.enum([
  'all',
  'gym',
  'home_bodyweight',
  'home_equipped',
]);
export type PresetLocationTarget = z.infer<typeof presetLocationTargetSchema>;

export const workoutPresetItemSchema = z.object({
  exerciseId: uuidSchema,
  exerciseName: z.string().trim().min(1).max(120),
  exerciseNameTh: z.string().max(150).nullable().default(null),
  muscleGroup: muscleGroupSchema,
  equipmentType: equipmentTypeSchema,
  targetSets: z.number().int().min(1).max(20).default(3),
  targetRepsLabel: z.string().trim().min(1).max(30).default('8-12'),
  defaultReps: z.number().int().min(1).max(200).default(10),
  restSeconds: z.number().int().min(15).max(600).default(90),
});
export type WorkoutPresetItem = z.infer<typeof workoutPresetItemSchema>;

export const workoutPresetSchema = syncTimestampsSchema.extend({
  id: uuidSchema,
  userId: uuidSchema,
  authorName: z.string().trim().min(1).max(100).default('นักเพาะกาย'),
  title: z.string().trim().min(1, 'กรุณาตั้งชื่อตารางซ้อม').max(120),
  description: z.string().max(500).nullable().default(null),
  focusTag: presetFocusTagSchema.default('general'),
  genderTarget: presetGenderTargetSchema.default('all'),
  locationTarget: presetLocationTargetSchema.default('all'),
  isPublic: z.boolean().default(false),
  isSystemCoach: z.boolean().optional().default(false),
  cloneCount: z.number().int().min(0).default(0),
  items: z.array(workoutPresetItemSchema).min(1, 'กรุณาเลือกอย่างน้อย 1 ท่า').max(30),
});
export type WorkoutPreset = z.infer<typeof workoutPresetSchema>;

export const saveWorkoutPresetInputSchema = z.object({
  id: uuidSchema.optional(),
  title: z.string().trim().min(1, 'กรุณาตั้งชื่อตารางซ้อม').max(120),
  description: z.string().trim().max(500).nullable().optional(),
  focusTag: presetFocusTagSchema.default('general'),
  genderTarget: presetGenderTargetSchema.default('all'),
  locationTarget: presetLocationTargetSchema.default('all'),
  isPublic: z.boolean().default(false),
  items: z.array(workoutPresetItemSchema).min(1, 'กรุณาเลือกอย่างน้อย 1 ท่า').max(30),
});
export type SaveWorkoutPresetInput = z.infer<typeof saveWorkoutPresetInputSchema>;
