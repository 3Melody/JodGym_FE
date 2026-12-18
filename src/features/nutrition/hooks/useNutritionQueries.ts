import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { FoodItem, MealType } from '@/domain';
import { nutritionRepository } from '@/infrastructure/repositories/nutrition.repository';
import { useSyncSessionStore } from '@/infrastructure/sync/sync-store';

/**
 * Formats Date as local calendar YYYY-MM-DD (timezone-safe for Thailand UTC+7).
 */
export function toLocalIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftLocalIsoDate(isoDate: string, deltaDays: number): string {
  const parts = isoDate.split('-').map(Number);
  const y = parts[0] ?? 2026;
  const m = (parts[1] ?? 1) - 1;
  const d = parts[2] ?? 1;
  const dt = new Date(y, m, d);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalIsoDate(dt);
}

export function useDailyFoodLogs(loggedDate: string) {
  const activeUserId = useSyncSessionStore((s) => s.activeUserId);
  return useQuery({
    queryKey: ['food-logs-daily', activeUserId, loggedDate],
    queryFn: () => nutritionRepository.listLogsByDate(loggedDate),
  });
}

export function useNutritionRangeLogs(startDate: string, endDate: string) {
  const activeUserId = useSyncSessionStore((s) => s.activeUserId);
  return useQuery({
    queryKey: ['food-logs-range', activeUserId, startDate, endDate],
    queryFn: () => nutritionRepository.listLogsInDateRange(startDate, endDate),
  });
}

export function useFoodLibrary(search?: string) {
  const activeUserId = useSyncSessionStore((s) => s.activeUserId);
  return useQuery({
    queryKey: ['food-items', activeUserId, search ?? ''],
    queryFn: () => nutritionRepository.listFoodItems(search),
  });
}

export function useNutritionMutations() {
  const qc = useQueryClient();
  const invalidateAll = () => {
    void qc.invalidateQueries({ queryKey: ['food-logs-daily'] });
    void qc.invalidateQueries({ queryKey: ['food-logs-range'] });
    void qc.invalidateQueries({ queryKey: ['food-items'] });
  };

  const logFromItem = useMutation({
    mutationFn: (params: {
      item: FoodItem;
      loggedDate: string;
      mealType: MealType;
      servings: number;
    }) => nutritionRepository.logFromFoodItem(params),
    onSuccess: invalidateAll,
  });

  const quickAddLog = useMutation({
    mutationFn: (params: {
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
    }) => nutritionRepository.quickAddAdHocLog(params),
    onSuccess: invalidateAll,
  });

  const deleteLog = useMutation({
    mutationFn: (logId: string) => nutritionRepository.softDeleteFoodLog(logId),
    onSuccess: invalidateAll,
  });

  const createFoodItem = useMutation({
    mutationFn: (input: {
      name: string;
      servingLabel: string;
      kcal: number;
      proteinG: number;
      carbsG: number;
      fatG: number;
      isFavorite?: boolean;
    }) => nutritionRepository.createFoodItem(input),
    onSuccess: invalidateAll,
  });

  const toggleFavorite = useMutation({
    mutationFn: (itemId: string) =>
      nutritionRepository.toggleFavoriteFoodItem(itemId),
    onSuccess: invalidateAll,
  });

  const deleteFoodItem = useMutation({
    mutationFn: (itemId: string) => nutritionRepository.softDeleteFoodItem(itemId),
    onSuccess: invalidateAll,
  });

  return {
    logFromItem,
    quickAddLog,
    deleteLog,
    createFoodItem,
    toggleFavorite,
    deleteFoodItem,
  };
}
