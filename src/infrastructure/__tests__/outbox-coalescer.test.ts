import { describe, expect, it } from 'vitest';
import type { SyncOutboxEntry } from '../db/dexie-db';
import {
  coalesceAndOrderOutboxEntries,
  shouldApplyRemoteChange,
} from '../sync/outbox-coalescer';

describe('Offline Outbox Coalescing & Topological FK Ordering', () => {
  it('coalesces rapid edits to the same entityId and orders parent tables before child tables', () => {
    const entries: SyncOutboxEntry[] = [
      // Logged a set BEFORE updating session or profile in raw sequence
      {
        seq: 1,
        entityTable: 'workout_sets',
        entityId: 'set-1',
        priority: 4,
        payload: { id: 'set-1', weightKg: 60 },
        updatedAt: '2026-12-18T10:01:00.000Z',
        status: 'pending',
        attempts: 0,
        lastError: null,
        nextRetryAt: 0,
      },
      {
        seq: 2,
        entityTable: 'workout_sessions',
        entityId: 'sess-1',
        priority: 3,
        payload: { id: 'sess-1', name: 'Push Day' },
        updatedAt: '2026-12-18T10:00:00.000Z',
        status: 'pending',
        attempts: 0,
        lastError: null,
        nextRetryAt: 0,
      },
      // User edited set-1 weight from 60 -> 65 while still offline
      {
        seq: 3,
        entityTable: 'workout_sets',
        entityId: 'set-1',
        priority: 4,
        payload: { id: 'set-1', weightKg: 65 },
        updatedAt: '2026-12-18T10:03:00.000Z',
        status: 'pending',
        attempts: 0,
        lastError: null,
        nextRetryAt: 0,
      },
      {
        seq: 4,
        entityTable: 'exercises',
        entityId: 'custom-ex-1',
        priority: 2,
        payload: { id: 'custom-ex-1', name: 'Incline Smith Press' },
        updatedAt: '2026-12-18T10:00:30.000Z',
        status: 'pending',
        attempts: 0,
        lastError: null,
        nextRetryAt: 0,
      },
    ];

    const ordered = coalesceAndOrderOutboxEntries(entries);
    expect(ordered.length).toBe(3);
    expect(ordered.map((e) => e.entityTable)).toEqual([
      'exercises',
      'workout_sessions',
      'workout_sets',
    ]);
    expect((ordered[2]?.payload as { weightKg: number }).weightKg).toBe(65);
  });

  it('protects newer unsynced local edits during remote delta pull', () => {
    expect(
      shouldApplyRemoteChange({
        remoteUpdatedAt: '2026-12-18T10:00:00.000Z',
        localPendingOutboxUpdatedAt: '2026-12-18T10:05:00.000Z',
      }),
    ).toBe(false);

    expect(
      shouldApplyRemoteChange({
        remoteUpdatedAt: '2026-12-18T10:10:00.000Z',
        localPendingOutboxUpdatedAt: '2026-12-18T10:05:00.000Z',
      }),
    ).toBe(true);
  });
});
