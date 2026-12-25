import { describe, expect, it } from 'vitest';
import {
  computeCheckinDelta,
  evaluateCheckinDue,
  formatCheckinScheduleLabel,
} from '../body/checkin-reminder';

describe('Body Check-in Reminder Engine', () => {
  it('flags first-time users as due when reminders are enabled', () => {
    const res = evaluateCheckinDue({
      frequency: 'weekly',
      weekday: 0, // Sunday
      monthDay: 1,
      lastCheckinDateIso: null,
      now: new Date(2026, 11, 25), // Fri Dec 25, 2026
    });
    expect(res.isDue).toBe(true);
    expect(res.isFirstTime).toBe(true);
    expect(res.scheduleLabel).toBe('ทุกวันอาทิตย์');
  });

  it('respects user-chosen weekly check-in day (e.g. Saturday vs Sunday)', () => {
    // Friday Dec 25, 2026 -> most recent Saturday was Dec 19, 2026
    const dueAfterSat = evaluateCheckinDue({
      frequency: 'weekly',
      weekday: 6, // Saturday
      monthDay: 1,
      lastCheckinDateIso: '2026-12-12',
      now: new Date(2026, 11, 25),
    });
    expect(dueAfterSat.isDue).toBe(true);
    expect(dueAfterSat.dueDateIso).toBe('2026-12-19');

    const doneThisSat = evaluateCheckinDue({
      frequency: 'weekly',
      weekday: 6,
      monthDay: 1,
      lastCheckinDateIso: '2026-12-20',
      now: new Date(2026, 11, 25),
    });
    expect(doneThisSat.isDue).toBe(false);
    expect(doneThisSat.reason).toBe('completed_this_cycle');
  });

  it('supports monthly schedule and off mode', () => {
    const monthlyDue = evaluateCheckinDue({
      frequency: 'monthly',
      weekday: 0,
      monthDay: 1,
      lastCheckinDateIso: '2026-11-05',
      now: new Date(2026, 11, 25),
    });
    expect(monthlyDue.isDue).toBe(true);
    expect(monthlyDue.dueDateIso).toBe('2026-12-01');
    expect(
      formatCheckinScheduleLabel({ frequency: 'monthly', weekday: 0, monthDay: 1 }),
    ).toBe('ทุกวันที่ 1 ของเดือน');

    const off = evaluateCheckinDue({
      frequency: 'off',
      weekday: 0,
      monthDay: 1,
      lastCheckinDateIso: null,
      now: new Date(2026, 11, 25),
    });
    expect(off.isDue).toBe(false);
  });

  it('computes weight/muscle/fat/waist deltas safely with optional metrics', () => {
    const base = {
      userId: '00000000-0000-4000-8000-000000000001',
      createdAt: '2026-12-18T00:00:00.000Z',
      updatedAt: '2026-12-18T00:00:00.000Z',
      deletedAt: null,
      notes: null,
    };
    const delta = computeCheckinDelta(
      {
        ...base,
        id: '00000000-0000-4000-8000-000000000011',
        checkedDate: '2026-12-25',
        weightKg: 71.2,
        bodyFatPercent: 16.5,
        muscleMassKg: 34.4,
        waistCm: null,
      },
      {
        ...base,
        id: '00000000-0000-4000-8000-000000000010',
        checkedDate: '2026-12-18',
        weightKg: 72.0,
        bodyFatPercent: null,
        muscleMassKg: 34.0,
        waistCm: 82.5,
      },
    );

    expect(delta.weightDiffKg).toBe(-0.8);
    expect(delta.muscleDiffKg).toBe(0.4);
    expect(delta.bodyFatDiffPct).toBeNull();
    expect(delta.waistDiffCm).toBeNull();
  });
});
