import { useNavigate } from '@tanstack/react-router';
import {
  BookmarkPlus,
  Check,
  ChevronLeft,
  Dumbbell,
  Play,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  getArchetypeMeta,
  type PhysiqueGoal,
  PRESET_LOCATION_LABELS,
  type PresetLocationTarget,
  type WorkoutPreset,
} from '@/domain';
import {
  useCommunityPresets,
  usePresetMutations,
  useWorkoutMutations,
} from '../hooks/useWorkoutQueries';

const FILTER_CHIPS: ReadonlyArray<{
  id: string;
  label: string;
  focus?: string;
  gender?: 'male' | 'female' | 'all';
  location?: PresetLocationTarget;
}> = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'home_bodyweight', label: 'ที่บ้าน (มือเปล่า)', location: 'home_bodyweight' },
  { id: 'home_equipped', label: 'ที่บ้าน (มีอุปกรณ์)', location: 'home_equipped' },
  { id: 'gym', label: 'ที่ยิม', location: 'gym' },
  { id: 'male', label: 'ผู้ชาย', gender: 'male' },
  { id: 'female', label: 'ผู้หญิง', gender: 'female' },
  { id: 'v_taper', label: 'V-Taper', focus: 'v_taper' },
  { id: 'hourglass_glutes', label: 'ปั้นก้น เอวคอด', focus: 'hourglass_glutes' },
  { id: 'lean_defined', label: 'ลีนชัด ซิกแพค', focus: 'lean_defined' },
  { id: 'lean_toned', label: 'ร่อง 11 กระชับ', focus: 'lean_toned' },
  { id: 'muscle_mass', label: 'เพิ่มกล้าม', focus: 'muscle_mass' },
];

export function PresetsExplorerScreen() {
  const navigate = useNavigate();
  const [selectedChip, setSelectedChip] = useState('all');
  const [search, setSearch] = useState('');
  const [previewPreset, setPreviewPreset] = useState<WorkoutPreset | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFilter = FILTER_CHIPS.find((c) => c.id === selectedChip);
  const { data: presets = [], isLoading } = useCommunityPresets({
    focus: activeFilter?.focus,
    gender: activeFilter?.gender,
    location: activeFilter?.location,
    q: search,
  });

  const { clonePreset } = usePresetMutations();
  const { startFromPreset } = useWorkoutMutations();

  async function handleSaveToMyPresets(preset: WorkoutPreset) {
    await clonePreset.mutateAsync(preset);
    setCopiedId(preset.id);
    setTimeout(() => setCopiedId(null), 2200);
  }

  async function handleStartNow(preset: WorkoutPreset) {
    await startFromPreset.mutateAsync(preset);
    setPreviewPreset(null);
    await navigate({ to: '/' });
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="ย้อนกลับ"
          onClick={() => void navigate({ to: '/' })}
          className="glass flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-bold tracking-tight">
            สำรวจตารางซ้อม
          </h2>
          <p className="truncate text-xs text-muted-foreground">
            ตารางจากโค้ชและเพื่อนในคอมมูนิตี้ กดเก็บไว้ซ้อมซ้ำตลอดเดือนได้เลย
          </p>
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="ค้นหาชื่อตาราง เช่น V-Taper, ปั้นก้น, ไหล่กว้าง"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="no-scrollbar flex w-full min-w-0 gap-1.5 overflow-x-auto py-0.5">
        {FILTER_CHIPS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setSelectedChip(chip.id)}
            className={`min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors ${
              selectedChip === chip.id
                ? 'bg-primary text-primary-foreground'
                : 'glass text-muted-foreground'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          กำลังโหลดตารางซ้อม...
        </div>
      ) : presets.length === 0 ? (
        <div className="glass rounded-3xl px-5 py-10 text-center text-sm text-muted-foreground">
          ยังไม่พบตารางซ้อมในหมวดนี้ ลองเปลี่ยนคำค้นหาหรือสร้างตารางแรกของคุณแล้วเปิดแชร์ได้เลย
        </div>
      ) : (
        <div className="space-y-3">
          {presets.map((preset) => {
            const totalSets = preset.items.reduce((s, i) => s + i.targetSets, 0);
            const arch =
              preset.focusTag !== 'general'
                ? getArchetypeMeta(preset.focusTag as PhysiqueGoal)
                : null;
            const isSaved = copiedId === preset.id;

            return (
              <div
                key={preset.id}
                className="glass min-w-0 space-y-3 rounded-3xl p-4"
              >
                <button
                  type="button"
                  onClick={() => setPreviewPreset(preset)}
                  className="flex w-full min-w-0 items-start gap-3 text-left"
                >
                  {arch ? (
                    <img
                      src={arch.imageUrl}
                      alt={arch.badgeLabel}
                      className="h-14 w-14 shrink-0 rounded-2xl object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-fill/10">
                      <Dumbbell className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {preset.isSystemCoach ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-bold text-brand">
                          <Sparkles className="h-3 w-3" />
                          โค้ชแนะนำ
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-fill/10 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                          โดย {preset.authorName}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-full bg-fill/[0.08] px-2 py-0.5 text-[11px] font-medium text-foreground/80">
                        {PRESET_LOCATION_LABELS[preset.locationTarget ?? 'all']}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] tabular-nums text-muted-foreground">
                        <Users className="h-3 w-3" />
                        {preset.cloneCount.toLocaleString('en-US')}
                      </span>
                    </div>

                    <h3 className="truncate text-base font-bold">{preset.title}</h3>
                    {preset.description && (
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {preset.description}
                      </p>
                    )}
                    <p className="text-xs font-semibold tabular-nums text-foreground/80">
                      {preset.items.length} ท่า · รวม {totalSets} เซต
                    </p>
                  </div>
                </button>

                {/* Preview pills of exercises */}
                <div className="no-scrollbar flex w-full min-w-0 gap-1.5 overflow-x-auto">
                  {preset.items.map((item) => (
                    <span
                      key={item.exerciseId}
                      className="shrink-0 rounded-full bg-fill/[0.06] px-2.5 py-1 text-[11px] tabular-nums text-muted-foreground"
                    >
                      {item.exerciseNameTh || item.exerciseName} ({item.targetSets}×
                      {item.targetRepsLabel})
                    </span>
                  ))}
                </div>

                <div className="flex gap-2 pt-0.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => void handleSaveToMyPresets(preset)}
                  >
                    {isSaved ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-500" />
                        บันทึกเข้าตารางฉันแล้ว
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-4 w-4" />
                        เก็บไว้ซ้อมประจำ
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="flex-1"
                    onClick={() => void handleStartNow(preset)}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    เริ่มซ้อมเลย
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Exercise Breakdown Modal */}
      <Dialog
        open={previewPreset !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewPreset(null);
        }}
      >
        <DialogContent className="max-h-[85dvh] overflow-y-auto overflow-x-hidden">
          {previewPreset && (
            <>
              <DialogHeader>
                <DialogTitle>{previewPreset.title}</DialogTitle>
              </DialogHeader>
              <div className="min-w-0 space-y-4">
                {previewPreset.description && (
                  <p className="text-sm text-muted-foreground">
                    {previewPreset.description}
                  </p>
                )}

                <div className="divide-y divide-fill/5 rounded-2xl bg-fill/[0.04] px-3.5">
                  {previewPreset.items.map((it, idx) => (
                    <div
                      key={it.exerciseId}
                      className="flex min-h-[58px] items-center justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {idx + 1}. {it.exerciseName}
                        </p>
                        {it.exerciseNameTh && (
                          <p className="truncate text-xs text-muted-foreground">
                            {it.exerciseNameTh}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 rounded-full bg-fill/10 px-2.5 py-1 text-xs font-bold tabular-nums">
                        {it.targetSets} เซต × {it.targetRepsLabel}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => void handleSaveToMyPresets(previewPreset)}
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    เก็บเข้าตารางของฉัน
                  </Button>
                  <Button
                    type="button"
                    className="flex-1"
                    onClick={() => void handleStartNow(previewPreset)}
                  >
                    <Play className="h-4 w-4 fill-current" />
                    เริ่มซ้อมเลย
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
