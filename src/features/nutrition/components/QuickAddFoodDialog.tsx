import { Plus, Search, Star, Trash2, Utensils } from 'lucide-react';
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
import type { MealType } from '@/domain';
import { useFoodLibrary, useNutritionMutations } from '../hooks/useNutritionQueries';

const THAI_GYM_PRESETS = [
  {
    name: 'อกไก่นุ่ม 1 ซอง',
    servingLabel: '1 ซอง (80g)',
    kcal: 90,
    proteinG: 20,
    carbsG: 1,
    fatG: 1,
  },
  {
    name: 'เวย์โปรตีน 1 สกู๊ป',
    servingLabel: '1 สกู๊ป (30g)',
    kcal: 120,
    proteinG: 25,
    carbsG: 2,
    fatG: 1,
  },
  {
    name: 'ไข่ต้ม 2 ฟอง',
    servingLabel: '2 ฟอง',
    kcal: 155,
    proteinG: 13,
    carbsG: 1.1,
    fatG: 10.6,
  },
  {
    name: 'ข้าวสวยหอมมะลิ',
    servingLabel: '1 ทัพพี (100g)',
    kcal: 130,
    proteinG: 2.7,
    carbsG: 28,
    fatG: 0.3,
  },
  {
    name: 'ข้าวกะเพราอกไก่ไม่ใส่น้ำมัน',
    servingLabel: '1 จาน',
    kcal: 410,
    proteinG: 36,
    carbsG: 50,
    fatG: 6,
  },
] as const;

export function QuickAddFoodDialog({
  open,
  onOpenChange,
  loggedDate,
  mealType,
  mealLabel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loggedDate: string;
  mealType: MealType;
  mealLabel: string;
}) {
  const [tab, setTab] = useState<'library' | 'quick'>('library');
  const [search, setSearch] = useState('');
  const [servings, setServings] = useState('1');

  const [foodName, setFoodName] = useState('');
  const [servingLabel, setServingLabel] = useState('1 จาน');
  const [kcal, setKcal] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatG, setFatG] = useState('');
  const [saveToLibrary, setSaveToLibrary] = useState(true);

  const { data: libraryItems = [] } = useFoodLibrary(search);
  const { logFromItem, quickAddLog, toggleFavorite, deleteFoodItem } =
    useNutritionMutations();

  const parsedServings = Math.max(0.1, Number(servings) || 1);

  async function handleQuickSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!foodName.trim()) return;

    await quickAddLog.mutateAsync({
      loggedDate,
      mealType,
      foodName: foodName.trim(),
      servingLabel: servingLabel.trim() || '1 หน่วย',
      kcal: Math.max(0, Number(kcal) || 0),
      proteinG: Math.max(0, Number(proteinG) || 0),
      carbsG: Math.max(0, Number(carbsG) || 0),
      fatG: Math.max(0, Number(fatG) || 0),
      servings: parsedServings,
      saveToLibrary,
    });

    setFoodName('');
    setKcal('');
    setProteinG('');
    setCarbsG('');
    setFatG('');
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden">
        <DialogHeader>
          <DialogTitle>เพิ่มอาหาร · {mealLabel}</DialogTitle>
        </DialogHeader>

        {/* Segmented Control */}
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-fill/[0.07] p-1">
          <button
            type="button"
            onClick={() => setTab('library')}
            className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
              tab === 'library'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground'
            }`}
          >
            รายการโปรด
          </button>
          <button
            type="button"
            onClick={() => setTab('quick')}
            className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
              tab === 'quick'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground'
            }`}
          >
            กรอกเอง
          </button>
        </div>

        {/* Portion Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-fill/[0.05] px-3.5 py-2">
          <span className="text-xs font-medium text-muted-foreground">สัดส่วน</span>
          <div className="flex items-center gap-1 tabular-nums">
            {[0.5, 1, 1.5, 2].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setServings(String(preset))}
                className={`min-h-[34px] rounded-xl px-2.5 text-xs font-semibold ${
                  Number(servings) === preset
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-fill/[0.07] text-muted-foreground'
                }`}
              >
                {preset}×
              </button>
            ))}
            <input
              type="number"
              step="0.25"
              min="0.25"
              aria-label="จำนวนหน่วยบริโภค"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="h-[34px] w-14 rounded-xl bg-fill/[0.09] px-1.5 text-center text-xs font-bold tabular-nums focus:outline-none"
            />
          </div>
        </div>

        {tab === 'library' ? (
          <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="ค้นหาเมนูที่บันทึกไว้..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {libraryItems.length > 0 ? (
              <div className="max-h-[38dvh] divide-y divide-fill/5 overflow-y-auto rounded-2xl bg-fill/[0.04] px-3">
                {libraryItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex min-h-[60px] items-center gap-2.5 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        logFromItem.mutate({
                          item,
                          loggedDate,
                          mealType,
                          servings: parsedServings,
                        });
                        onOpenChange(false);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-fill/10">
                        <Utensils className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.name}</p>
                        <p className="truncate text-xs tabular-nums text-muted-foreground">
                          {Math.round(item.kcal * parsedServings)} kcal · โปรตีน{' '}
                          {Math.round(item.proteinG * parsedServings)}g
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      aria-label="ปักหมุดรายการโปรด"
                      onClick={() => toggleFavorite.mutate(item.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          item.isFavorite
                            ? 'fill-amber-400 text-amber-500'
                            : ''
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label="ลบออกจากรายการโปรด"
                      onClick={() => deleteFoodItem.mutate(item.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="px-1 text-xs font-medium text-muted-foreground">
                  เมนูแนะนำ (แตะเพื่อบันทึกทันที)
                </p>
                <div className="max-h-[34dvh] divide-y divide-fill/5 overflow-y-auto rounded-2xl bg-fill/[0.04] px-3">
                  {THAI_GYM_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        quickAddLog.mutate({
                          loggedDate,
                          mealType,
                          foodName: preset.name,
                          servingLabel: preset.servingLabel,
                          kcal: preset.kcal,
                          proteinG: preset.proteinG,
                          carbsG: preset.carbsG,
                          fatG: preset.fatG,
                          servings: parsedServings,
                          saveToLibrary: true,
                        });
                        onOpenChange(false);
                      }}
                      className="flex min-h-[60px] w-full items-center justify-between gap-3 py-2.5 text-left active:opacity-70"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{preset.name}</p>
                        <p className="text-xs tabular-nums text-muted-foreground">
                          {preset.servingLabel} · โปรตีน {preset.proteinG}g
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold tabular-nums">
                        +{Math.round(preset.kcal * parsedServings)} kcal
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleQuickSubmit} className="space-y-3">
            <div className="grid grid-cols-[1fr_104px] gap-2">
              <div className="space-y-1">
                <Label htmlFor="qFoodName">ชื่อเมนู</Label>
                <Input
                  id="qFoodName"
                  required
                  placeholder="เช่น ข้าวหมูแดง"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="qServingLabel">หน่วย</Label>
                <Input
                  id="qServingLabel"
                  value={servingLabel}
                  onChange={(e) => setServingLabel(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="qKcal">แคลอรี่</Label>
                <Input
                  id="qKcal"
                  type="number"
                  inputMode="decimal"
                  required
                  min="0"
                  placeholder="450"
                  value={kcal}
                  onChange={(e) => setKcal(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="qPro">โปรตีน (g)</Label>
                <Input
                  id="qPro"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  placeholder="35"
                  value={proteinG}
                  onChange={(e) => setProteinG(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="qCarb">คาร์บ (g)</Label>
                <Input
                  id="qCarb"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  placeholder="50"
                  value={carbsG}
                  onChange={(e) => setCarbsG(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="qFat">ไขมัน (g)</Label>
                <Input
                  id="qFat"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  placeholder="12"
                  value={fatG}
                  onChange={(e) => setFatG(e.target.value)}
                />
              </div>
            </div>

            <label className="flex min-h-[36px] items-center gap-2.5 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={saveToLibrary}
                onChange={(e) => setSaveToLibrary(e.target.checked)}
                className="h-4 w-4 rounded accent-[#FF5C00]"
              />
              บันทึกไว้ในรายการโปรด
            </label>

            <Button type="submit" className="w-full" disabled={quickAddLog.isPending}>
              <Plus className="h-4 w-4" />
              บันทึก{mealLabel}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
