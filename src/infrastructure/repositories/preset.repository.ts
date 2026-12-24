import {
  exerciseSchema,
  OFFICIAL_COACH_PRESETS_LOCAL,
  type SaveWorkoutPresetInput,
  saveWorkoutPresetInputSchema,
  type StarterPresetTemplate,
  type WorkoutPreset,
  type WorkoutPresetItem,
  workoutPresetSchema,
} from '@/domain';
import { apiRequest } from '../api/http-client';
import {
  ensureLocalBootstrap,
  GUEST_USER_ID,
  localDb,
  upsertOutboxInTx,
} from '../db/dexie-db';
import { syncEngine } from '../sync/sync-engine';
import { useSyncSessionStore } from '../sync/sync-store';

export interface CommunityPresetFilters {
  focus?: string;
  gender?: 'male' | 'female' | 'all';
  location?: 'all' | 'gym' | 'home_bodyweight' | 'home_equipped';
  q?: string;
}

/**
 * Ensures any custom exercise embedded in a shared Community Preset exists locally
 * so starting or saving a friend's routine never produces missing exercise references.
 */
export async function ensurePresetExercisesExistLocally(
  items: readonly WorkoutPresetItem[],
): Promise<void> {
  const userId = useSyncSessionStore.getState().activeUserId;
  const isCloud = userId !== GUEST_USER_ID;
  const nowIso = new Date().toISOString();

  for (const item of items) {
    const existing = await localDb.exercises.get(item.exerciseId);
    if (existing && existing.deletedAt === null) continue;

    const created = exerciseSchema.parse({
      id: item.exerciseId,
      userId,
      isSystem: false,
      name: item.exerciseName,
      nameTh: item.exerciseNameTh ?? null,
      muscleGroup: item.muscleGroup,
      equipmentType: item.equipmentType,
      notes: null,
      createdAt: nowIso,
      updatedAt: nowIso,
      deletedAt: null,
    });

    await localDb.transaction(
      'rw',
      [localDb.exercises, localDb.sync_outbox],
      async () => {
        await localDb.exercises.put({
          ...created,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('exercises', created.id, created, nowIso);
        }
      },
    );
  }
}

export const presetRepository = {
  async listMyPresets(): Promise<WorkoutPreset[]> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const rows = await localDb.workout_presets
      .where('userId')
      .equals(userId)
      .filter((p) => p.deletedAt === null)
      .toArray();

    return rows.sort(
      (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
    );
  },

  async savePreset(input: SaveWorkoutPresetInput): Promise<WorkoutPreset> {
    const parsed = saveWorkoutPresetInputSchema.parse(input);
    const userId = useSyncSessionStore.getState().activeUserId;
    const profile = await ensureLocalBootstrap(userId);
    const nowIso = new Date().toISOString();

    const existing = parsed.id
      ? await localDb.workout_presets.get(parsed.id)
      : undefined;

    const cleanAuthor =
      (profile.displayName ?? '').replace(/\s*\(.*\)\s*$/, '').trim() ||
      'นักเพาะกาย';

    const preset = workoutPresetSchema.parse({
      id: existing?.id ?? parsed.id ?? crypto.randomUUID(),
      userId,
      authorName: cleanAuthor,
      title: parsed.title,
      description: parsed.description ?? null,
      focusTag: parsed.focusTag,
      genderTarget: parsed.genderTarget,
      locationTarget: parsed.locationTarget,
      isPublic: parsed.isPublic,
      isSystemCoach: false,
      cloneCount: existing?.cloneCount ?? 0,
      items: parsed.items,
      createdAt: existing?.createdAt ?? nowIso,
      updatedAt: nowIso,
      deletedAt: null,
    });

    const isCloud = userId !== GUEST_USER_ID;

    await localDb.transaction(
      'rw',
      [localDb.workout_presets, localDb.sync_outbox],
      async () => {
        await localDb.workout_presets.put({
          ...preset,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('workout_presets', preset.id, preset, nowIso);
        }
      },
    );

    if (isCloud) {
      // Trigger immediate sync if sharing publicly so it appears in Community Explorer right away
      if (preset.isPublic) {
        void syncEngine.syncNow();
      } else {
        syncEngine.scheduleDebouncedSync();
      }
    }

    return preset;
  },

  async saveStarterPresetsFromCoach(
    templates: readonly StarterPresetTemplate[],
  ): Promise<void> {
    const existing = await this.listMyPresets();
    const existingTitles = new Set(existing.map((p) => p.title.trim()));

    for (const tpl of templates) {
      if (existingTitles.has(tpl.title.trim())) continue;
      await this.savePreset({
        title: tpl.title,
        description: tpl.description,
        focusTag: tpl.focusTag,
        genderTarget: tpl.genderTarget,
        locationTarget: tpl.locationTarget,
        isPublic: false,
        items: tpl.items,
      });
    }
  },

  async deletePreset(presetId: string): Promise<void> {
    const existing = await localDb.workout_presets.get(presetId);
    if (!existing) return;

    const nowIso = new Date().toISOString();
    const tombstone = workoutPresetSchema.parse({
      ...existing,
      deletedAt: nowIso,
      updatedAt: nowIso,
    });

    const isCloud = tombstone.userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.workout_presets, localDb.sync_outbox],
      async () => {
        await localDb.workout_presets.put({
          ...tombstone,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('workout_presets', tombstone.id, tombstone, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
  },

  async listCommunityPresets(
    filter?: CommunityPresetFilters,
  ): Promise<WorkoutPreset[]> {
    const { isOnline } = useSyncSessionStore.getState();

    let sourceList: WorkoutPreset[] = [];
    if (isOnline) {
      try {
        const params = new URLSearchParams();
        if (filter?.focus && filter.focus !== 'all') params.set('focus', filter.focus);
        if (filter?.gender && filter.gender !== 'all') {
          params.set('gender', filter.gender);
        }
        if (filter?.location && filter.location !== 'all') {
          params.set('location', filter.location);
        }
        if (filter?.q?.trim()) params.set('q', filter.q.trim());

        const qs = params.toString();
        const res = await apiRequest<{ ok: true; data: WorkoutPreset[] }>(
          `/api/v1/presets/public${qs ? `?${qs}` : ''}`,
          { skipAuth: true },
        );
        sourceList = res.data;
      } catch {
        // Fallback offline below
      }
    }

    if (sourceList.length === 0) {
      const localPublic = await localDb.workout_presets
        .filter((p) => p.isPublic === true && p.deletedAt === null)
        .toArray();
      const seen = new Set<string>();
      for (const item of [...OFFICIAL_COACH_PRESETS_LOCAL, ...localPublic]) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          sourceList.push(item);
        }
      }
    }

    // Ensure local unsynced public presets created by current user also appear immediately
    const myLocalPublic = await localDb.workout_presets
      .filter((p) => p.isPublic === true && p.deletedAt === null)
      .toArray();
    const existingIds = new Set(sourceList.map((p) => p.id));
    for (const mine of myLocalPublic) {
      if (!existingIds.has(mine.id)) {
        sourceList.unshift(mine);
      }
    }

    const focus = filter?.focus?.trim();
    const gender = filter?.gender;
    const location = filter?.location;
    const q = filter?.q?.trim().toLowerCase();

    return sourceList.filter((item) => {
      if (focus && focus !== 'all' && item.focusTag !== focus) return false;
      if (
        gender &&
        gender !== 'all' &&
        item.genderTarget !== 'all' &&
        item.genderTarget !== gender
      ) {
        return false;
      }
      if (
        location &&
        location !== 'all' &&
        item.locationTarget !== 'all' &&
        item.locationTarget !== location
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.description ?? ''} ${item.authorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  },

  async clonePresetToMyLibrary(preset: WorkoutPreset): Promise<WorkoutPreset> {
    await ensurePresetExercisesExistLocally(preset.items);

    const saved = await this.savePreset({
      title: preset.title,
      description: preset.description,
      focusTag: preset.focusTag,
      genderTarget: preset.genderTarget,
      locationTarget: preset.locationTarget,
      isPublic: false,
      items: preset.items,
    });

    if (useSyncSessionStore.getState().isOnline) {
      void apiRequest(`/api/v1/presets/${preset.id}/clone`, {
        method: 'POST',
        skipAuth: true,
      }).catch(() => {});
    }

    return saved;
  },
};
