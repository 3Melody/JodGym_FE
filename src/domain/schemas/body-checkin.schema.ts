import { z } from 'zod';
import {
  isoDateSchema,
  syncTimestampsSchema,
  uuidSchema,
} from './common.schema';

export const bodyCheckinSchema = syncTimestampsSchema.extend({
  id: uuidSchema,
  userId: uuidSchema,
  checkedDate: isoDateSchema,
  weightKg: z.number().gt(0, 'กรุณากรอกน้ำหนักตัว').max(500),
  bodyFatPercent: z.number().min(1).max(75).nullable().default(null),
  muscleMassKg: z.number().gt(0).max(250).nullable().default(null),
  waistCm: z.number().gt(0).max(300).nullable().default(null),
  notes: z.string().max(500).nullable().default(null),
});

export type BodyCheckin = z.infer<typeof bodyCheckinSchema>;

export const saveBodyCheckinInputSchema = z.object({
  checkedDate: isoDateSchema.optional(),
  weightKg: z.number().gt(0, 'กรุณากรอกน้ำหนักตัว').max(500),
  bodyFatPercent: z.number().min(1).max(75).nullable().optional(),
  muscleMassKg: z.number().gt(0).max(250).nullable().optional(),
  waistCm: z.number().gt(0).max(300).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
});

export type SaveBodyCheckinInput = z.infer<typeof saveBodyCheckinInputSchema>;
