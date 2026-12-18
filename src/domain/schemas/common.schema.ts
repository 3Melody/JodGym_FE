import { z } from 'zod';

export const uuidSchema = z.string().uuid();

export const isoDateTimeSchema = z.string().datetime({ offset: true });

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected calendar date in YYYY-MM-DD format');

export const localSyncStateSchema = z.enum(['synced', 'pending', 'failed']);
export type LocalSyncState = z.infer<typeof localSyncStateSchema>;

export const syncTimestampsSchema = z.object({
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
  serverUpdatedAt: isoDateTimeSchema.optional(),
  syncSeq: z.number().int().nonnegative().optional(),
  deletedAt: isoDateTimeSchema.nullable().default(null),
});

export function roundTo2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
