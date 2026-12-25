import type { BodyCheckin } from '../schemas/body-checkin.schema';
import type { CheckinFrequency } from '../schemas/profile.schema';

export const THAI_WEEKDAYS = [
  { id: 0, short: 'อา.', full: 'อาทิตย์' },
  { id: 1, short: 'จ.', full: 'จันทร์' },
  { id: 2, short: 'อ.', full: 'อังคาร' },
  { id: 3, short: 'พ.', full: 'พุธ' },
  { id: 4, short: 'พฤ.', full: 'พฤหัสบดี' },
  { id: 5, short: 'ศ.', full: 'ศุกร์' },
  { id: 6, short: 'ส.', full: 'เสาร์' },
] as const;

export function getLocalIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatCheckinScheduleLabel(params: {
  frequency: CheckinFrequency;
  weekday: number;
  monthDay: number;
}): string {
  if (params.frequency === 'off') return 'ปิดการแจ้งเตือน';
  if (params.frequency === 'monthly') {
    return `ทุกวันที่ ${Math.min(28, Math.max(1, params.monthDay))} ของเดือน`;
  }
  const day =
    THAI_WEEKDAYS.find((d) => d.id === params.weekday) ?? THAI_WEEKDAYS[0];
  return `ทุกวัน${day.full}`;
}

export interface CheckinDueStatus {
  isDue: boolean;
  isFirstTime: boolean;
  scheduleLabel: string;
  dueDateIso: string | null;
  reason: 'off' | 'first_time' | 'scheduled_due' | 'completed_this_cycle';
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Computes whether a weekly or monthly body check-in reminder should be shown right now.
 */
export function evaluateCheckinDue(params: {
  frequency: CheckinFrequency;
  weekday: number; // 0 (Sun) - 6 (Sat)
  monthDay: number; // 1 - 28
  lastCheckinDateIso: string | null;
  now?: Date;
}): CheckinDueStatus {
  const scheduleLabel = formatCheckinScheduleLabel({
    frequency: params.frequency,
    weekday: params.weekday,
    monthDay: params.monthDay,
  });

  if (params.frequency === 'off') {
    return {
      isDue: false,
      isFirstTime: false,
      scheduleLabel,
      dueDateIso: null,
      reason: 'off',
    };
  }

  const today = startOfDay(params.now ?? new Date());

  // Compute the most recent scheduled check-in date <= today
  let mostRecentDue: Date;
  if (params.frequency === 'weekly') {
    const safeWeekday = ((params.weekday % 7) + 7) % 7;
    const diffDays = (today.getDay() - safeWeekday + 7) % 7;
    mostRecentDue = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - diffDays,
    );
  } else {
    const safeDay = Math.min(28, Math.max(1, Math.round(params.monthDay)));
    if (today.getDate() >= safeDay) {
      mostRecentDue = new Date(today.getFullYear(), today.getMonth(), safeDay);
    } else {
      mostRecentDue = new Date(today.getFullYear(), today.getMonth() - 1, safeDay);
    }
  }

  const dueDateIso = getLocalIsoDate(mostRecentDue);

  if (!params.lastCheckinDateIso) {
    return {
      isDue: true,
      isFirstTime: true,
      scheduleLabel,
      dueDateIso,
      reason: 'first_time',
    };
  }

  // Already checked in on or after the most recent scheduled day
  if (params.lastCheckinDateIso >= dueDateIso) {
    return {
      isDue: false,
      isFirstTime: false,
      scheduleLabel,
      dueDateIso,
      reason: 'completed_this_cycle',
    };
  }

  return {
    isDue: true,
    isFirstTime: false,
    scheduleLabel,
    dueDateIso,
    reason: 'scheduled_due',
  };
}

export interface BodyCheckinDelta {
  weightDiffKg: number | null;
  muscleDiffKg: number | null;
  bodyFatDiffPct: number | null;
  waistDiffCm: number | null;
}

export function computeCheckinDelta(
  latest: BodyCheckin,
  previous: BodyCheckin | null | undefined,
): BodyCheckinDelta {
  if (!previous) {
    return {
      weightDiffKg: null,
      muscleDiffKg: null,
      bodyFatDiffPct: null,
      waistDiffCm: null,
    };
  }

  const diff = (a: number | null, b: number | null): number | null => {
    if (a === null || b === null) return null;
    return Number((a - b).toFixed(1));
  };

  return {
    weightDiffKg: diff(latest.weightKg, previous.weightKg),
    muscleDiffKg: diff(latest.muscleMassKg, previous.muscleMassKg),
    bodyFatDiffPct: diff(latest.bodyFatPercent, previous.bodyFatPercent),
    waistDiffCm: diff(latest.waistCm, previous.waistCm),
  };
}
