import {
  calculateEpleyE1rm,
  type Exercise,
  type HistoricalSessionInput,
  type SetType,
  type WorkoutSession,
  type WorkoutSet,
  workoutSessionSchema,
  workoutSetSchema,
} from '@/domain';
import {
  ensureLocalBootstrap,
  GUEST_USER_ID,
  localDb,
  upsertOutboxInTx,
} from '../db/dexie-db';
import { syncEngine } from '../sync/sync-engine';
import { useSyncSessionStore } from '../sync/sync-store';

export interface SessionWithSets {
  session: WorkoutSession;
  sets: WorkoutSet[];
}

export const workoutRepository = {
  async getInProgressSession(): Promise<SessionWithSets | null> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const sessions = await localDb.workout_sessions
      .where('[userId+status]')
      .equals([userId, 'in_progress'])
      .filter((s) => s.deletedAt === null)
      .sortBy('startedAt');

    const latest = sessions[sessions.length - 1];
    if (!latest) return null;

    const sets = await this.getSetsForSession(latest.id);
    return { session: latest, sets };
  },

  async getSessionById(sessionId: string): Promise<SessionWithSets | null> {
    const session = await localDb.workout_sessions.get(sessionId);
    if (!session || session.deletedAt !== null) return null;
    const sets = await this.getSetsForSession(sessionId);
    return { session, sets };
  },

  async getSetsForSession(sessionId: string): Promise<WorkoutSet[]> {
    const rows = await localDb.workout_sets
      .where('sessionId')
      .equals(sessionId)
      .filter((s) => s.deletedAt === null)
      .toArray();
    return rows.sort((a, b) => a.setOrder - b.setOrder);
  },

  async listRecentSessions(limit = 30): Promise<SessionWithSets[]> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const sessions = await localDb.workout_sessions
      .where('userId')
      .equals(userId)
      .filter((s) => s.deletedAt === null)
      .toArray();

    sessions.sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
    const sliced = sessions.slice(0, limit);

    const results: SessionWithSets[] = [];
    for (const session of sliced) {
      const sets = await this.getSetsForSession(session.id);
      results.push({ session, sets });
    }
    return results;
  },

  async getCompletedHistoryForOverload(): Promise<HistoricalSessionInput[]> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const completedSessions = await localDb.workout_sessions
      .where('[userId+status]')
      .equals([userId, 'completed'])
      .filter((s) => s.deletedAt === null)
      .toArray();

    if (completedSessions.length === 0) return [];

    const sessionIds = new Set(completedSessions.map((s) => s.id));
    const allUserSets = await localDb.workout_sets
      .where('userId')
      .equals(userId)
      .filter((s) => s.deletedAt === null && sessionIds.has(s.sessionId))
      .toArray();

    const setsBySession = new Map<string, WorkoutSet[]>();
    for (const set of allUserSets) {
      const list = setsBySession.get(set.sessionId) ?? [];
      list.push(set);
      setsBySession.set(set.sessionId, list);
    }

    return completedSessions.map((session) => ({
      sessionId: session.id,
      status: session.status,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      sessionBodyweightKg: session.sessionBodyweightKg,
      deletedAt: session.deletedAt,
      sets: (setsBySession.get(session.id) ?? []).sort(
        (a, b) => a.setOrder - b.setOrder,
      ),
    }));
  },

  async startSession(params?: { name?: string; notes?: string }): Promise<WorkoutSession> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const profile = await ensureLocalBootstrap(userId);

    const existing = await this.getInProgressSession();
    if (existing) {
      return existing.session;
    }

    const nowIso = new Date().toISOString();
    const defaultTitle =
      params?.name?.trim() ||
      `ซ้อมเวท ${new Date().toLocaleDateString('th-TH', {
        day: 'numeric',
        month: 'short',
      })}`;

    const session = workoutSessionSchema.parse({
      id: crypto.randomUUID(),
      userId,
      name: defaultTitle,
      status: 'in_progress',
      startedAt: nowIso,
      endedAt: null,
      sessionBodyweightKg: profile.bodyweightKg,
      notes: params?.notes ?? null,
      createdAt: nowIso,
      updatedAt: nowIso,
      deletedAt: null,
    });

    const isCloud = userId !== GUEST_USER_ID;

    await localDb.transaction(
      'rw',
      [localDb.workout_sessions, localDb.sync_outbox],
      async () => {
        await localDb.workout_sessions.put({
          ...session,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('workout_sessions', session.id, session, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
    return session;
  },

  async updateSessionMeta(
    sessionId: string,
    patch: { name?: string; notes?: string | null },
  ): Promise<WorkoutSession> {
    const current = await localDb.workout_sessions.get(sessionId);
    if (!current) throw new Error('ไม่พบเซสชันการซ้อม');

    const nowIso = new Date().toISOString();
    const updated = workoutSessionSchema.parse({
      ...current,
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
      updatedAt: nowIso,
    });

    const isCloud = updated.userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.workout_sessions, localDb.sync_outbox],
      async () => {
        await localDb.workout_sessions.put({
          ...updated,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('workout_sessions', updated.id, updated, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
    return updated;
  },

  async addSetToSession(params: {
    sessionId: string;
    exercise: Exercise;
    setType?: SetType;
    prefillWeightKg?: number;
    prefillReps?: number;
  }): Promise<WorkoutSet> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const session = await localDb.workout_sessions.get(params.sessionId);
    if (!session) throw new Error('ไม่พบเซสชันการซ้อม');

    const existingSets = await this.getSetsForSession(params.sessionId);
    const maxOrder = existingSets.reduce((acc, s) => Math.max(acc, s.setOrder), 0);

    const sameExerciseSets = existingSets.filter(
      (s) => s.exerciseId === params.exercise.id,
    );
    const lastSameSet = sameExerciseSets[sameExerciseSets.length - 1];

    const weightKg = params.prefillWeightKg ?? lastSameSet?.weightKg ?? 0;
    const reps = params.prefillReps ?? lastSameSet?.reps ?? 8;
    const setType = params.setType ?? 'working';

    const computedE1rm =
      setType === 'warmup'
        ? null
        : calculateEpleyE1rm({
            weightKg,
            reps,
            equipmentType: params.exercise.equipmentType,
            userBodyweightKg: session.sessionBodyweightKg,
          });

    const nowIso = new Date().toISOString();
    const created = workoutSetSchema.parse({
      id: crypto.randomUUID(),
      userId,
      sessionId: params.sessionId,
      exerciseId: params.exercise.id,
      setOrder: maxOrder + 1,
      setType,
      weightKg,
      reps,
      rpe: null,
      isCompleted: false,
      computedE1rm,
      completedAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      deletedAt: null,
    });

    const isCloud = userId !== GUEST_USER_ID;

    await localDb.transaction(
      'rw',
      [localDb.workout_sets, localDb.sync_outbox],
      async () => {
        await localDb.workout_sets.put({
          ...created,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('workout_sets', created.id, created, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
    return created;
  },

  async updateSet(params: {
    setId: string;
    equipmentType?: Exercise['equipmentType'];
    sessionBodyweightKg?: number | null;
    patch: Partial<
      Pick<WorkoutSet, 'setType' | 'weightKg' | 'reps' | 'rpe' | 'isCompleted'>
    >;
  }): Promise<WorkoutSet> {
    const existing = await localDb.workout_sets.get(params.setId);
    if (!existing) throw new Error('ไม่พบข้อมูลเซต');

    const nowIso = new Date().toISOString();
    const nextWeightKg = params.patch.weightKg ?? existing.weightKg;
    const nextReps = params.patch.reps ?? existing.reps;
    const nextSetType = params.patch.setType ?? existing.setType;
    const nextCompleted = params.patch.isCompleted ?? existing.isCompleted;

    const computedE1rm =
      nextSetType === 'warmup'
        ? null
        : calculateEpleyE1rm({
            weightKg: nextWeightKg,
            reps: nextReps,
            equipmentType: params.equipmentType,
            userBodyweightKg: params.sessionBodyweightKg,
          });

    const updated = workoutSetSchema.parse({
      ...existing,
      ...params.patch,
      weightKg: nextWeightKg,
      reps: nextReps,
      setType: nextSetType,
      isCompleted: nextCompleted,
      computedE1rm,
      completedAt: nextCompleted ? (existing.completedAt ?? nowIso) : null,
      updatedAt: nowIso,
    });

    const isCloud = updated.userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.workout_sets, localDb.sync_outbox],
      async () => {
        await localDb.workout_sets.put({
          ...updated,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('workout_sets', updated.id, updated, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
    return updated;
  },

  async softDeleteSet(setId: string): Promise<void> {
    const existing = await localDb.workout_sets.get(setId);
    if (!existing) return;

    const nowIso = new Date().toISOString();
    const tombstone = workoutSetSchema.parse({
      ...existing,
      deletedAt: nowIso,
      updatedAt: nowIso,
    });

    const isCloud = tombstone.userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.workout_sets, localDb.sync_outbox],
      async () => {
        await localDb.workout_sets.put({
          ...tombstone,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('workout_sets', tombstone.id, tombstone, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
  },

  async completeSession(sessionId: string, notes?: string): Promise<WorkoutSession> {
    const current = await localDb.workout_sessions.get(sessionId);
    if (!current) throw new Error('ไม่พบเซสชันการซ้อม');

    const nowIso = new Date().toISOString();
    const completed = workoutSessionSchema.parse({
      ...current,
      status: 'completed',
      endedAt: nowIso,
      ...(notes !== undefined ? { notes } : {}),
      updatedAt: nowIso,
    });

    const isCloud = completed.userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.workout_sessions, localDb.sync_outbox],
      async () => {
        await localDb.workout_sessions.put({
          ...completed,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx(
            'workout_sessions',
            completed.id,
            completed,
            nowIso,
          );
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
    return completed;
  },

  async discardSession(sessionId: string): Promise<void> {
    const current = await localDb.workout_sessions.get(sessionId);
    if (!current) return;

    const nowIso = new Date().toISOString();
    const sets = await this.getSetsForSession(sessionId);
    const isCloud = current.userId !== GUEST_USER_ID;

    await localDb.transaction(
      'rw',
      [localDb.workout_sessions, localDb.workout_sets, localDb.sync_outbox],
      async () => {
        const sessionTombstone = workoutSessionSchema.parse({
          ...current,
          deletedAt: nowIso,
          updatedAt: nowIso,
        });
        await localDb.workout_sessions.put({
          ...sessionTombstone,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx(
            'workout_sessions',
            sessionTombstone.id,
            sessionTombstone,
            nowIso,
          );
        }

        for (const s of sets) {
          const setTombstone = workoutSetSchema.parse({
            ...s,
            deletedAt: nowIso,
            updatedAt: nowIso,
          });
          await localDb.workout_sets.put({
            ...setTombstone,
            _syncState: isCloud ? 'pending' : 'synced',
          });
          if (isCloud) {
            await upsertOutboxInTx(
              'workout_sets',
              setTombstone.id,
              setTombstone,
              nowIso,
            );
          }
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
  },
};
