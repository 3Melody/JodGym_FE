import { Plus, Search } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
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
  { value: 'glutes', label: 'สะโพก/ก้น' },
  { value: 'biceps', label: 'หน้าแขน' },
  { value: 'triceps', label: 'หลังแขน' },
  { value: 'calves', label: 'น่อง' },
  { value: 'core', label: 'หน้าท้อง' },
];

const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  machine: 'Machine',
  bodyweight: 'Bodyweight',
  cable: 'Cable',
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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>เลือกท่าออกกำลังกาย</DialogTitle>
        </DialogHeader>

        {showCreateForm ? (
          <form onSubmit={handleCreateCustom} className="space-y-3 pt-1">
            <div className="space-y-1.5">
              <Label htmlFor="customExName">ชื่อท่า (EN หรือ TH) *</Label>
              <Input
                id="customExName"
                required
                placeholder="เช่น Incline Smith Machine Press"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customExNameTh">คำอธิบายภาษาไทย (ไม่บังคับ)</Label>
              <Input
                id="customExNameTh"
                placeholder="เช่น สมิธแมชชีนดันอกบน"
                value={customNameTh}
                onChange={(e) => setCustomNameTh(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="customMuscle">กลุ่มกล้ามเนื้อ</Label>
                <select
                  id="customMuscle"
                  value={customMuscle}
                  onChange={(e) => setCustomMuscle(e.target.value as MuscleGroup)}
                  className="flex h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {MUSCLE_FILTERS.filter((m) => m.value !== 'all').map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="customEquip">อุปกรณ์</Label>
                <select
                  id="customEquip"
                  value={customEquipment}
                  onChange={(e) => setCustomEquipment(e.target.value as EquipmentType)}
                  className="flex h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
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
                variant="outline"
                className="flex-1"
                onClick={() => setShowCreateForm(false)}
              >
                ย้อนกลับ
              </Button>
              <Button type="submit" className="flex-1" disabled={createCustom.isPending}>
                บันทึกและเลือกท่านี้
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="ค้นหาชื่อท่า เช่น Bench, ดึงข้อ, Squat..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {MUSCLE_FILTERS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMuscleGroup(m.value)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    muscleGroup === m.value
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="max-h-[46dvh] space-y-1.5 overflow-y-auto pr-1">
              {exercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    onSelectExercise(ex);
                    onOpenChange(false);
                  }}
                  className="w-full rounded-xl border border-border bg-background/60 p-3 text-left hover:border-primary/50 hover:bg-secondary/50 transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="font-semibold text-sm truncate">{ex.name}</p>
                      {!ex.isSystem && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                          Custom
                        </Badge>
                      )}
                    </div>
                    {ex.nameTh && (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {ex.nameTh}
                      </p>
                    )}
                  </div>

                  <Badge variant="secondary" className="shrink-0 text-[10px]">
                    {EQUIPMENT_LABELS[ex.equipmentType]}
                  </Badge>
                </button>
              ))}

              {exercises.length === 0 && (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  ไม่พบท่าที่ค้นหา สามารถกดสร้างท่าใหม่ด้านล่างได้เลย
                </p>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                setCustomName(search);
                setShowCreateForm(true);
              }}
            >
              <Plus className="h-4 w-4" />
              สร้างท่าออกกำลังกายใหม่ (Custom)
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
