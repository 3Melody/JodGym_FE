import { Globe2, Lock, Minus, Plus, Trash2 } from 'lucide-react';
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
import type {
  Exercise,
  PresetFocusTag,
  PresetGenderTarget,
  PresetLocationTarget,
  WorkoutPreset,
  WorkoutPresetItem,
} from '@/domain';
import { usePresetMutations } from '../hooks/useWorkoutQueries';
import { ExercisePickerDialog } from './ExercisePickerDialog';

const FOCUS_OPTIONS: ReadonlyArray<{ id: PresetFocusTag; label: string }> = [
  { id: 'general', label: 'ทั่วไป' },
  { id: 'v_taper', label: 'V-Taper ไหล่กว้าง' },
  { id: 'lean_defined', label: 'ลีนชัด ซิกแพค' },
  { id: 'muscle_mass', label: 'เพิ่มกล้ามเนื้อ' },
  { id: 'hourglass_glutes', label: 'ปั้นก้น เอวคอด' },
  { id: 'lean_toned', label: 'ลีนกระชับ ร่อง 11' },
  { id: 'athletic_fit', label: 'ฟิตสมส่วน' },
];

const REP_PRESETS = [
  { label: '6-8', defaultReps: 8 },
  { label: '8-12', defaultReps: 10 },
  { label: '12-15', defaultReps: 12 },
  { label: '15-20', defaultReps: 15 },
] as const;

export function PresetBuilderDialog({
  open,
  onOpenChange,
  initialPreset,
  seedFromActiveSession,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialPreset?: WorkoutPreset | null;
  seedFromActiveSession?: {
    title: string;
    items: WorkoutPresetItem[];
  } | null;
}) {
  const { savePreset } = usePresetMutations();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [focusTag, setFocusTag] = useState<PresetFocusTag>('general');
  const [genderTarget, setGenderTarget] = useState<PresetGenderTarget>('all');
  const [locationTarget, setLocationTarget] = useState<PresetLocationTarget>('all');
  const [isPublic, setIsPublic] = useState(false);
  const [items, setItems] = useState<WorkoutPresetItem[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (initialPreset) {
      setTitle(initialPreset.title);
      setDescription(initialPreset.description ?? '');
      setFocusTag(initialPreset.focusTag);
      setGenderTarget(initialPreset.genderTarget);
      setLocationTarget(initialPreset.locationTarget ?? 'all');
      setIsPublic(initialPreset.isPublic);
      setItems(initialPreset.items);
    } else if (seedFromActiveSession) {
      setTitle(seedFromActiveSession.title);
      setDescription('ตารางซ้อมประจำเดือนของฉัน');
      setFocusTag('general');
      setGenderTarget('all');
      setLocationTarget('all');
      setIsPublic(false);
      setItems(seedFromActiveSession.items);
    } else {
      setTitle('');
      setDescription('');
      setFocusTag('general');
      setGenderTarget('all');
      setLocationTarget('all');
      setIsPublic(false);
      setItems([]);
    }
  }, [open, initialPreset, seedFromActiveSession]);

  function handleAddExercise(ex: Exercise) {
    setItems((prev) => {
      if (prev.some((p) => p.exerciseId === ex.id)) {
        return prev.map((p) =>
          p.exerciseId === ex.id
            ? { ...p, targetSets: Math.min(10, p.targetSets + 1) }
            : p,
        );
      }
      return [
        ...prev,
        {
          exerciseId: ex.id,
          exerciseName: ex.name,
          exerciseNameTh: ex.nameTh ?? null,
          muscleGroup: ex.muscleGroup,
          equipmentType: ex.equipmentType,
          targetSets: 3,
          targetRepsLabel: '8-12',
          defaultReps: 10,
          restSeconds: 90,
        },
      ];
    });
  }

  function updateItem(index: number, patch: Partial<WorkoutPresetItem>) {
    setItems((prev) => prev.map((it, idx) => (idx === index ? { ...it, ...patch } : it)));
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('กรุณาตั้งชื่อตารางซ้อม');
      return;
    }
    if (items.length === 0) {
      setErrorMsg('กรุณาเลือกท่าออกกำลังกายอย่างน้อย 1 ท่า');
      return;
    }

    try {
      await savePreset.mutateAsync({
        id: initialPreset?.id,
        title: title.trim(),
        description: description.trim() || null,
        focusTag,
        genderTarget,
        locationTarget,
        isPublic,
        items,
      });
      onOpenChange(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'บันทึกตารางซ้อมไม่สำเร็จ');
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[88dvh] overflow-y-auto overflow-x-hidden">
          <DialogHeader>
            <DialogTitle>
              {initialPreset ? 'แก้ไขตารางซ้อมประจำ' : 'สร้างตารางซ้อมประจำ'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="min-w-0 space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label htmlFor="presetTitle">ชื่อตารางซ้อม</Label>
              <Input
                id="presetTitle"
                placeholder="เช่น วันอก + ไหล่กว้างประจำเดือน"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="presetDesc">คำอธิบายสั้นๆ (ถ้ามี)</Label>
              <Input
                id="presetDesc"
                placeholder="เช่น เล่นทุกวันจันทร์และพฤหัส เน้นไหล่ข้าง"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0 space-y-1.5">
                <Label htmlFor="presetFocus">สไตล์หุ่นที่เน้น</Label>
                <select
                  id="presetFocus"
                  value={focusTag}
                  onChange={(e) => setFocusTag(e.target.value as PresetFocusTag)}
                  className="flex h-11 w-full rounded-2xl bg-fill/[0.07] px-3 text-xs font-semibold focus:outline-none"
                >
                  {FOCUS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0 space-y-1.5">
                <Label htmlFor="presetGender">เหมาะสำหรับ</Label>
                <select
                  id="presetGender"
                  value={genderTarget}
                  onChange={(e) =>
                    setGenderTarget(e.target.value as PresetGenderTarget)
                  }
                  className="flex h-11 w-full rounded-2xl bg-fill/[0.07] px-3 text-xs font-semibold focus:outline-none"
                >
                  <option value="all">ทุกคน</option>
                  <option value="male">ผู้ชาย</option>
                  <option value="female">ผู้หญิง</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="presetLocation">สถานที่ / อุปกรณ์</Label>
              <select
                id="presetLocation"
                value={locationTarget}
                onChange={(e) =>
                  setLocationTarget(e.target.value as PresetLocationTarget)
                }
                className="flex h-11 w-full rounded-2xl bg-fill/[0.07] px-3 text-xs font-semibold focus:outline-none"
              >
                <option value="all">ซ้อมได้ทุกที่</option>
                <option value="gym">ที่ยิม (อุปกรณ์ครบ)</option>
                <option value="home_bodyweight">ที่บ้าน (มือเปล่า ไม่ใช้อุปกรณ์)</option>
                <option value="home_equipped">ที่บ้าน (มีดัมเบล / ยางยืด / บาร์โหน)</option>
              </select>
            </div>

            {/* Public / Global Share Switch */}
            <button
              type="button"
              onClick={() => setIsPublic((v) => !v)}
              className="flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl bg-fill/[0.06] px-3.5 py-2.5 text-left"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    isPublic
                      ? 'bg-brand/15 text-brand'
                      : 'bg-fill/10 text-muted-foreground'
                  }`}
                >
                  {isPublic ? (
                    <Globe2 className="h-4 w-4" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">
                    {isPublic ? 'แชร์เป็นตารางสาธารณะ' : 'เก็บไว้ใช้ส่วนตัว'}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {isPublic
                      ? 'คนอื่นเปิดดูและนำตารางนี้ไปซ้อมตามได้'
                      : 'แตะเพื่อเปิดแชร์ให้เพื่อนในคอมมูนิตี้'}
                  </p>
                </div>
              </div>
              <div
                className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                  isPublic ? 'bg-brand' : 'bg-fill/15'
                }`}
              >
                <span
                  className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    isPublic ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
            </button>

            {/* Exercises list */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>รายการท่าในตาราง ({items.length} ท่า)</Label>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="text-xs font-bold text-brand"
                >
                  + เพิ่มท่า / สร้างท่าใหม่
                </button>
              </div>

              {items.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="flex min-h-[76px] w-full flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-fill/15 text-xs text-muted-foreground"
                >
                  <Plus className="h-4 w-4" />
                  แตะเพื่อเลือกท่าเข้าตารางซ้อม (หรือสร้างท่าใหม่ของคุณเอง)
                </button>
              ) : (
                <div className="max-h-[30dvh] space-y-2 overflow-y-auto pr-0.5">
                  {items.map((item, idx) => (
                    <div
                      key={item.exerciseId}
                      className="space-y-2 rounded-2xl bg-fill/[0.05] p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">
                            {idx + 1}. {item.exerciseName}
                          </p>
                          {item.exerciseNameTh && (
                            <p className="truncate text-xs text-muted-foreground">
                              {item.exerciseNameTh}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          aria-label="ลบท่าออกจากตาราง"
                          onClick={() => removeItem(idx)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateItem(idx, {
                                targetSets: Math.max(1, item.targetSets - 1),
                              })
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-fill/10"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[52px] text-center text-xs font-bold tabular-nums">
                            {item.targetSets} เซต
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateItem(idx, {
                                targetSets: Math.min(12, item.targetSets + 1),
                              })
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-fill/10"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex gap-1">
                          {REP_PRESETS.map((rp) => (
                            <button
                              key={rp.label}
                              type="button"
                              onClick={() =>
                                updateItem(idx, {
                                  targetRepsLabel: rp.label,
                                  defaultReps: rp.defaultReps,
                                })
                              }
                              className={`rounded-full px-2 py-1 text-[11px] font-semibold tabular-nums ${
                                item.targetRepsLabel === rp.label
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-fill/10 text-muted-foreground'
                              }`}
                            >
                              {rp.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-rose-500/10 p-2.5 text-xs text-rose-600 dark:text-rose-400">
                {errorMsg}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                ยกเลิก
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={savePreset.isPending}
              >
                {savePreset.isPending ? 'กำลังบันทึก...' : 'บันทึกตารางซ้อม'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ExercisePickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelectExercise={handleAddExercise}
      />
    </>
  );
}
