export interface RestTimerState {
  isRunning: boolean;
  durationSeconds: number;
  startedAtEpochMs: number | null;
  targetEndTimestamp: number | null;
}

export interface RestTimerSnapshot {
  isRunning: boolean;
  isCompleted: boolean;
  remainingMs: number;
  remainingSeconds: number;
  progressRatio: number;
}

export const IDLE_REST_TIMER_STATE: RestTimerState = {
  isRunning: false,
  durationSeconds: 90,
  startedAtEpochMs: null,
  targetEndTimestamp: null,
};

/**
 * Starts a rest timer anchored to an absolute epoch timestamp (`targetEndTimestamp`)
 * so backgrounded tabs or locked mobile screens never cause countdown drift.
 */
export function startRestTimer(
  durationSeconds: number,
  nowMs: number = Date.now(),
): RestTimerState {
  const clampedSeconds = Math.max(1, Math.min(3600, Math.round(durationSeconds)));
  return {
    isRunning: true,
    durationSeconds: clampedSeconds,
    startedAtEpochMs: nowMs,
    targetEndTimestamp: nowMs + clampedSeconds * 1000,
  };
}

/**
 * Adjusts an active timer by +/- deltaSeconds (e.g. +15s / -15s quick buttons).
 */
export function adjustRestTimer(
  state: RestTimerState,
  deltaSeconds: number,
  nowMs: number = Date.now(),
): RestTimerState {
  if (!state.isRunning || state.targetEndTimestamp === null) {
    return state;
  }

  const nextTarget = state.targetEndTimestamp + Math.round(deltaSeconds) * 1000;
  const nextTotalSeconds = Math.max(
    1,
    Math.round((nextTarget - (state.startedAtEpochMs ?? nowMs)) / 1000),
  );

  if (nextTarget <= nowMs) {
    return {
      ...state,
      isRunning: false,
      targetEndTimestamp: nowMs,
    };
  }

  return {
    ...state,
    durationSeconds: nextTotalSeconds,
    targetEndTimestamp: nextTarget,
  };
}

export function stopRestTimer(defaultDurationSeconds = 90): RestTimerState {
  return {
    isRunning: false,
    durationSeconds: defaultDurationSeconds,
    startedAtEpochMs: null,
    targetEndTimestamp: null,
  };
}

export function getRestTimerSnapshot(
  state: RestTimerState,
  nowMs: number = Date.now(),
): RestTimerSnapshot {
  if (!state.isRunning || state.targetEndTimestamp === null) {
    return {
      isRunning: false,
      isCompleted: false,
      remainingMs: 0,
      remainingSeconds: 0,
      progressRatio: 0,
    };
  }

  const remainingMs = Math.max(0, state.targetEndTimestamp - nowMs);
  const totalMs = Math.max(1000, state.durationSeconds * 1000);
  const elapsedMs = Math.min(totalMs, Math.max(0, totalMs - remainingMs));
  const isCompleted = remainingMs === 0;

  return {
    isRunning: !isCompleted,
    isCompleted,
    remainingMs,
    remainingSeconds: Math.ceil(remainingMs / 1000),
    progressRatio: Math.min(1, Math.max(0, elapsedMs / totalMs)),
  };
}
