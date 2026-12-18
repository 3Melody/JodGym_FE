import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  adjustRestTimer,
  IDLE_REST_TIMER_STATE,
  type RestTimerState,
  startRestTimer,
  stopRestTimer,
} from '@/domain';
import { platform } from '@/platform';

const REST_NOTIFICATION_ID = 'jodgym-rest-timer';

interface ActiveWorkoutUiStore {
  activeSessionId: string | null;
  restTimer: RestTimerState;
  setActiveSessionId: (sessionId: string | null) => void;
  triggerRestTimer: (durationSeconds: number, exerciseName?: string) => void;
  adjustActiveRestTimer: (deltaSeconds: number) => void;
  skipActiveRestTimer: () => void;
  completeActiveRestTimer: () => void;
}

export const useActiveWorkoutStore = create<ActiveWorkoutUiStore>()(
  persist(
    (set, get) => ({
      activeSessionId: null,
      restTimer: IDLE_REST_TIMER_STATE,

      setActiveSessionId: (activeSessionId) => set({ activeSessionId }),

      triggerRestTimer: (durationSeconds, exerciseName) => {
        const next = startRestTimer(durationSeconds, Date.now());
        set({ restTimer: next });
        void platform.haptics.impact('light');

        if (next.targetEndTimestamp) {
          void platform.notifications.scheduleRestTimer({
            id: REST_NOTIFICATION_ID,
            fireAtEpochMs: next.targetEndTimestamp,
            title: 'หมดเวลาพักเซตแล้ว! 💪',
            body: exerciseName
              ? `ได้เวลาลุยเซตต่อไปของ ${exerciseName}`
              : 'พร้อมลุยเซตต่อไปได้เลย',
          });
        }
      },

      adjustActiveRestTimer: (deltaSeconds) => {
        const current = get().restTimer;
        const next = adjustRestTimer(current, deltaSeconds, Date.now());
        set({ restTimer: next });
        void platform.haptics.impact('light');

        if (!next.isRunning || next.targetEndTimestamp === null) {
          void platform.notifications.cancelRestTimer(REST_NOTIFICATION_ID);
          return;
        }

        void platform.notifications.scheduleRestTimer({
          id: REST_NOTIFICATION_ID,
          fireAtEpochMs: next.targetEndTimestamp,
          title: 'หมดเวลาพักเซตแล้ว! 💪',
          body: 'พร้อมลุยเซตต่อไปได้เลย',
        });
      },

      skipActiveRestTimer: () => {
        const defaultDur = get().restTimer.durationSeconds || 90;
        set({ restTimer: stopRestTimer(defaultDur) });
        void platform.haptics.impact('light');
        void platform.notifications.cancelRestTimer(REST_NOTIFICATION_ID);
      },

      completeActiveRestTimer: () => {
        const defaultDur = get().restTimer.durationSeconds || 90;
        set({ restTimer: stopRestTimer(defaultDur) });
        void platform.haptics.notification('success');
      },
    }),
    {
      name: 'jodgym_active_workout_ui_v1',
    },
  ),
);
