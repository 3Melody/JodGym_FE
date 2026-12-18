import {
  createFoodLogFromItem,
  type FoodItem,
  type FoodLog,
  foodItemSchema,
  foodLogSchema,
  type MealType,
} from '@/domain';
import { GUEST_USER_ID, localDb, upsertOutboxInTx } from '../db/dexie-db';
import { syncEngine } from '../sync/sync-engine';
import { useSyncSessionStore } from '../sync/sync-store';

export const nutritionRepository = {
  async listFoodItems(search?: string): Promise<FoodItem[]> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const items = await localDb.food_items
      .where('userId')
      .equals(userId)
      .filter((item) => item.deletedAt === null)
      .toArray();

    const q = search?.trim().toLowerCase() ?? '';
    return items
      .filter((item) => !q || item.name.toLowerCase().includes(q))
      .sort((a, b) => {
        if (a.isFavorite !== b.isFavorite) {
          return a.isFavorite ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
  },

  async createFoodItem(input: {
    name: string;
    servingLabel: string;
    kcal: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    isFavorite?: boolean;
  }): Promise<FoodItem> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const nowIso = new Date().toISOString();

    const created = foodItemSchema.parse({
      id: crypto.randomUUID(),
      userId,
      name: input.name,
      servingLabel: input.servingLabel || '1 หน่วย',
      kcal: input.kcal,
      proteinG: input.proteinG,
      carbsG: input.carbsG,
      fatG: input.fatG,
      isFavorite: input.isFavorite ?? true,
      createdAt: nowIso,
      updatedAt: nowIso,
      deletedAt: null,
    });

    const isCloud = userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.food_items, localDb.sync_outbox],
      async () => {
        await localDb.food_items.put({
          ...created,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('food_items', created.id, created, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
    return created;
  },

  async toggleFavoriteFoodItem(itemId: string): Promise<void> {
    const existing = await localDb.food_items.get(itemId);
    if (!existing) return;

    const nowIso = new Date().toISOString();
    const updated = foodItemSchema.parse({
      ...existing,
      isFavorite: !existing.isFavorite,
      updatedAt: nowIso,
    });

    const isCloud = updated.userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.food_items, localDb.sync_outbox],
      async () => {
        await localDb.food_items.put({
          ...updated,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('food_items', updated.id, updated, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
  },

  async softDeleteFoodItem(itemId: string): Promise<void> {
    const existing = await localDb.food_items.get(itemId);
    if (!existing) return;

    const nowIso = new Date().toISOString();
    const tombstone = foodItemSchema.parse({
      ...existing,
      deletedAt: nowIso,
      updatedAt: nowIso,
    });

    const isCloud = tombstone.userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.food_items, localDb.sync_outbox],
      async () => {
        await localDb.food_items.put({
          ...tombstone,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('food_items', tombstone.id, tombstone, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
  },

  async listLogsByDate(loggedDate: string): Promise<FoodLog[]> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const rows = await localDb.food_logs
      .where('[userId+loggedDate]')
      .equals([userId, loggedDate])
      .filter((log) => log.deletedAt === null)
      .toArray();

    return rows.sort((a, b) => Date.parse(a.loggedAt) - Date.parse(b.loggedAt));
  },

  async listLogsInDateRange(startDate: string, endDate: string): Promise<FoodLog[]> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const rows = await localDb.food_logs
      .where('userId')
      .equals(userId)
      .filter(
        (log) =>
          log.deletedAt === null &&
          log.loggedDate >= startDate &&
          log.loggedDate <= endDate,
      )
      .toArray();

    return rows;
  },

  async logFromFoodItem(params: {
    item: FoodItem;
    loggedDate: string;
    mealType: MealType;
    servings: number;
  }): Promise<FoodLog> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const nowIso = new Date().toISOString();

    const log = createFoodLogFromItem({
      id: crypto.randomUUID(),
      userId,
      item: params.item,
      loggedDate: params.loggedDate,
      mealType: params.mealType,
      servings: params.servings,
      nowIso,
    });

    const isCloud = userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.food_logs, localDb.sync_outbox],
      async () => {
        await localDb.food_logs.put({
          ...log,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('food_logs', log.id, log, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
    return log;
  },

  async quickAddAdHocLog(params: {
    loggedDate: string;
    mealType: MealType;
    foodName: string;
    servingLabel?: string;
    kcal: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    servings?: number;
    saveToLibrary?: boolean;
  }): Promise<FoodLog> {
    const userId = useSyncSessionStore.getState().activeUserId;
    const nowIso = new Date().toISOString();

    let linkedItemId: string | null = null;
    if (params.saveToLibrary) {
      const savedItem = await this.createFoodItem({
        name: params.foodName,
        servingLabel: params.servingLabel ?? '1 หน่วย',
        kcal: params.kcal,
        proteinG: params.proteinG,
        carbsG: params.carbsG,
        fatG: params.fatG,
        isFavorite: true,
      });
      linkedItemId = savedItem.id;
    }

    const log = foodLogSchema.parse({
      id: crypto.randomUUID(),
      userId,
      foodItemId: linkedItemId,
      loggedDate: params.loggedDate,
      mealType: params.mealType,
      snapshotFoodName: params.foodName,
      snapshotServingLabel: params.servingLabel ?? '1 หน่วย',
      snapshotKcal: params.kcal,
      snapshotProteinG: params.proteinG,
      snapshotCarbsG: params.carbsG,
      snapshotFatG: params.fatG,
      servings: params.servings ?? 1,
      loggedAt: nowIso,
      createdAt: nowIso,
      updatedAt: nowIso,
      deletedAt: null,
    });

    const isCloud = userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.food_logs, localDb.sync_outbox],
      async () => {
        await localDb.food_logs.put({
          ...log,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('food_logs', log.id, log, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
    return log;
  },

  async softDeleteFoodLog(logId: string): Promise<void> {
    const existing = await localDb.food_logs.get(logId);
    if (!existing) return;

    const nowIso = new Date().toISOString();
    const tombstone = foodLogSchema.parse({
      ...existing,
      deletedAt: nowIso,
      updatedAt: nowIso,
    });

    const isCloud = tombstone.userId !== GUEST_USER_ID;
    await localDb.transaction(
      'rw',
      [localDb.food_logs, localDb.sync_outbox],
      async () => {
        await localDb.food_logs.put({
          ...tombstone,
          _syncState: isCloud ? 'pending' : 'synced',
        });
        if (isCloud) {
          await upsertOutboxInTx('food_logs', tombstone.id, tombstone, nowIso);
        }
      },
    );

    if (isCloud) syncEngine.scheduleDebouncedSync();
  },
};
