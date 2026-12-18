import { describe, expect, it } from 'vitest';
import {
  evaluateProgressiveOverload,
  type HistoricalSessionInput,
  type OverloadSetInput,
} from '../workout/progressive-overload';

const BENCH_ID = '00000000-0000-4000-8000-000000000001';
const PULLUP_ID = '00000000-0000-4000-8000-000000000015';

function makeSet(
  partial: Partial<OverloadSetInput> & Pick<OverloadSetInput, 'setOrder'>,
): OverloadSetInput {
  return {
    exerciseId: BENCH_ID,
    setOrder: partial.setOrder,
    setType: partial.setType ?? 'working',
    weightKg: partial.weightKg ?? 80,
    reps: partial.reps ?? 8,
    rpe: partial.rpe ?? 8,
    isCompleted: partial.isCompleted ?? true,
    deletedAt: partial.deletedAt ?? null,
    ...(partial.exerciseId ? { exerciseId: partial.exerciseId } : {}),
  };
}

describe('Progressive Overload Engine', () => {
  it('excludes warmup, incomplete, and soft-deleted sets from calculations', () => {
    const currentSets: OverloadSetInput[] = [
      // Heavy warmup should NEVER count as top set or volume
      makeSet({ setOrder: 1, setType: 'warmup', weightKg: 120, reps: 3 }),
      // Actual working sets: 2 x (80kg x 8) => volume 1280, top e1RM 101.33
      makeSet({ setOrder: 2, setType: 'working', weightKg: 80, reps: 8 }),
      makeSet({ setOrder: 3, setType: 'dropset', weightKg: 60, reps: 10 }),
      // Unfinished planned set should be ignored
      makeSet({
        setOrder: 4,
        setType: 'working',
        weightKg: 100,
        reps: 10,
        isCompleted: false,
      }),
      // Soft-deleted set should be ignored
      makeSet({
        setOrder: 5,
        setType: 'working',
        weightKg: 110,
        reps: 5,
        deletedAt: '2026-12-18T10:00:00.000Z',
      }),
    ];

    const result = evaluateProgressiveOverload({
      exerciseId: BENCH_ID,
      equipmentType: 'barbell',
      currentSets,
      previousSessions: [],
    });

    expect(result.verdict).toBe('first_time');
    expect(result.current.workingSetCount).toBe(2);
    expect(result.current.topSetE1rmKg).toBe(101.33);
    expect(result.current.totalWorkingVolumeKg).toBe(80 * 8 + 60 * 10);
    expect(result.current.totalWorkingReps).toBe(18);
  });

  it('returns first_time when prior sessions are in_progress, deleted, or warmup-only', () => {
    const previousSessions: HistoricalSessionInput[] = [
      {
        sessionId: 'sess-in-progress',
        status: 'in_progress',
        startedAt: '2026-12-17T10:00:00.000Z',
        sets: [makeSet({ setOrder: 1, weightKg: 90, reps: 8 })],
      },
      {
        sessionId: 'sess-deleted',
        status: 'completed',
        startedAt: '2026-12-16T10:00:00.000Z',
        endedAt: '2026-12-16T11:00:00.000Z',
        deletedAt: '2026-12-16T12:00:00.000Z',
        sets: [makeSet({ setOrder: 1, weightKg: 90, reps: 8 })],
      },
      {
        sessionId: 'sess-warmup-only',
        status: 'completed',
        startedAt: '2026-12-15T10:00:00.000Z',
        endedAt: '2026-12-15T11:00:00.000Z',
        sets: [makeSet({ setOrder: 1, setType: 'warmup', weightKg: 60, reps: 10 })],
      },
    ];

    const result = evaluateProgressiveOverload({
      exerciseId: BENCH_ID,
      equipmentType: 'barbell',
      currentSets: [makeSet({ setOrder: 1, weightKg: 80, reps: 8 })],
      previousSessions,
    });

    expect(result.verdict).toBe('first_time');
    expect(result.previousSessionId).toBeNull();
    expect(result.deltas).toBeNull();
  });

  it('compares against the MOST RECENT completed session and detects e1RM overload', () => {
    const previousSessions: HistoricalSessionInput[] = [
      {
        sessionId: 'older-session',
        status: 'completed',
        startedAt: '2026-12-01T10:00:00.000Z',
        endedAt: '2026-12-01T11:00:00.000Z',
        sets: [makeSet({ setOrder: 1, weightKg: 100, reps: 10 })],
      },
      {
        sessionId: 'latest-completed-session',
        status: 'completed',
        startedAt: '2026-12-14T10:00:00.000Z',
        endedAt: '2026-12-14T11:00:00.000Z',
        sets: [
          makeSet({ setOrder: 1, weightKg: 80, reps: 8 }),
          makeSet({ setOrder: 2, weightKg: 80, reps: 8 }),
        ],
      },
    ];

    const result = evaluateProgressiveOverload({
      exerciseId: BENCH_ID,
      equipmentType: 'barbell',
      currentSets: [
        makeSet({ setOrder: 1, weightKg: 82.5, reps: 8 }),
        makeSet({ setOrder: 2, weightKg: 82.5, reps: 8 }),
      ],
      previousSessions,
    });

    expect(result.previousSessionId).toBe('latest-completed-session');
    expect(result.verdict).toBe('overloaded');
    // 82.5*(1+8/30)=104.5 vs 80*(1+8/30)=101.33 -> delta +3.17 (+3.13%)
    expect(result.deltas?.topSetE1rmKg.current).toBe(104.5);
    expect(result.deltas?.topSetE1rmKg.previous).toBe(101.33);
    expect(result.deltas?.topSetE1rmKg.delta).toBe(3.17);
    expect(result.deltas?.topSetE1rmKg.percentageChange).toBe(3.13);
    // Volume: 1320 vs 1280 -> +40 (+3.13%)
    expect(result.deltas?.workingVolumeKg.delta).toBe(40);
  });

  it('detects volume overload when top set e1RM stays equal', () => {
    const previousSessions: HistoricalSessionInput[] = [
      {
        sessionId: 'prev-1',
        status: 'completed',
        startedAt: '2026-12-10T10:00:00.000Z',
        endedAt: '2026-12-10T11:00:00.000Z',
        sets: [
          makeSet({ setOrder: 1, weightKg: 80, reps: 8 }),
          makeSet({ setOrder: 2, weightKg: 80, reps: 8 }),
          makeSet({ setOrder: 3, weightKg: 80, reps: 8 }),
        ],
      },
    ];

    // Added a 4th working set at same top weight/reps
    const result = evaluateProgressiveOverload({
      exerciseId: BENCH_ID,
      equipmentType: 'barbell',
      currentSets: [
        makeSet({ setOrder: 1, weightKg: 80, reps: 8 }),
        makeSet({ setOrder: 2, weightKg: 80, reps: 8 }),
        makeSet({ setOrder: 3, weightKg: 80, reps: 8 }),
        makeSet({ setOrder: 4, weightKg: 80, reps: 8 }),
      ],
      previousSessions,
    });

    expect(result.verdict).toBe('overloaded');
    expect(result.deltas?.topSetE1rmKg.delta).toBe(0);
    expect(result.deltas?.workingVolumeKg.delta).toBe(640);
    expect(result.deltas?.workingVolumeKg.percentageChange).toBe(33.33);
  });

  it('returns maintained when top set e1RM and working volume match previous session', () => {
    const sets = [
      makeSet({ setOrder: 1, weightKg: 80, reps: 8 }),
      makeSet({ setOrder: 2, weightKg: 80, reps: 8 }),
    ];

    const result = evaluateProgressiveOverload({
      exerciseId: BENCH_ID,
      equipmentType: 'barbell',
      currentSets: sets,
      previousSessions: [
        {
          sessionId: 'prev-same',
          status: 'completed',
          startedAt: '2026-12-10T10:00:00.000Z',
          endedAt: '2026-12-10T11:00:00.000Z',
          sets,
        },
      ],
    });

    expect(result.verdict).toBe('maintained');
    expect(result.deltas?.topSetE1rmKg.delta).toBe(0);
    expect(result.deltas?.workingVolumeKg.delta).toBe(0);
  });

  it('returns regressed when performance drops below previous completed session', () => {
    const result = evaluateProgressiveOverload({
      exerciseId: BENCH_ID,
      equipmentType: 'barbell',
      currentSets: [makeSet({ setOrder: 1, weightKg: 80, reps: 6 })],
      previousSessions: [
        {
          sessionId: 'prev-better',
          status: 'completed',
          startedAt: '2026-12-10T10:00:00.000Z',
          endedAt: '2026-12-10T11:00:00.000Z',
          sets: [makeSet({ setOrder: 1, weightKg: 80, reps: 8 })],
        },
      ],
    });

    expect(result.verdict).toBe('regressed');
    expect(result.deltas?.topSetE1rmKg.delta).toBeLessThan(0);
    expect(result.deltas?.workingVolumeKg.delta).toBe(-160);
  });

  it('switches to bodyweight_reps mode for 0kg bodyweight movements so rep gains overload properly', () => {
    const prevPullups: HistoricalSessionInput = {
      sessionId: 'prev-bw',
      status: 'completed',
      startedAt: '2026-12-10T10:00:00.000Z',
      endedAt: '2026-12-10T10:45:00.000Z',
      sets: [
        makeSet({ exerciseId: PULLUP_ID, setOrder: 1, weightKg: 0, reps: 8 }),
        makeSet({ exerciseId: PULLUP_ID, setOrder: 2, weightKg: 0, reps: 8 }),
      ],
    };

    const overloaded = evaluateProgressiveOverload({
      exerciseId: PULLUP_ID,
      equipmentType: 'bodyweight',
      currentSets: [
        makeSet({ exerciseId: PULLUP_ID, setOrder: 1, weightKg: 0, reps: 10 }),
        makeSet({ exerciseId: PULLUP_ID, setOrder: 2, weightKg: 0, reps: 9 }),
      ],
      previousSessions: [prevPullups],
    });

    expect(overloaded.comparisonMode).toBe('bodyweight_reps');
    expect(overloaded.verdict).toBe('overloaded');
    expect(overloaded.deltas?.bestSetReps.delta).toBe(2);
    expect(overloaded.deltas?.totalWorkingReps.delta).toBe(3);

    const regressed = evaluateProgressiveOverload({
      exerciseId: PULLUP_ID,
      equipmentType: 'bodyweight',
      currentSets: [
        makeSet({ exerciseId: PULLUP_ID, setOrder: 1, weightKg: 0, reps: 6 }),
        makeSet({ exerciseId: PULLUP_ID, setOrder: 2, weightKg: 0, reps: 6 }),
      ],
      previousSessions: [prevPullups],
    });

    expect(regressed.verdict).toBe('regressed');
  });
});
