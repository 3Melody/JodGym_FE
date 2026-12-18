import { z } from 'zod';
import {
  isoDateTimeSchema,
  syncTimestampsSchema,
  uuidSchema,
} from './common.schema';

export const workoutStatusSchema = z.enum(['in_progress', 'completed']);
export type WorkoutStatus = z.infer<typeof workoutStatusSchema>;

export const setTypeSchema = z.enum(['warmup', 'working', 'dropset', 'failure']);
export type SetType = z.infer<typeof setTypeSchema>;

export const workoutSessionSchema = syncTimestampsSchema
  .extend({
    id: uuidSchema,
    userId: uuidSchema,
    name: z.string().trim().min(1, 'กรุณาระบุชื่อเซสชันการซ้อม').max(120),
    status: workoutStatusSchema.default('in_progress'),
    startedAt: isoDateTimeSchema,
    endedAt: isoDateTimeSchema.nullable().default(null),
    sessionBodyweightKg: z.number().gt(0).max(500).nullable().default(null),
    notes: z.string().max(1000).nullable().default(null),
  })
  .superRefine((val, ctx) => {
    if (val.endedAt !== null && new Date(val.endedAt) < new Date(val.startedAt)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endedAt'],
        message: 'endedAt must be greater than or equal to startedAt',
      });
    }
  });

export type WorkoutSession = z.infer<typeof workoutSessionSchema>;

export const workoutSetSchema = syncTimestampsSchema.extend({
  id: uuidSchema,
  userId: uuidSchema,
  sessionId: uuidSchema,
  exerciseId: uuidSchema,
  setOrder: z.number().int().min(1).max(200),
  setType: setTypeSchema.default('working'),
  weightKg: z.number().min(0).max(2000).default(0),
  reps: z.number().int().min(0).max(1000).default(0),
  rpe: z.number().min(1).max(10).nullable().default(null),
  isCompleted: z.boolean().default(false),
  computedE1rm: z.number().min(0).nullable().default(null),
  completedAt: isoDateTimeSchema.nullable().default(null),
});

export type WorkoutSet = z.infer<typeof workoutSetSchema>;
