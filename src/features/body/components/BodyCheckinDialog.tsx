import { BellRing, Scale, Trash2 } from 'lucide-react';
import type React from 'react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import {
  type CheckinFrequency,
  computeCheckinDelta,
  formatCheckinScheduleLabel,
  getLocalIsoDate,
  THAI_WEEKDAYS,
} from '@/domain';
import {
  useActiveProfile,
  useBodyCheckinMutations,
  useBodyCheckins,
  useUpdateProfileGoals,
} from '@/features/workout/hooks/useWorkoutQueries';

function formatSigned(value: number | null, suffix: string): string | null {
  if (value === null) return null;
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)} ${suffix}`;
}

export function BodyCheckinDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: profile } = useActiveProfile();
  const { data: checkins = [] } = useBodyCheckins(20);
  const { saveCheckin, deleteCheckin } = useBodyCheckinMutations();
  const updateProfile = useUpdateProfileGoals();

  const [weightKg, setWeightKg] = useState('');
  const [muscleMassKg, setMuscleMassKg] = useState('');
  const [bodyFatPercent, setBodyFatPercent] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [notes, setNotes] = useState('');
  const [checkedDate, setCheckedDate] = useState(() => getLocalIsoDate());
  const [showSchedule, setShowSchedule] = useState(false);

  const [frequency, setFrequency] = useState<CheckinFrequency>('weekly');
  const [weekday, setWeekday] = useState(0);
  const [monthDay, setMonthDay] = useState(1);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedScheduleNotice, setSavedScheduleNotice] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setCheckedDate(getLocalIsoDate());
    const latest = checkins[0];
    setWeightKg(
      latest
        ? String(latest.weightKg)
        : profile?.bodyweightKg
          ? String(profile.bodyweightKg)
          : '',
    );
    setMuscleMassKg('');
    setBodyFatPercent('');
    setWaistCm('');
    setNotes('');
    setFrequency(profile?.checkinFrequency ?? 'weekly');
    setWeekday(profile?.checkinWeekday ?? 0);
    setMonthDay(profile?.checkinMonthDay ?? 1);
  }, [open, checkins, profile]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const parsedWeight = Number(weightKg);
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0) {
      setErrorMsg('กรุณากรอกน้ำหนักตัว (kg)');
      return;
    }

    const optNumber = (raw: string): number | null => {
      const trimmed = raw.trim();
      if (!trimmed) return null;
      const n = Number(trimmed);
      return Number.isFinite(n) && n > 0 ? n : null;
    };

    try {
      await saveCheckin.mutateAsync({
        checkedDate,
        weightKg: parsedWeight,
        muscleMassKg: optNumber(muscleMassKg),
        bodyFatPercent: optNumber(bodyFatPercent),
        waistCm: optNumber(waistCm),
        notes: notes.trim() || null,
      });
      onOpenChange(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'บันทึกค่าร่างกายไม่สำเร็จ',
      );
    }
  }

  async function handleSaveSchedule() {
    if (!profile) return;
    await updateProfile.mutateAsync({
      displayName: profile.displayName,
      goalType: profile.goalType,
      targetKcal: profile.targetKcal,
      targetProteinG: profile.targetProteinG,
      targetCarbsG: profile.targetCarbsG,
      targetFatG: profile.targetFatG,
      bodyweightKg: profile.bodyweightKg,
      unitSystem: profile.unitSystem,
      defaultRestSeconds: profile.defaultRestSeconds,
      gender: profile.gender,
      age: profile.age,
      heightCm: profile.heightCm,
      trainingDaysPerWeek: profile.trainingDaysPerWeek,
      physiqueGoal: profile.physiqueGoal,
      trainingLocation: profile.trainingLocation,
      homeEquipment: profile.homeEquipment,
      onboardingCompleted: profile.onboardingCompleted,
      checkinFrequency: frequency,
      checkinWeekday: weekday,
      checkinMonthDay: monthDay,
    });
    setSavedScheduleNotice(true);
    setTimeout(() => setSavedScheduleNotice(false), 1800);
  }

  const scheduleLabel = formatCheckinScheduleLabel({
    frequency,
    weekday,
    monthDay,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88dvh] overflow-y-auto overflow-x-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-brand" />
            บันทึกค่าร่างกาย
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="min-w-0 space-y-4 pt-1">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <Label htmlFor="chkWeight">น้ำหนักตัว (kg) *</Label>
              <Input
                id="chkWeight"
                type="number"
                step="0.1"
                required
                placeholder="เช่น 70.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="chkDate">วันที่ชั่ง</Label>
              <Input
                id="chkDate"
                type="date"
                value={checkedDate}
                onChange={(e) => setCheckedDate(e.target.value)}
                className="tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-2xl bg-fill/[0.04] p-3.5">
            <p className="text-xs font-semibold text-muted-foreground">
              ค่าเพิ่มเติม (มีแค่น้ำหนักตัวก็บันทึกได้เลย)
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label htmlFor="chkMuscle" className="text-[11px]">
                  กล้ามเนื้อ (kg)
                </Label>
                <Input
                  id="chkMuscle"
                  type="number"
                  step="0.1"
                  placeholder="ถ้ามี"
                  value={muscleMassKg}
                  onChange={(e) => setMuscleMassKg(e.target.value)}
                  className="h-10 px-2.5 text-sm tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="chkFat" className="text-[11px]">
                  ไขมัน (%)
                </Label>
                <Input
                  id="chkFat"
                  type="number"
                  step="0.1"
                  placeholder="ถ้ามี"
                  value={bodyFatPercent}
                  onChange={(e) => setBodyFatPercent(e.target.value)}
                  className="h-10 px-2.5 text-sm tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="chkWaist" className="text-[11px]">
                  รอบเอว (cm)
                </Label>
                <Input
                  id="chkWaist"
                  type="number"
                  step="0.1"
                  placeholder="ถ้ามี"
                  value={waistCm}
                  onChange={(e) => setWaistCm(e.target.value)}
                  className="h-10 px-2.5 text-sm tabular-nums"
                />
              </div>
            </div>

            <Input
              placeholder="โน้ตสั้นๆ เช่น ชั่งตอนเช้าหลังตื่นนอน"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="h-10 text-xs"
            />
          </div>

          {errorMsg && (
            <p className="rounded-xl bg-rose-500/10 p-2.5 text-xs text-rose-600 dark:text-rose-400">
              {errorMsg}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={saveCheckin.isPending}
          >
            {saveCheckin.isPending ? 'กำลังบันทึก...' : 'บันทึกค่าร่างกาย'}
          </Button>
        </form>

        {/* Reminder Schedule Config (inline toggle) */}
        <div className="mt-2 rounded-2xl bg-fill/[0.04] p-3.5">
          <button
            type="button"
            onClick={() => setShowSchedule((v) => !v)}
            className="flex w-full items-center justify-between gap-2 text-left"
          >
            <div className="flex min-w-0 items-center gap-2">
              <BellRing className="h-4 w-4 shrink-0 text-brand" />
              <div className="min-w-0">
                <p className="text-xs font-bold">เตือนให้กรอกค่าร่างกาย</p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {scheduleLabel}
                </p>
              </div>
            </div>
            <span className="shrink-0 text-xs font-bold text-brand">
              {showSchedule ? 'ซ่อน' : 'ตั้งเวลา'}
            </span>
          </button>

          {showSchedule && (
            <div className="mt-3 space-y-3 border-t border-fill/5 pt-3">
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-fill/[0.06] p-1">
                {(
                  [
                    { id: 'weekly', label: 'ทุกสัปดาห์' },
                    { id: 'monthly', label: 'ทุกเดือน' },
                    { id: 'off', label: 'ปิดเตือน' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFrequency(opt.id)}
                    className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors ${
                      frequency === opt.id
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {frequency === 'weekly' && (
                <div className="space-y-1.5">
                  <Label className="text-[11px]">เลือกวันสุดสัปดาห์ / วันที่ต้องการเตือน</Label>
                  <div className="grid grid-cols-7 gap-1">
                    {THAI_WEEKDAYS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setWeekday(d.id)}
                        className={`min-h-[38px] rounded-xl text-xs font-bold transition-colors ${
                          weekday === d.id
                            ? 'bg-brand text-white'
                            : 'bg-fill/[0.07] text-muted-foreground'
                        }`}
                      >
                        {d.short}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {frequency === 'monthly' && (
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="chkMonthDay" className="text-xs">
                    เตือนทุกวันที่
                  </Label>
                  <select
                    id="chkMonthDay"
                    value={monthDay}
                    onChange={(e) => setMonthDay(Number(e.target.value))}
                    className="h-10 rounded-xl bg-fill/[0.08] px-3 text-xs font-bold tabular-nums focus:outline-none"
                  >
                    {Array.from({ length: 28 }, (_, idx) => idx + 1).map((day) => (
                      <option key={day} value={day}>
                        วันที่ {day}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => void handleSaveSchedule()}
              >
                {savedScheduleNotice ? 'บันทึกตารางเตือนแล้ว ✓' : 'บันทึกตารางเตือน'}
              </Button>
            </div>
          )}
        </div>

        {/* History */}
        {checkins.length > 0 && (
          <div className="mt-2 space-y-2">
            <p className="px-1 text-xs font-semibold text-muted-foreground">
              ประวัติการบันทึก ({checkins.length})
            </p>
            <div className="max-h-[26dvh] divide-y divide-fill/5 overflow-y-auto rounded-2xl bg-fill/[0.04] px-3.5">
              {checkins.map((entry, idx) => {
                const prev = checkins[idx + 1];
                const delta = computeCheckinDelta(entry, prev);
                const wDelta = formatSigned(delta.weightDiffKg, 'kg');
                const mDelta = formatSigned(delta.muscleDiffKg, 'kg');
                const fDelta = formatSigned(delta.bodyFatDiffPct, '%');

                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold tabular-nums">
                          {entry.weightKg.toFixed(1)} kg
                        </span>
                        {wDelta && (
                          <span className="rounded-full bg-fill/10 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-muted-foreground">
                            {wDelta}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] tabular-nums text-muted-foreground">
                        {new Date(`${entry.checkedDate}T00:00:00`).toLocaleDateString(
                          'th-TH',
                          { day: 'numeric', month: 'short', year: '2-digit' },
                        )}
                        {entry.muscleMassKg !== null
                          ? ` · กล้าม ${entry.muscleMassKg.toFixed(1)} kg${mDelta ? ` (${mDelta})` : ''}`
                          : ''}
                        {entry.bodyFatPercent !== null
                          ? ` · ไขมัน ${entry.bodyFatPercent.toFixed(1)}%${fDelta ? ` (${fDelta})` : ''}`
                          : ''}
                        {entry.waistCm !== null
                          ? ` · เอว ${entry.waistCm.toFixed(1)} cm`
                          : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="ลบรายการนี้"
                      onClick={() => deleteCheckin.mutate(entry.id)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
