import { Link } from '@tanstack/react-router';
import {
  AlertTriangle,
  Cloud,
  LogOut,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import type React from 'react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import type { GoalType, UnitSystem } from '@/domain';
import {
  useActiveProfile,
  useUpdateProfileGoals,
} from '@/features/workout/hooks/useWorkoutQueries';
import { authApi } from '@/infrastructure/api/auth.api';
import { syncEngine } from '@/infrastructure/sync/sync-engine';
import { useSyncSessionStore } from '@/infrastructure/sync/sync-store';

export function SettingsScreen() {
  const { data: profile } = useActiveProfile();
  const updateProfile = useUpdateProfileGoals();

  const {
    user,
    isOnline,
    isSyncing,
    pendingCount,
    failedCount,
    lastSyncedAt,
    lastError,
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
  const [savedNotice, setSavedNotice] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName ?? '');
    setGoalType(profile.goalType);
    setUnitSystem(profile.unitSystem);
    setTargetKcal(String(profile.targetKcal));
    setTargetProteinG(String(profile.targetProteinG));
    setTargetCarbsG(String(profile.targetCarbsG));
    setTargetFatG(String(profile.targetFatG));
    setBodyweightKg(profile.bodyweightKg ? String(profile.bodyweightKg) : '');
    setDefaultRestSeconds(String(profile.defaultRestSeconds));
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

  return (
    <div className="space-y-4">
      {/* 1. Cloud Account & Sync Diagnostics */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-1.5">
            <Cloud className="h-4 w-4 text-primary" />
            บัญชีและระบบซิงก์ออฟไลน์ (Offline-First Sync)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="rounded-xl border border-border bg-background/60 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">สถานะบัญชี:</span>
              <span className="font-semibold">
                {user ? user.email : 'โหมดออฟไลน์ในเครื่อง (Guest)'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">เครือข่าย:</span>
              <span className={isOnline ? 'text-emerald-400' : 'text-amber-400'}>
                {isOnline ? 'เชื่อมต่อออนไลน์' : 'ออฟไลน์ (เก็บลง IndexedDB)'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">คิวรอซิงก์ / คิวติดปัญหา:</span>
              <span>
                {pendingCount} รายการ / {failedCount} รายการ
              </span>
            </div>
            {lastSyncedAt && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">ซิงก์ล่าสุด:</span>
                <span>{new Date(lastSyncedAt).toLocaleTimeString('th-TH')}</span>
              </div>
            )}
          </div>

          {lastError && (
            <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-amber-200">
              {lastError}
            </p>
          )}

          {user ? (
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="flex-1"
                disabled={isSyncing || !isOnline}
                onClick={() => void syncEngine.syncNow()}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                ซิงก์ข้อมูลตอนนี้
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void authApi.logout()}
              >
                <LogOut className="h-3.5 w-3.5" />
                ออกจากระบบ
              </Button>
            </div>
          ) : (
            <Button asChild className="w-full" size="sm">
              <Link to="/login">เข้าสู่ระบบ / สมัครสมาชิกเพื่อสำรองข้อมูลบน Cloud</Link>
            </Button>
          )}
        </CardContent>
      </Card>

      {/* 2. Profile Goals, Units & Rest Timer */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">เป้าหมายโภชนาการและหน่วยน้ำหนัก</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveGoals} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="setDisplayName">ชื่อเล่น / ชื่อที่ใช้แสดง</Label>
                <Input
                  id="setDisplayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="setBodyweight">น้ำหนักตัวปัจจุบัน (kg)</Label>
                <Input
                  id="setBodyweight"
                  type="number"
                  step="0.1"
                  placeholder="เช่น 72.5"
                  value={bodyweightKg}
                  onChange={(e) => setBodyweightKg(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>หน่วยแสดงน้ำหนัก (ฐานข้อมูลเก็บค่ามาตรฐานเป็น kg เสมอ)</Label>
              <div className="grid grid-cols-2 gap-1.5">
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
                    className={`rounded-lg border py-2 text-xs font-semibold ${
                      unitSystem === u.id
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-border bg-background text-muted-foreground'
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <Label>โหมดเป้าหมาย (Goal Type)</Label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'cut', label: 'ลดไขมัน (Cut)' },
                    { id: 'maintain', label: 'คงน้ำหนัก' },
                    { id: 'bulk', label: 'เพิ่มกล้าม (Bulk)' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoalType(g.id)}
                    className={`rounded-lg border py-2 text-xs font-semibold ${
                      goalType === g.id
                        ? 'border-primary bg-primary/15 text-primary'
                        : 'border-border bg-background text-muted-foreground'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="setKcal">แคลอรี่ต่อวัน (kcal)</Label>
                <Input
                  id="setKcal"
                  type="number"
                  value={targetKcal}
                  onChange={(e) => setTargetKcal(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="setRest">เวลาพักเซตเริ่มต้น (วินาที)</Label>
                <Input
                  id="setRest"
                  type="number"
                  value={defaultRestSeconds}
                  onChange={(e) => setDefaultRestSeconds(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label htmlFor="setPro">โปรตีน (g)</Label>
                <Input
                  id="setPro"
                  type="number"
                  value={targetProteinG}
                  onChange={(e) => setTargetProteinG(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="setCarb">คาร์บ (g)</Label>
                <Input
                  id="setCarb"
                  type="number"
                  value={targetCarbsG}
                  onChange={(e) => setTargetCarbsG(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="setFat">ไขมัน (g)</Label>
                <Input
                  id="setFat"
                  type="number"
                  value={targetFatG}
                  onChange={(e) => setTargetFatG(e.target.value)}
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={updateProfile.isPending}>
              <Save className="h-4 w-4" />
              {savedNotice ? 'บันทึกเรียบร้อยแล้ว ✓' : 'บันทึกการตั้งค่า'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* 3. App Store Guideline 5.1.1(v) Account & Local Data Deletion */}
      <Card className="border-destructive/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-red-300 flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4" />
            การลบบัญชีและล้างข้อมูลถาวร
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs text-muted-foreground">
          <p>
            ลบข้อมูลการซ้อม ท่าออกกำลังกายส่วนตัว ประวัติอาหารในเครื่อง และบัญชี Cloud
            ของคุณอย่างถาวร (ไม่สามารถกู้คืนได้)
          </p>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setDeleteDialogOpen(true)}
          >
            <Trash2 className="h-3.5 w-3.5" />
            {user ? 'ลบบัญชีผู้ใช้และข้อมูลทั้งหมด' : 'ล้างข้อมูลในเครื่องทั้งหมด'}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-300">
              ยืนยันการลบข้อมูลอย่างถาวร
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <p className="text-muted-foreground">
              การดำเนินการนี้จะลบบัญชีผู้ใช้และประวัติการซ้อม/โภชนาการทั้งหมดทั้งในเครื่องและบนเซิร์ฟเวอร์ทันที
              พิมพ์คำว่า <strong className="text-foreground">DELETE</strong> เพื่อยืนยัน:
            </p>
            <Input
              placeholder="พิมพ์ DELETE"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
            />
            {deleteError && <p className="text-red-300">{deleteError}</p>}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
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
                {deleteBusy ? 'กำลังลบ...' : 'ยืนยันลบถาวร'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
