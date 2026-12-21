import { ChevronRight, Dumbbell, Plus, Search } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import type { EquipmentType, Exercise, MuscleGroup } from '@/domain';
import {
  useCreateCustomExercise,
  useExercisesCatalog,
} from '../hooks/useWorkoutQueries';

const MUSCLE_FILTERS: Array<{ value: MuscleGroup | 'all'; label: string }> = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'chest', label: 'อก' },
  { value: 'back', label: 'หลัง' },
  { value: 'shoulders', label: 'ไหล่' },
  { value: 'quads', label: 'ขาหน้า' },
  { value: 'hamstrings', label: 'แฮมสตริง' },
  { value: 'glutes', label: 'สะโพก' },
  { value: 'biceps', label: 'หน้าแขน' },
  { value: 'triceps', label: 'หลังแขน' },
  { value: 'calves', label: 'น่อง' },
  { value: 'core', label: 'หน้าท้อง' },
];

const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  barbell: 'บาร์เบล',
  dumbbell: 'ดัมเบล',
  machine: 'เครื่อง',
  bodyweight: 'น้ำหนักตัว',
  cable: 'เคเบิล',
  other: 'อื่นๆ',
};

export function ExercisePickerDialog({
  open,
  onOpenChange,
  onSelectExercise,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectExercise: (exercise: Exercise) => void;
}) {
  const [search, setSearch] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | 'all'>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [customName, setCustomName] = useState('');
  const [customNameTh, setCustomNameTh] = useState('');
  const [customMuscle, setCustomMuscle] = useState<MuscleGroup>('chest');
  const [customEquipment, setCustomEquipment] = useState<EquipmentType>('machine');

  const { data: exercises = [] } = useExercisesCatalog({ search, muscleGroup });
  const createCustom = useCreateCustomExercise();

  async function handleCreateCustom(e: React.FormEvent) {
    e.preventDefault();
    if (!customName.trim()) return;

    const created = await createCustom.mutateAsync({
      name: customName.trim(),
      nameTh: customNameTh.trim() || null,
      muscleGroup: customMuscle,
      equipmentType: customEquipment,
    });

    setCustomName('');
    setCustomNameTh('');
    setShowCreateForm(false);
    onSelectExercise(created);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden">
        <DialogHeader>
          <DialogTitle>
            {showCreateForm ? 'เพิ่มท่าของฉัน' : 'เลือกท่าออกกำลังกาย'}
          </DialogTitle>
        </DialogHeader>

        {showCreateForm ? (
          <form onSubmit={handleCreateCustom} className="min-w-0 space-y-3.5 pt-1">
            <div className="space-y-1.5">
              <Label htmlFor="customExName">ชื่อท่า</Label>
              <Input
                id="customExName"
                required
                placeholder="เช่น Incline Smith Press"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customExNameTh">คำเรียกภาษาไทย (ถ้ามี)</Label>
              <Input
                id="customExNameTh"
                placeholder="เช่น สมิธแมชชีนดันอกบน"
                value={customNameTh}
                onChange={(e) => setCustomNameTh(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0 space-y-1.5">
                <Label htmlFor="customMuscle">กล้ามเนื้อหลัก</Label>
                <select
                  id="customMuscle"
                  value={customMuscle}
                  onChange={(e) => setCustomMuscle(e.target.value as MuscleGroup)}
                  className="flex h-11 w-full rounded-2xl bg-fill/[0.07] px-3 text-sm font-medium focus:outline-none"
                >
                  {MUSCLE_FILTERS.filter((m) => m.value !== 'all').map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0 space-y-1.5">
                <Label htmlFor="customEquip">อุปกรณ์</Label>
                <select
                  id="customEquip"
                  value={customEquipment}
                  onChange={(e) => setCustomEquipment(e.target.value as EquipmentType)}
                  className="flex h-11 w-full rounded-2xl bg-fill/[0.07] px-3 text-sm font-medium focus:outline-none"
                >
                  {(Object.keys(EQUIPMENT_LABELS) as EquipmentType[]).map((eq) => (
                    <option key={eq} value={eq}>
                      {EQUIPMENT_LABELS[eq]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => setShowCreateForm(false)}
              >
                ย้อนกลับ
              </Button>
              <Button type="submit" className="flex-1" disabled={createCustom.isPending}>
                บันทึก
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-3">
            <div className="relative shrink-0">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="ค้นหาท่า เช่น Bench, ดึงข้อ, Squat"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="no-scrollbar flex w-full min-w-0 shrink-0 gap-1.5 overflow-x-auto py-0.5">
              {MUSCLE_FILTERS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMuscleGroup(m.value)}
                  className={`min-h-[36px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                    muscleGroup === m.value
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-fill/[0.07] text-muted-foreground'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="max-h-[44dvh] w-full divide-y divide-fill/5 overflow-y-auto overscroll-contain rounded-2xl bg-fill/[0.04] px-3 py-1">
              {exercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    onSelectExercise(ex);
                    onOpenChange(false);
                  }}
                  className="flex min-h-[60px] w-full min-w-0 items-center gap-3 py-2.5 text-left transition-opacity active:opacity-70"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-fill/10">
                    <Dumbbell className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-snug">
                      {ex.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {ex.nameTh ?? EQUIPMENT_LABELS[ex.equipmentType]}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-fill/[0.06] px-2 py-0.5 text-[11px] text-muted-foreground">
                    {EQUIPMENT_LABELS[ex.equipmentType]}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50" />
                </button>
              ))}

              {exercises.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  ไม่พบท่าที่ค้นหา เพิ่มท่าของคุณเองด้านล่างได้เลย
                </p>
              )}
            </div>

            <Button
              type="button"
              variant="secondary"
              className="w-full shrink-0"
              onClick={() => {
                setCustomName(search);
                setShowCreateForm(true);
              }}
            >
              <Plus className="h-4 w-4" />
              เพิ่มท่าของฉัน
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
