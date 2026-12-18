import { Plus, Search, Star, Trash2 } from 'lucide-react';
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
    name: 'อกไก่นุ่ม 1 ซอง (7-Eleven)',
    servingLabel: '1 ซอง (80g)',
    kcal: 90,
    proteinG: 20,
    carbsG: 1,
    fatG: 1,
  },
  {
    name: 'เวย์โปรตีนไอโซเลท (Whey Protein)',
    servingLabel: '1 สกู๊ป (30g)',
    kcal: 120,
    proteinG: 25,
    carbsG: 2,
    fatG: 1,
  },
  {
    name: 'ไข่ไก่ต้ม (ทั้งฟอง)',
    servingLabel: '2 ฟอง',
    kcal: 155,
    proteinG: 13,
    carbsG: 1.1,
    fatG: 10.6,
  },
  {
    name: 'ข้าวสวยหอมมะลิหุงสุก',
    servingLabel: '1 ทัพพี (100g)',
    kcal: 130,
    proteinG: 2.7,
    carbsG: 28,
    fatG: 0.3,
  },
  {
    name: 'ข้าวกะเพราอกไก่คลีน (ไม่ใช้น้ำมัน)',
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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>เพิ่มอาหาร • {mealLabel}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
          <button
            type="button"
            onClick={() => setTab('library')}
            className={`rounded-lg py-2 text-xs font-semibold ${
              tab === 'library'
                ? 'bg-background text-foreground'
                : 'text-muted-foreground'
            }`}
          >
            คลังอาหารโปรด
          </button>
          <button
            type="button"
            onClick={() => setTab('quick')}
            className={`rounded-lg py-2 text-xs font-semibold ${
              tab === 'quick'
                ? 'bg-background text-foreground'
                : 'text-muted-foreground'
            }`}
          >
            จดด่วน (Quick-Add)
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/60 px-3 py-2">
          <span className="text-xs text-muted-foreground">จำนวนหน่วยบริโภค (Servings)</span>
          <div className="flex items-center gap-1">
            {[0.5, 1, 1.5, 2].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setServings(String(preset))}
                className={`rounded-md px-2 py-1 text-xs font-semibold ${
                  Number(servings) === preset
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {preset}x
              </button>
            ))}
            <input
              type="number"
              step="0.25"
              min="0.25"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="h-8 w-14 rounded-md border border-input bg-background px-1.5 text-center text-xs font-bold"
            />
          </div>
        </div>

        {tab === 'library' ? (
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="ค้นหาอาหารในคลัง..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="max-h-[38dvh] space-y-1.5 overflow-y-auto pr-1">
              {libraryItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/60 p-2.5"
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
                    className="flex-1 text-left min-w-0"
                  >
                    <p className="font-semibold text-sm truncate">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.servingLabel} •{' '}
                      <strong className="text-foreground">
                        {Math.round(item.kcal * parsedServings)} kcal
                      </strong>{' '}
                      (P {Math.round(item.proteinG * parsedServings)}g • C{' '}
                      {Math.round(item.carbsG * parsedServings)}g • F{' '}
                      {Math.round(item.fatG * parsedServings)}g)
                    </p>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="ปักหมุดอาหารโปรด"
                      onClick={() => toggleFavorite.mutate(item.id)}
                      className="p-1.5 text-muted-foreground hover:text-amber-400"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          item.isFavorite ? 'fill-amber-400 text-amber-400' : ''
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label="ลบออกจากคลัง"
                      onClick={() => deleteFoodItem.mutate(item.id)}
                      className="p-1.5 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {libraryItems.length === 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs text-muted-foreground">
                    เมนูยอดฮิตสายยิม (แตะเพื่อบันทึกและเก็บเข้าคลังทันที):
                  </p>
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
                      className="w-full rounded-xl border border-dashed border-border bg-background/40 p-2.5 text-left hover:border-primary/50"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs">{preset.name}</span>
                        <span className="text-xs font-bold text-primary">
                          +{Math.round(preset.kcal * parsedServings)} kcal
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {preset.servingLabel} • P {preset.proteinG}g / C {preset.carbsG}g / F{' '}
                        {preset.fatG}g
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleQuickSubmit} className="space-y-3">
            <div className="grid grid-cols-[1fr_110px] gap-2">
              <div className="space-y-1">
                <Label htmlFor="qFoodName">ชื่อเมนูอาหาร *</Label>
                <Input
                  id="qFoodName"
                  required
                  placeholder="เช่น ข้าวหมูแดงไม่ราดน้ำ"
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

            <div className="grid grid-cols-4 gap-2">
              <div className="space-y-1">
                <Label htmlFor="qKcal">Cal (kcal)*</Label>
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
                <Label htmlFor="qPro">Protein (g)</Label>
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
                <Label htmlFor="qCarb">Carbs (g)</Label>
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
                <Label htmlFor="qFat">Fat (g)</Label>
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

            <label className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
              <input
                type="checkbox"
                checked={saveToLibrary}
                onChange={(e) => setSaveToLibrary(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-500"
              />
              บันทึกเมนูนี้เก็บไว้ในคลังอาหารโปรดสำหรับวันถัดไป
            </label>

            <Button type="submit" className="w-full" disabled={quickAddLog.isPending}>
              <Plus className="h-4 w-4" />
              บันทึกเข้า{mealLabel}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
