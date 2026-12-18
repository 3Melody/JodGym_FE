import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateCustomExerciseInput,
  EquipmentType,
  Exercise,
  MuscleGroup,
  SetType,
  UpdateProfileGoalsInput,
  WorkoutSet,
} from '@/domain';
import { exerciseRepository } from '@/infrastructure/repositories/exercise.repository';
import { profileRepository } from '@/infrastructure/repositories/profile.repository';
import { workoutRepository } from '@/infrastructure/repositories/workout.repository';
import { useSyncSessionStore } from '@/infrastructure/sync/sync-store';

export function useActiveProfile() {
  const activeUserId = useSyncSessionStore((s) => s.activeUserId);
  return useQuery({
    queryKey: ['profile', activeUserId],
    queryFn: () => profileRepository.getActiveProfile(),
  });
}

export function useUpdateProfileGoals() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileGoalsInput) =>
      profileRepository.updateGoals(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}

export function useExercisesCatalog(filters?: {
  search?: string;
  muscleGroup?: MuscleGroup | 'all';
  equipmentType?: EquipmentType | 'all';
}) {
  const activeUserId = useSyncSessionStore((s) => s.activeUserId);
  return useQuery({
    queryKey: [
      'exercises',
      activeUserId,
      filters?.search ?? '',
      filters?.muscleGroup ?? 'all',
      filters?.equipmentType ?? 'all',
    ],
    queryFn: () => exerciseRepository.listActiveExercises(filters),
  });
}

export function useExerciseMap() {
  const activeUserId = useSyncSessionStore((s) => s.activeUserId);
  return useQuery({
    queryKey: ['exercises-map', activeUserId],
    queryFn: () => exerciseRepository.getExerciseMap(),
  });
}

export function useCreateCustomExercise() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCustomExerciseInput) =>
      exerciseRepository.createCustomExercise(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['exercises'] });
      void qc.invalidateQueries({ queryKey: ['exercises-map'] });
    },
  });
}

export function useInProgressWorkout() {
  const activeUserId = useSyncSessionStore((s) => s.activeUserId);
  return useQuery({
    queryKey: ['workout-active', activeUserId],
    queryFn: () => workoutRepository.getInProgressSession(),
  });
}

export function useRecentWorkouts(limit = 30) {
  const activeUserId = useSyncSessionStore((s) => s.activeUserId);
  return useQuery({
    queryKey: ['workouts-recent', activeUserId, limit],
    queryFn: () => workoutRepository.listRecentSessions(limit),
  });
}

export function useOverloadHistory() {
  const activeUserId = useSyncSessionStore((s) => s.activeUserId);
  return useQuery({
    queryKey: ['workouts-overload-history', activeUserId],
    queryFn: () => workoutRepository.getCompletedHistoryForOverload(),
  });
}

export function useWorkoutMutations() {
  const qc = useQueryClient();
  const invalidateAll = () => {
    void qc.invalidateQueries({ queryKey: ['workout-active'] });
    void qc.invalidateQueries({ queryKey: ['workouts-recent'] });
    void qc.invalidateQueries({ queryKey: ['workouts-overload-history'] });
  };

  const startSession = useMutation({
    mutationFn: (params?: { name?: string; notes?: string }) =>
      workoutRepository.startSession(params),
    onSuccess: invalidateAll,
  });

  const updateSessionMeta = useMutation({
    mutationFn: (params: {
      sessionId: string;
      name?: string;
      notes?: string | null;
    }) =>
      workoutRepository.updateSessionMeta(params.sessionId, {
        name: params.name,
        notes: params.notes,
      }),
    onSuccess: invalidateAll,
  });

  const addSet = useMutation({
    mutationFn: (params: {
      sessionId: string;
      exercise: Exercise;
      setType?: SetType;
      prefillWeightKg?: number;
      prefillReps?: number;
    }) => workoutRepository.addSetToSession(params),
    onSuccess: invalidateAll,
  });

  const updateSet = useMutation({
    mutationFn: (params: {
      setId: string;
      equipmentType?: Exercise['equipmentType'];
      sessionBodyweightKg?: number | null;
      patch: Partial<
        Pick<WorkoutSet, 'setType' | 'weightKg' | 'reps' | 'rpe' | 'isCompleted'>
      >;
    }) => workoutRepository.updateSet(params),
    onSuccess: invalidateAll,
  });

  const deleteSet = useMutation({
    mutationFn: (setId: string) => workoutRepository.softDeleteSet(setId),
    onSuccess: invalidateAll,
  });

  const completeSession = useMutation({
    mutationFn: (params: { sessionId: string; notes?: string }) =>
      workoutRepository.completeSession(params.sessionId, params.notes),
    onSuccess: invalidateAll,
  });

  const discardSession = useMutation({
    mutationFn: (sessionId: string) => workoutRepository.discardSession(sessionId),
    onSuccess: invalidateAll,
  });

  return {
    startSession,
    updateSessionMeta,
    addSet,
    updateSet,
    deleteSet,
    completeSession,
    discardSession,
  };
}
