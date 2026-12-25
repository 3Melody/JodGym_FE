import { Link } from '@tanstack/react-router';
import {
  ChevronRight,
  LogOut,
  RefreshCw,
  Sparkles,
  Trash2,
  UserRound,
} from 'lucide-react';
import type React from 'react';
import { useEffect, useState } from 'react';
import { VersionHistoryDialog } from '@/components/layout/VersionUpdateDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { APP_RELEASES, APP_VERSION } from '@/config/releases';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import {
  type CheckinFrequency,
  getArchetypeMeta,
  type GoalType,
  THAI_WEEKDAYS,
  type UnitSystem,
} from '@/domain';
import {
  useActiveProfile,
  useUpdateProfileGoals,
} from '@/features/workout/hooks/useWorkoutQueries';
import { authApi } from '@/infrastructure/api/auth.api';
import { syncEngine } from '@/infrastructure/sync/sync-engine';
import { useSyncSessionStore } from '@/infrastructure/sync/sync-store';
import { type ThemeMode, useThemeStore } from '@/lib/theme';

const THEME_OPTIONS: ReadonlyArray<{ id: ThemeMode; label: string }> = [
  { id: 'light', label: 'สว่าง' },
  { id: 'dark', label: 'มืด' },
  { id: 'system', label: 'ตามเครื่อง' },
];

export function SettingsScreen() {
  const themeMode = useThemeStore((s) => s.mode);
  const setThemeMode = useThemeStore((s) => s.setMode);
  const { data: profile } = useActiveProfile();
  const updateProfile = useUpdateProfileGoals();

  const {
    user,
    isOnline,
    isSyncing,
    pendingCount,
    failedCount,
    lastSyncedAt,
  } = useSyncSessionStore();

  const [displayName, setDisplayName] = useState('');
  const [goalType, setGoalType] = useState<GoalType>('maintain');
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [targetKcal, setTargetKcal] = useState('2200');
  const [targetProteinG, setTargetProteinG] = useState('160');
  const [targetCarbsG, setTargetCarbsG] = useState('220');
  const [targetFatG, setTargetFatG] = useState('70');
  const [bodyweightKg, setBodyweightKg] = useState('');
  const [defaultRestSeconds, setDefaultRestSeconds] = useState('90');
  const [checkinFrequency, setCheckinFrequency] =
    useState<CheckinFrequency>('weekly');
  const [checkinWeekday, setCheckinWeekday] = useState(0);
  const [checkinMonthDay, setCheckinMonthDay] = useState(1);
  const [savedNotice, setSavedNotice] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [versionDialogOpen, setVersionDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    setDisplayName((profile.displayName ?? '').replace(/\s*\(.*\)\s*$/, ''));
    setGoalType(profile.goalType);
    setUnitSystem(profile.unitSystem);
    setTargetKcal(String(profile.targetKcal));
    setTargetProteinG(String(profile.targetProteinG));
    setTargetCarbsG(String(profile.targetCarbsG));
    setTargetFatG(String(profile.targetFatG));
    setBodyweightKg(profile.bodyweightKg ? String(profile.bodyweightKg) : '');
    setDefaultRestSeconds(String(profile.defaultRestSeconds));
    setCheckinFrequency(profile.checkinFrequency ?? 'weekly');
    setCheckinWeekday(profile.checkinWeekday ?? 0);
    setCheckinMonthDay(profile.checkinMonthDay ?? 1);
  }, [profile]);

  async function handleSaveGoals(e: React.FormEvent) {
    e.preventDefault();
    await updateProfile.mutateAsync({
      displayName: displayName.trim() || null,
      goalType,
      unitSystem,
      targetKcal: Math.max(500, Math.round(Number(targetKcal) || 2200)),
      targetProteinG: Math.max(0, Math.round(Number(targetProteinG) || 160)),
      targetCarbsG: Math.max(0, Math.round(Number(targetCarbsG) || 220)),
      targetFatG: Math.max(0, Math.round(Number(targetFatG) || 70)),
      bodyweightKg: bodyweightKg.trim() ? Number(bodyweightKg) : null,
      defaultRestSeconds: Math.max(15, Math.round(Number(defaultRestSeconds) || 90)),
      checkinFrequency,
      checkinWeekday,
      checkinMonthDay,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  }

  async function handlePermanentDelete() {
    if (deleteConfirmText !== 'DELETE') return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await authApi.deleteAccountPermanently();
      setDeleteDialogOpen(false);
      setDeleteConfirmText('');
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'ไม่สามารถลบบัญชีได้ กรุณาตรวจสอบอินเทอร์เน็ต',
      );
    } finally {
      setDeleteBusy(false);
    }
  }

  const syncSubtitle = !isOnline
    ? 'ไม่มีสัญญาณ · บันทึกไว้ในเครื่องแล้ว'
    : !user
      ? 'แตะเพื่อเข้าสู่ระบบและสำรองข้อมูล'
      : failedCount > 0
        ? `มี ${failedCount} รายการรอลองใหม่`
        : isSyncing
          ? 'กำลังอัปเดตข้อมูล...'
          : pendingCount > 0
            ? `กำลังเตรียมอัปเดต ${pendingCount} รายการ`
            : lastSyncedAt
              ? `อัปเดตล่าสุด ${new Date(lastSyncedAt).toLocaleTimeString('th-TH', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}`
              : 'ข้อมูลเป็นปัจจุบันแล้ว';

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted-foreground">ปรับแต่งการใช้งาน</p>
        <h2 className="text-2xl font-bold tracking-tight">ตั้งค่า</h2>
      </div>

      {/* 1. Account Card */}
      {user ? (
        <Card>
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-fill/10">
                <UserRound className="h-5 w-5 text-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{user.email}</p>
                <p className="text-xs text-muted-foreground">{syncSubtitle}</p>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="flex-1"
                disabled={isSyncing || !isOnline}
                onClick={() =>
                  void (failedCount > 0
                    ? syncEngine.retryFailedEntries()
                    : syncEngine.syncNow())
                }
              >
                <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                อัปเดตตอนนี้
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void authApi.logout()}
              >
                <LogOut className="h-4 w-4" />
                ออกจากระบบ
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Link
          to="/login"
          className="glass flex min-h-[72px] items-center gap-3.5 rounded-3xl p-4 transition-opacity active:opacity-75"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-fill/10">
            <UserRound className="h-5 w-5 text-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">สำรองข้อมูลไว้บนบัญชี</p>
            <p className="text-xs text-muted-foreground">{syncSubtitle}</p>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/60" />
        </Link>
      )}

      {/* 2. Personal Coach Plan Shortcut */}
      <Link
        to="/coach"
        className="glass flex min-h-[72px] items-center gap-3.5 rounded-3xl p-4 transition-opacity active:opacity-75"
      >
        {getArchetypeMeta(profile?.physiqueGoal) ? (
          <img
            src={getArchetypeMeta(profile?.physiqueGoal)!.imageUrl}
            alt={getArchetypeMeta(profile?.physiqueGoal)!.title}
            className="h-12 w-12 shrink-0 rounded-2xl object-cover object-top"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
            <Sparkles className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-semibold">โค้ชวางแผนหุ่นและโภชนาการ</p>
          <p className="truncate text-xs text-muted-foreground">
            {getArchetypeMeta(profile?.physiqueGoal)?.title ??
              'คำนวณแคลอรี่และเลือกทรงหุ่นเป้าหมายของคุณ'}
          </p>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/60" />
      </Link>

      {/* 3. Appearance */}
      <Card>
        <CardHeader className="pb-2.5">
          <CardTitle className="text-base">ธีม</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            role="radiogroup"
            aria-label="เลือกธีม"
            className="grid grid-cols-3 gap-1 rounded-2xl bg-fill/[0.07] p-1"
          >
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={themeMode === opt.id}
                onClick={() => setThemeMode(opt.id)}
                className={`min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
                  themeMode === opt.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 3. Goals, Units & Rest Timer */}
      <Card>
        <CardHeader className="pb-2.5">
          <CardTitle className="text-base">เป้าหมายและหน่วยวัด</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveGoals} className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <Label htmlFor="setDisplayName">ชื่อที่แสดง</Label>
                <Input
                  id="setDisplayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="setBodyweight">น้ำหนักตัว (kg)</Label>
                <Input
                  id="setBodyweight"
                  type="number"
                  step="0.1"
                  placeholder="เช่น 72.5"
                  value={bodyweightKg}
                  onChange={(e) => setBodyweightKg(e.target.value)}
                  className="tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>หน่วยน้ำหนัก</Label>
              <div className="grid grid-cols-2 gap-1 rounded-2xl bg-fill/[0.07] p-1">
                {(
                  [
                    { id: 'metric', label: 'กิโลกรัม (kg)' },
                    { id: 'imperial', label: 'ปอนด์ (lbs)' },
                  ] as const
                ).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setUnitSystem(u.id)}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
                      unitSystem === u.id
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>เป้าหมายหลัก</Label>
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-fill/[0.07] p-1">
                {(
                  [
                    { id: 'cut', label: 'ลดไขมัน' },
                    { id: 'maintain', label: 'คงน้ำหนัก' },
                    { id: 'bulk', label: 'เพิ่มกล้าม' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoalType(g.id)}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
                      goalType === g.id
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <Label htmlFor="setKcal">แคลอรี่ต่อวัน (kcal)</Label>
                <Input
                  id="setKcal"
                  type="number"
                  value={targetKcal}
                  onChange={(e) => setTargetKcal(e.target.value)}
                  className="tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="setRest">พักระหว่างเซต (วินาที)</Label>
                <Input
                  id="setRest"
                  type="number"
                  value={defaultRestSeconds}
                  onChange={(e) => setDefaultRestSeconds(e.target.value)}
                  className="tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="space-y-1.5">
                <Label htmlFor="setPro">โปรตีน (g)</Label>
                <Input
                  id="setPro"
                  type="number"
                  value={targetProteinG}
                  onChange={(e) => setTargetProteinG(e.target.value)}
                  className="tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="setCarb">คาร์บ (g)</Label>
                <Input
                  id="setCarb"
                  type="number"
                  value={targetCarbsG}
                  onChange={(e) => setTargetCarbsG(e.target.value)}
                  className="tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="setFat">ไขมัน (g)</Label>
                <Input
                  id="setFat"
                  type="number"
                  value={targetFatG}
                  onChange={(e) => setTargetFatG(e.target.value)}
                  className="tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl bg-fill/[0.04] p-3.5">
              <Label className="text-xs font-bold">การแจ้งเตือนบันทึกค่าร่างกาย</Label>
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-fill/[0.07] p-1">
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
                    onClick={() => setCheckinFrequency(opt.id)}
                    className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors ${
                      checkinFrequency === opt.id
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {checkinFrequency === 'weekly' && (
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-muted-foreground">
                    เลือกวันสุดสัปดาห์ / วันที่ต้องการเตือน
                  </Label>
                  <div className="grid grid-cols-7 gap-1">
                    {THAI_WEEKDAYS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setCheckinWeekday(d.id)}
                        className={`min-h-[38px] rounded-xl text-xs font-bold transition-colors ${
                          checkinWeekday === d.id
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

              {checkinFrequency === 'monthly' && (
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="setCheckinMonthDay" className="text-xs text-muted-foreground">
                    เตือนทุกวันที่
                  </Label>
                  <select
                    id="setCheckinMonthDay"
                    value={checkinMonthDay}
                    onChange={(e) => setCheckinMonthDay(Number(e.target.value))}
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
            </div>

            <Button type="submit" className="w-full" disabled={updateProfile.isPending}>
              {savedNotice ? 'บันทึกแล้ว ✓' : 'บันทึกการเปลี่ยนแปลง'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* 4. App Version & Changelog History */}
      <button
        type="button"
        onClick={() => setVersionDialogOpen(true)}
        className="glass flex min-h-[72px] w-full items-center gap-3.5 rounded-3xl p-4 text-left transition-opacity active:opacity-75"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">เวอร์ชันแอปและสิ่งที่อัปเดต</p>
          <p className="truncate text-xs text-muted-foreground">
            {APP_RELEASES[0]?.title ?? 'ดูรายละเอียดการอัปเดต'}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-fill/[0.08] px-2.5 py-1 text-xs font-bold tabular-nums">
          v{APP_VERSION}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" />
      </button>

      {/* 5. Account & Local Data Deletion */}
      <Card>
        <CardContent className="flex items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
              {user ? 'ลบบัญชีผู้ใช้' : 'ล้างข้อมูลทั้งหมด'}
            </p>
            <p className="text-xs text-muted-foreground">
              ลบประวัติการซ้อมและมื้ออาหารทั้งหมดอย่างถาวร
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="shrink-0 text-rose-600 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400"
            onClick={() => setDeleteDialogOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
            ลบข้อมูล
          </Button>
        </CardContent>
      </Card>

      <VersionHistoryDialog
        open={versionDialogOpen}
        onOpenChange={setVersionDialogOpen}
      />

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-rose-600 dark:text-rose-400">
              ยืนยันการลบข้อมูลถาวร
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3.5 text-sm">
            <p className="text-muted-foreground">
              ข้อมูลทั้งหมดจะถูกลบและไม่สามารถกู้คืนได้ พิมพ์{' '}
              <strong className="text-foreground">DELETE</strong> เพื่อยืนยัน
            </p>
            <Input
              placeholder="พิมพ์ DELETE"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
            />
            {deleteError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{deleteError}</p>
            )}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => setDeleteDialogOpen(false)}
              >
                ยกเลิก
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="flex-1"
                disabled={deleteConfirmText !== 'DELETE' || deleteBusy}
                onClick={() => void handlePermanentDelete()}
              >
                {deleteBusy ? 'กำลังลบ...' : 'ลบถาวร'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
