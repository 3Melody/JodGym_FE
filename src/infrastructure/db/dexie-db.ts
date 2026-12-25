import Dexie, { type Table } from 'dexie';
import type {
  BodyCheckin,
  Exercise,
  FoodItem,
  FoodLog,
  LocalSyncState,
  Profile,
  SyncEntityTable,
  WorkoutPreset,
  WorkoutSession,
  WorkoutSet,
} from '@/domain';
import { LOCAL_SYSTEM_EXERCISES_SEED } from './seed-local';

export const GUEST_USER_ID = '00000000-0000-4000-8000-ffffffffffff';

export type SyncedRecord<T> = T & {
  _syncState?: LocalSyncState;
};

export interface SyncOutboxEntry {
  seq?: number;
  entityTable: SyncEntityTable;
  entityId: string;
  priority: number;
  payload: unknown;
  updatedAt: string;
  status: 'pending' | 'failed';
  attempts: number;
  lastError: string | null;
  nextRetryAt: number;
}

export interface SyncMetaRecord {
  key: string;
  value: string;
}

export const TABLE_SYNC_PRIORITY: Record<SyncEntityTable, number> = {
  profiles: 1,
  exercises: 2,
  food_items: 2,
  workout_presets: 2,
  workout_sessions: 3,
  workout_sets: 4,
  food_logs: 4,
  body_checkins: 3,
};

export class JodGymLocalDB extends Dexie {
  profiles!: Table<SyncedRecord<Profile>, string>;
  exercises!: Table<SyncedRecord<Exercise>, string>;
  workout_presets!: Table<SyncedRecord<WorkoutPreset>, string>;
  workout_sessions!: Table<SyncedRecord<WorkoutSession>, string>;
  workout_sets!: Table<SyncedRecord<WorkoutSet>, string>;
  food_items!: Table<SyncedRecord<FoodItem>, string>;
  food_logs!: Table<SyncedRecord<FoodLog>, string>;
  body_checkins!: Table<SyncedRecord<BodyCheckin>, string>;
  sync_outbox!: Table<SyncOutboxEntry, number>;
  sync_meta!: Table<SyncMetaRecord, string>;

  constructor() {
    super('JodGymLocalDB_v1');

    this.version(1).stores({
      profiles: 'id, &userId, updatedAt',
      exercises: 'id, userId, isSystem, muscleGroup, equipmentType, updatedAt, deletedAt',
      workout_sessions:
        'id, userId, status, startedAt, [userId+status], updatedAt, deletedAt',
      workout_sets:
        'id, userId, sessionId, exerciseId, [sessionId+setOrder], [userId+exerciseId], updatedAt, deletedAt',
      food_items: 'id, userId, isFavorite, name, updatedAt, deletedAt',
      food_logs:
        'id, userId, loggedDate, mealType, [userId+loggedDate], updatedAt, deletedAt',
      sync_outbox:
        '++seq, &[entityTable+entityId], priority, status, nextRetryAt',
      sync_meta: 'key',
    });

    this.version(2).stores({
      profiles: 'id, &userId, updatedAt',
      exercises: 'id, userId, isSystem, muscleGroup, equipmentType, updatedAt, deletedAt',
      workout_presets: 'id, userId, isPublic, focusTag, updatedAt, deletedAt',
      workout_sessions:
        'id, userId, status, startedAt, [userId+status], updatedAt, deletedAt',
      workout_sets:
        'id, userId, sessionId, exerciseId, [sessionId+setOrder], [userId+exerciseId], updatedAt, deletedAt',
      food_items: 'id, userId, isFavorite, name, updatedAt, deletedAt',
      food_logs:
        'id, userId, loggedDate, mealType, [userId+loggedDate], updatedAt, deletedAt',
      sync_outbox:
        '++seq, &[entityTable+entityId], priority, status, nextRetryAt',
      sync_meta: 'key',
    });

    this.version(3).stores({
      profiles: 'id, &userId, updatedAt',
      exercises: 'id, userId, isSystem, muscleGroup, equipmentType, updatedAt, deletedAt',
      workout_presets: 'id, userId, isPublic, focusTag, updatedAt, deletedAt',
      workout_sessions:
        'id, userId, status, startedAt, [userId+status], updatedAt, deletedAt',
      workout_sets:
        'id, userId, sessionId, exerciseId, [sessionId+setOrder], [userId+exerciseId], updatedAt, deletedAt',
      food_items: 'id, userId, isFavorite, name, updatedAt, deletedAt',
      food_logs:
        'id, userId, loggedDate, mealType, [userId+loggedDate], updatedAt, deletedAt',
      body_checkins: 'id, userId, checkedDate, [userId+checkedDate], updatedAt, deletedAt',
      sync_outbox:
        '++seq, &[entityTable+entityId], priority, status, nextRetryAt',
      sync_meta: 'key',
    });
  }
}

export const localDb = new JodGymLocalDB();

/**
 * Enqueues or coalesces a local mutation inside an active Dexie transaction.
 * Multiple rapid offline edits to the same [entityTable + entityId] compact into 1 entry.
 */
export async function upsertOutboxInTx(
  entityTable: SyncEntityTable,
  entityId: string,
  payload: unknown,
  updatedAt: string,
): Promise<void> {
  const existing = await localDb.sync_outbox
    .where('[entityTable+entityId]')
    .equals([entityTable, entityId])
    .first();

  const entry: SyncOutboxEntry = {
    ...(existing?.seq !== undefined ? { seq: existing.seq } : {}),
    entityTable,
    entityId,
    priority: TABLE_SYNC_PRIORITY[entityTable],
    payload,
    updatedAt,
    status: 'pending',
    attempts: 0,
    lastError: null,
    nextRetryAt: 0,
  };

  await localDb.sync_outbox.put(entry);
}

/**
 * Seeds the 34 canonical bilingual exercises and ensures a default Profile exists
 * immediately offline (even before the user registers or connects to the internet).
 */
export async function ensureLocalBootstrap(
  activeUserId: string = GUEST_USER_ID,
): Promise<Profile> {
  const sysCount = await localDb.exercises
    .filter((ex) => ex.isSystem === true)
    .count();

  if (sysCount < LOCAL_SYSTEM_EXERCISES_SEED.length) {
    await localDb.exercises.bulkPut(
      LOCAL_SYSTEM_EXERCISES_SEED.map((ex) => ({
        ...ex,
        _syncState: 'synced' as const,
      })),
    );
  }

  const existingProfile = await localDb.profiles
    .where('userId')
    .equals(activeUserId)
    .first();

  if (existingProfile) {
    return {
      ...existingProfile,
      gender: existingProfile.gender ?? null,
      age: existingProfile.age ?? null,
      heightCm: existingProfile.heightCm ?? null,
      trainingDaysPerWeek: existingProfile.trainingDaysPerWeek ?? null,
      physiqueGoal: existingProfile.physiqueGoal ?? null,
      trainingLocation: existingProfile.trainingLocation ?? 'gym',
      homeEquipment: existingProfile.homeEquipment ?? [],
      onboardingCompleted: existingProfile.onboardingCompleted ?? false,
      checkinFrequency: existingProfile.checkinFrequency ?? 'weekly',
      checkinWeekday: existingProfile.checkinWeekday ?? 0,
      checkinMonthDay: existingProfile.checkinMonthDay ?? 1,
    };
  }

  const nowIso = new Date().toISOString();
  const defaultProfile: SyncedRecord<Profile> = {
    id: crypto.randomUUID(),
    userId: activeUserId,
    displayName: 'นักเพาะกาย',
    goalType: 'maintain',
    targetKcal: 2200,
    targetProteinG: 160,
    targetCarbsG: 220,
    targetFatG: 70,
    bodyweightKg: null,
    unitSystem: 'metric',
    defaultRestSeconds: 90,
    gender: null,
    age: null,
    heightCm: null,
    trainingDaysPerWeek: null,
    physiqueGoal: null,
    trainingLocation: 'gym',
    homeEquipment: [],
    onboardingCompleted: false,
    checkinFrequency: 'weekly',
    checkinWeekday: 0,
    checkinMonthDay: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
    deletedAt: null,
    _syncState: activeUserId === GUEST_USER_ID ? 'synced' : 'pending',
  };

  await localDb.profiles.put(defaultProfile);
  return defaultProfile;
}

/**
 * Migrates any workouts, presets, custom exercises, or food logs recorded in Guest Offline Mode
 * into the newly authenticated cloud user account and queues them for cloud sync!
 */
export async function adoptGuestDataForUser(
  cloudUserId: string,
  serverProfile?: Profile | null,
): Promise<void> {
  if (cloudUserId === GUEST_USER_ID) return;

  await localDb.transaction(
    'rw',
    [
      localDb.profiles,
      localDb.exercises,
      localDb.workout_presets,
      localDb.workout_sessions,
      localDb.workout_sets,
      localDb.food_items,
      localDb.food_logs,
      localDb.body_checkins,
      localDb.sync_outbox,
    ],
    async () => {
      const guestProfile = await localDb.profiles
        .where('userId')
        .equals(GUEST_USER_ID)
        .first();

      if (serverProfile) {
        if (guestProfile?.onboardingCompleted && !serverProfile.onboardingCompleted) {
          const nowIso = new Date().toISOString();
          const mergedProfile: SyncedRecord<Profile> = {
            ...serverProfile,
            goalType: guestProfile.goalType,
            targetKcal: guestProfile.targetKcal,
            targetProteinG: guestProfile.targetProteinG,
            targetCarbsG: guestProfile.targetCarbsG,
            targetFatG: guestProfile.targetFatG,
            bodyweightKg: guestProfile.bodyweightKg,
            gender: guestProfile.gender ?? null,
            age: guestProfile.age ?? null,
            heightCm: guestProfile.heightCm ?? null,
            trainingDaysPerWeek: guestProfile.trainingDaysPerWeek ?? null,
            physiqueGoal: guestProfile.physiqueGoal ?? null,
            onboardingCompleted: true,
            updatedAt: nowIso,
            _syncState: 'pending',
          };
          await localDb.profiles.put(mergedProfile);
          await upsertOutboxInTx('profiles', mergedProfile.id, mergedProfile, nowIso);
        } else {
          await localDb.profiles.put({
            ...serverProfile,
            gender: serverProfile.gender ?? null,
            age: serverProfile.age ?? null,
            heightCm: serverProfile.heightCm ?? null,
            trainingDaysPerWeek: serverProfile.trainingDaysPerWeek ?? null,
            physiqueGoal: serverProfile.physiqueGoal ?? null,
            trainingLocation: serverProfile.trainingLocation ?? 'gym',
            homeEquipment: serverProfile.homeEquipment ?? [],
            onboardingCompleted: serverProfile.onboardingCompleted ?? false,
            checkinFrequency: serverProfile.checkinFrequency ?? 'weekly',
            checkinWeekday: serverProfile.checkinWeekday ?? 0,
            checkinMonthDay: serverProfile.checkinMonthDay ?? 1,
            _syncState: 'synced',
          });
        }
      }
      await localDb.profiles.where('userId').equals(GUEST_USER_ID).delete();

      const customExercises = await localDb.exercises
        .where('userId')
        .equals(GUEST_USER_ID)
        .toArray();
      for (const ex of customExercises) {
        const migrated = { ...ex, userId: cloudUserId, _syncState: 'pending' as const };
        await localDb.exercises.put(migrated);
        await upsertOutboxInTx('exercises', migrated.id, migrated, migrated.updatedAt);
      }

      const guestPresets = await localDb.workout_presets
        .where('userId')
        .equals(GUEST_USER_ID)
        .toArray();
      for (const preset of guestPresets) {
        const migrated = {
          ...preset,
          userId: cloudUserId,
          _syncState: 'pending' as const,
        };
        await localDb.workout_presets.put(migrated);
        await upsertOutboxInTx(
          'workout_presets',
          migrated.id,
          migrated,
          migrated.updatedAt,
        );
      }

      const guestFoodItems = await localDb.food_items
        .where('userId')
        .equals(GUEST_USER_ID)
        .toArray();
      for (const item of guestFoodItems) {
        const migrated = { ...item, userId: cloudUserId, _syncState: 'pending' as const };
        await localDb.food_items.put(migrated);
        await upsertOutboxInTx('food_items', migrated.id, migrated, migrated.updatedAt);
      }

      const guestSessions = await localDb.workout_sessions
        .where('userId')
        .equals(GUEST_USER_ID)
        .toArray();
      for (const sess of guestSessions) {
        const migrated = { ...sess, userId: cloudUserId, _syncState: 'pending' as const };
        await localDb.workout_sessions.put(migrated);
        await upsertOutboxInTx(
          'workout_sessions',
          migrated.id,
          migrated,
          migrated.updatedAt,
        );
      }

      const guestSets = await localDb.workout_sets
        .where('userId')
        .equals(GUEST_USER_ID)
        .toArray();
      for (const set of guestSets) {
        const migrated = { ...set, userId: cloudUserId, _syncState: 'pending' as const };
        await localDb.workout_sets.put(migrated);
        await upsertOutboxInTx(
          'workout_sets',
          migrated.id,
          migrated,
          migrated.updatedAt,
        );
      }

      const guestLogs = await localDb.food_logs
        .where('userId')
        .equals(GUEST_USER_ID)
        .toArray();
      for (const log of guestLogs) {
        const migrated = { ...log, userId: cloudUserId, _syncState: 'pending' as const };
        await localDb.food_logs.put(migrated);
        await upsertOutboxInTx('food_logs', migrated.id, migrated, migrated.updatedAt);
      }

      const guestCheckins = await localDb.body_checkins
        .where('userId')
        .equals(GUEST_USER_ID)
        .toArray();
      for (const item of guestCheckins) {
        const migrated = {
          ...item,
          userId: cloudUserId,
          _syncState: 'pending' as const,
        };
        await localDb.body_checkins.put(migrated);
        await upsertOutboxInTx(
          'body_checkins',
          migrated.id,
          migrated,
          migrated.updatedAt,
        );
      }
    },
  );
}
