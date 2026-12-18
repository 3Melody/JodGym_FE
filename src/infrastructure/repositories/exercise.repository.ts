import {
  type CreateCustomExerciseInput,
  createCustomExerciseInputSchema,
  type EquipmentType,
  type Exercise,
  exerciseSchema,
  type MuscleGroup,
} from '@/domain';
import {
  ensureLocalBootstrap,
  GUEST_USER_ID,
  localDb,
  upsertOutboxInTx,
} from '../db/dexie-db';
import { syncEngine } from '../sync/sync-engine';
import { useSyncSessionStore } from '../sync/sync-store';

export const exerciseRepository = {
  async listActiveExercises(filters?: {
    search?: string;
    muscleGroup?: MuscleGroup | 'all';
    equipmentType?: EquipmentType | 'all';
  }): Promise<Exercise[]> {
    const userId = useSyncSessionStore.getState().activeUserId;
    await ensureLocalBootstrap(userId);

    const all = await localDb.exercises
      .filter(
        (ex) =>
          ex.deletedAt === null && (ex.isSystem === true || ex.userId === userId),
      )
      .toArray();

    const q = filters?.search?.trim().toLowerCase() ?? '';

    return all
      .filter((ex) => {
        if (
          filters?.muscleGroup &&
          filters.muscleGroup !== 'all' &&
          ex.muscleGroup !== filters.muscleGroup
        ) {
          return false;
        }
        if (
          filters?.equipmentType &&
          filters.equipmentType !== 'all' &&
          ex.equipmentType !== filters.equipmentType
        ) {
          return false;
        }
        if (!q) return true;
        return (
          ex.name.toLowerCase().includes(q) ||
          (ex.nameTh?.toLowerCase().includes(q) ?? false) ||
          ex.muscleGroup.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.isSystem !== b.isSystem) {
          return a.isSystem ? 1 : -1; // Custom exercises appear first for fast access
        }
        return a.name.localeCompare(b.name);
      });
  },

  async getExerciseMap(): Promise<Map<string, Exercise>> {
    const userId = useSyncSessionStore.getState().activeUserId;
    await ensureLocalBootstrap(userId);
    const rows = await localDb.exercises.toArray();
    return new Map(rows.map((r) => [r.id, r]));
  },

  async createCustomExercise(input: CreateCustomExerciseInput): Promise<Exercise> {
    const valid = createCustomExerciseInputSchema.parse(input);
    const userId = useSyncSessionStore.getState().activeUserId;
    const nowIso = new Date().toISOString();

    const created = exerciseSchema.parse({
      id: crypto.randomUUID(),
      userId,
      isSystem: false,
      name: valid.name,
      nameTh: valid.nameTh ?? null,
      muscleGroup: valid.muscleGroup,
      equipmentType: valid.equipmentType,
      notes: valid.notes ?? null,
      createdAt: nowIso,
      updatedAt: nowIso,
      deletedAt: null,
    });

    const isCloudUser = userId !== GUEST_USER_ID;

    await localDb.transaction(
      'rw',
      [localDb.exercises, localDb.sync_outbox],
      async () => {
        await localDb.exercises.put({
          ...created,
          _syncState: isCloudUser ? 'pending' : 'synced',
        });
        if (isCloudUser) {
          await upsertOutboxInTx('exercises', created.id, created, nowIso);
        }
      },
    );

    if (isCloudUser) {
      syncEngine.scheduleDebouncedSync();
    }

    return created;
  },
};
