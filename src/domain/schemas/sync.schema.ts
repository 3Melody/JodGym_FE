import { z } from 'zod';
import { bodyCheckinSchema } from './body-checkin.schema';
import { exerciseSchema } from './exercise.schema';
import { foodItemSchema, foodLogSchema } from './nutrition.schema';
import { workoutPresetSchema } from './preset.schema';
import { profileSchema } from './profile.schema';
import { workoutSessionSchema, workoutSetSchema } from './workout.schema';

export const syncEntityTableSchema = z.enum([
  'profiles',
  'exercises',
  'workout_presets',
  'workout_sessions',
  'workout_sets',
  'food_items',
  'food_logs',
  'body_checkins',
]);
export type SyncEntityTable = z.infer<typeof syncEntityTableSchema>;

export const syncPushPayloadSchema = z.object({
  profiles: z.array(profileSchema).default([]),
  exercises: z.array(exerciseSchema).default([]),
  workout_presets: z.array(workoutPresetSchema).default([]),
  workout_sessions: z.array(workoutSessionSchema).default([]),
  workout_sets: z.array(workoutSetSchema).default([]),
  food_items: z.array(foodItemSchema).default([]),
  food_logs: z.array(foodLogSchema).default([]),
  body_checkins: z.array(bodyCheckinSchema).default([]),
});
export type SyncPushPayload = z.infer<typeof syncPushPayloadSchema>;

export const syncPullResponseSchema = z.object({
  ok: z.literal(true),
  changes: syncPushPayloadSchema,
  nextSeq: z.number().int().nonnegative(),
  hasMore: z.boolean(),
});
export type SyncPullResponse = z.infer<typeof syncPullResponseSchema>;
