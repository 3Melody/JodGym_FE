import { useNavigate } from '@tanstack/react-router';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Dumbbell,
  Flame,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import {
  calculateCoachBlueprint,
  type Gender,
  getArchetypesByGender,
  type PhysiqueGoal,
} from '@/domain';
import {
  useActiveProfile,
  usePresetMutations,
  useUpdateProfileGoals,
} from '@/features/workout/hooks/useWorkoutQueries';

const TRAINING_DAYS = [2, 3, 4, 5, 6] as const;

export function CoachOnboardingScreen() {
  const navigate = useNavigate();
  const { data: profile } = useActiveProfile();
  const updateProfile = useUpdateProfileGoals();
  const { saveCoachStarters } = usePresetMutations();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [displayName, setDisplayName] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [age, setAge] = useState('25');
  const [heightCm, setHeightCm] = useState('172');
  const [bodyweightKg, setBodyweightKg] = useState('68');
  const [trainingDays, setTrainingDays] = useState<number>(4);
  const [physiqueGoal, setPhysiqueGoal] = useState<PhysiqueGoal>('v_taper');
  const [adoptStarterPresets, setAdoptStarterPresets] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const cleanName = (profile.displayName ?? '').replace(/\s*\(.*\)\s*$/, '').trim();
    if (cleanName && cleanName !== 'นักเพาะกาย') {
      setDisplayName(cleanName);
    }
    if (profile.gender) {
      setGender(profile.gender);
    }
    if (profile.age) setAge(String(profile.age));
    if (profile.heightCm) setHeightCm(String(profile.heightCm));
    if (profile.bodyweightKg) setBodyweightKg(String(profile.bodyweightKg));
    if (profile.trainingDaysPerWeek) setTrainingDays(profile.trainingDaysPerWeek);
    if (profile.physiqueGoal) {
      setPhysiqueGoal(profile.physiqueGoal);
    }
  }, [profile]);

  const genderArchetypes = useMemo(() => getArchetypesByGender(gender), [gender]);

  // Keep selected archetype aligned when switching Male <-> Female
  useEffect(() => {
    if (!genderArchetypes.some((a) => a.id === physiqueGoal)) {
      const first = genderArchetypes[0];
      if (first) setPhysiqueGoal(first.id);
    }
  }, [genderArchetypes, physiqueGoal]);

  const blueprint = useMemo(
    () =>
      calculateCoachBlueprint({
        gender,
        age: Number(age) || 25,
        heightCm: Number(heightCm) || (gender === 'male' ? 172 : 160),
        bodyweightKg: Number(bodyweightKg) || (gender === 'male' ? 68 : 54),
        trainingDaysPerWeek: trainingDays,
        physiqueGoal,
      }),
    [gender, age, heightCm, bodyweightKg, trainingDays, physiqueGoal],
  );

  function handleSelectGender(nextGender: Gender) {
    setGender(nextGender);
    if (nextGender === 'female' && heightCm === '172' && bodyweightKg === '68') {
      setHeightCm('162');
      setBodyweightKg('54');
    } else if (nextGender === 'male' && heightCm === '162' && bodyweightKg === '54') {
      setHeightCm('172');
      setBodyweightKg('68');
    }
  }

  async function handleFinishCoachSetup() {
    setSaving(true);
    try {
      const safeWeight = Math.min(250, Math.max(30, Number(bodyweightKg) || 65));
      const safeHeight = Math.min(230, Math.max(120, Number(heightCm) || 170));
      const safeAge = Math.min(90, Math.max(14, Math.round(Number(age) || 25)));

      await updateProfile.mutateAsync({
        displayName: displayName.trim() || profile?.displayName || 'นักเพาะกาย',
        goalType: blueprint.goalType,
        targetKcal: blueprint.targetKcal,
        targetProteinG: blueprint.targetProteinG,
        targetCarbsG: blueprint.targetCarbsG,
        targetFatG: blueprint.targetFatG,
        bodyweightKg: safeWeight,
        unitSystem: profile?.unitSystem ?? 'metric',
        defaultRestSeconds: profile?.defaultRestSeconds ?? 90,
        gender,
        age: safeAge,
        heightCm: safeHeight,
        trainingDaysPerWeek: trainingDays,
        physiqueGoal: blueprint.archetype.id,
        onboardingCompleted: true,
      });

      if (adoptStarterPresets && blueprint.starterPresets.length > 0) {
        await saveCoachStarters.mutateAsync(blueprint.starterPresets);
      }

      await navigate({ to: '/' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-w-0 space-y-5">
      {/* Header + Step Indicator */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="ย้อนกลับ"
          onClick={() => {
            if (step === 1) {
              void navigate({ to: '/' });
            } else {
              setStep((prev) => (prev === 3 ? 2 : 1));
            }
          }}
          className="glass flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <p className="text-xs font-semibold text-brand">
            โค้ชส่วนตัว · ขั้นตอน {step} / 3
          </p>
          <h2 className="truncate text-lg font-bold tracking-tight">
            {step === 1
              ? 'ข้อมูลร่างกายของคุณ'
              : step === 2
                ? 'เลือกทรงหุ่นที่ต้องการ'
                : 'แผนโภชนาการและตารางฝึก'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => void navigate({ to: '/' })}
          className="min-h-[44px] shrink-0 px-2 text-xs font-semibold text-muted-foreground"
        >
          ข้าม
        </button>
      </div>

      {/* Progress dots */}
      <div className="grid grid-cols-3 gap-1.5">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-colors ${
              idx <= step ? 'bg-brand' : 'bg-fill/10'
            }`}
          />
        ))}
      </div>

      {/* STEP 1: Gender & Body Metrics */}
      {step === 1 && (
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-2">
                <Label>เพศสรีระ (เพื่อคำนวณการเผาผลาญและทรงหุ่น)</Label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'male', label: 'ผู้ชาย', sub: 'เน้น V-Taper · ลีน · กล้ามชัด' },
                      { id: 'female', label: 'ผู้หญิง', sub: 'เน้นเอวคอดปั้นก้น · ร่อง 11 · ฟิต' },
                    ] as const
                  ).map((item) => {
                    const active = gender === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectGender(item.id)}
                        className={`flex min-h-[76px] flex-col items-start justify-center rounded-2xl p-3.5 text-left transition-all ${
                          active
                            ? 'bg-primary text-primary-foreground shadow-md'
                            : 'bg-fill/[0.06] text-foreground'
                        }`}
                      >
                        <span className="text-base font-bold">{item.label}</span>
                        <span
                          className={`mt-0.5 text-xs ${
                            active ? 'text-primary-foreground/75' : 'text-muted-foreground'
                          }`}
                        >
                          {item.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="coachName">ชื่อเล่น (ให้โค้ชเรียก)</Label>
                <Input
                  id="coachName"
                  placeholder="เช่น เจ, พลอย"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1.5">
                  <Label htmlFor="coachAge">อายุ (ปี)</Label>
                  <Input
                    id="coachAge"
                    type="number"
                    min={14}
                    max={90}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="coachHeight">ส่วนสูง (cm)</Label>
                  <Input
                    id="coachHeight"
                    type="number"
                    min={120}
                    max={230}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="coachWeight">น้ำหนัก (kg)</Label>
                  <Input
                    id="coachWeight"
                    type="number"
                    step="0.1"
                    min={30}
                    max={250}
                    value={bodyweightKg}
                    onChange={(e) => setBodyweightKg(e.target.value)}
                    className="tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>ตั้งใจเข้ายิมสัปดาห์ละกี่วัน?</Label>
                <div className="grid grid-cols-5 gap-1.5">
                  {TRAINING_DAYS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setTrainingDays(d)}
                      className={`min-h-[48px] rounded-2xl text-sm font-bold tabular-nums transition-colors ${
                        trainingDays === d
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-fill/[0.06] text-muted-foreground'
                      }`}
                    >
                      {d} วัน
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Button size="lg" className="w-full" onClick={() => setStep(2)}>
            ถัดไป: เลือกทรงหุ่นเป้าหมาย
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* STEP 2: Target Physique Selection with Studio Photos */}
      {step === 2 && (
        <div className="space-y-4">
          <p className="px-1 text-sm text-muted-foreground">
            เลือกทรงหุ่นที่คุณอยากปั้น ระบบจะปรับสัดส่วนแคลอรี่ โปรตีน และจัดตารางซ้อมประจำเดือนให้ตรงจุด
          </p>

          <div className="space-y-3">
            {genderArchetypes.map((arch) => {
              const selected = physiqueGoal === arch.id;
              return (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => setPhysiqueGoal(arch.id)}
                  className={`glass flex w-full min-w-0 items-stretch gap-3.5 overflow-hidden rounded-3xl p-3 text-left transition-all ${
                    selected ? 'ring-2 ring-brand' : ''
                  }`}
                >
                  <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-fill/10">
                    <img
                      src={arch.imageUrl}
                      alt={arch.title}
                      loading="eager"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-[11px] font-bold text-brand">
                          {arch.badgeLabel}
                        </span>
                        {selected && (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold leading-snug">{arch.title}</h3>
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {arch.subtitle}
                      </p>
                    </div>

                    <p className="truncate pt-1 text-[11px] font-semibold text-foreground/80">
                      โฟกัส: {arch.focusMusclesLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <Button size="lg" className="w-full" onClick={() => setStep(3)}>
            ดูแผนแคลอรี่และไกด์ของคุณ
            <Sparkles className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* STEP 3: Personalized Coach Blueprint & System Guide */}
      {step === 3 && (
        <div className="space-y-4">
          {/* Dark Textured Banking Hero Card */}
          <div
            className="relative overflow-hidden rounded-3xl p-5 text-white shadow-lg"
            style={{
              backgroundImage:
                'radial-gradient(75% 65% at 100% 0%, rgba(255,92,0,0.26), transparent 70%), repeating-linear-gradient(135deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 7px), linear-gradient(150deg, #2A2A30, #0B0B0D)',
            }}
          >
            <div className="flex items-center gap-3.5">
              <img
                src={blueprint.archetype.imageUrl}
                alt={blueprint.archetype.title}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover object-top ring-1 ring-white/15"
              />
              <div className="min-w-0 flex-1">
                <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  แผนเป้าหมายของคุณ
                </span>
                <h3 className="mt-1 truncate text-lg font-bold">
                  {blueprint.archetype.title}
                </h3>
                <p className="text-xs tabular-nums text-white/70">
                  เผาผลาญพื้นฐาน {blueprint.bmrKcal.toLocaleString('en-US')} · ใช้จริง{' '}
                  {blueprint.tdeeKcal.toLocaleString('en-US')} kcal
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-4">
              <div>
                <p className="flex items-center gap-1 text-xs text-white/70">
                  <Flame className="h-3.5 w-3.5 text-brand" />
                  ควรกินต่อวัน
                </p>
                <p className="mt-0.5 text-4xl font-bold tracking-tight tabular-nums">
                  {blueprint.targetKcal.toLocaleString('en-US')}
                  <span className="ml-1.5 text-sm font-medium text-white/60">kcal</span>
                </p>
              </div>
              <div className="text-right">
                <p className="flex items-center justify-end gap-1 text-xs text-white/70">
                  <Droplets className="h-3.5 w-3.5 text-sky-400" />
                  ดื่มน้ำต่อวัน
                </p>
                <p className="mt-0.5 text-xl font-bold tabular-nums">
                  {blueprint.waterLiters}{' '}
                  <span className="text-xs font-medium text-white/60">ลิตร</span>
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/[0.08] p-3 text-center">
              <div>
                <p className="text-[11px] text-white/65">โปรตีน</p>
                <p className="text-base font-bold tabular-nums">
                  {blueprint.targetProteinG}g
                </p>
              </div>
              <div className="border-x border-white/10">
                <p className="text-[11px] text-white/65">คาร์บ</p>
                <p className="text-base font-bold tabular-nums">
                  {blueprint.targetCarbsG}g
                </p>
              </div>
              <div>
                <p className="text-[11px] text-white/65">ไขมันดี</p>
                <p className="text-base font-bold tabular-nums">
                  {blueprint.targetFatG}g
                </p>
              </div>
            </div>
          </div>

          {/* Coach System Guide */}
          <Card>
            <CardContent className="space-y-3 p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-brand" />
                <h4 className="font-bold">ไกด์จากโค้ชสำหรับหุ่นนี้</h4>
              </div>
              <ul className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                {blueprint.systemGuideBullets.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Starter Monthly Presets */}
          {blueprint.starterPresets.length > 0 && (
            <Card>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-bold">ตารางซ้อมประจำเดือนแนะนำ</h4>
                    <p className="text-xs text-muted-foreground">
                      บันทึกไว้กดซ้อมซ้ำได้ทุกสัปดาห์ตลอดทั้งเดือน
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={adoptStarterPresets}
                    onClick={() => setAdoptStarterPresets((v) => !v)}
                    className={`flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors ${
                      adoptStarterPresets ? 'bg-brand' : 'bg-fill/15'
                    }`}
                  >
                    <span
                      className={`h-6 w-6 rounded-full bg-white shadow transition-transform ${
                        adoptStarterPresets ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="divide-y divide-fill/5 rounded-2xl bg-fill/[0.04] px-3.5">
                  {blueprint.starterPresets.map((tpl) => (
                    <div
                      key={tpl.title}
                      className="flex min-h-[56px] items-center gap-3 py-2.5"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-fill/10">
                        <Dumbbell className="h-4 w-4 text-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{tpl.title}</p>
                        <p className="text-xs tabular-nums text-muted-foreground">
                          {tpl.items.length} ท่า ·{' '}
                          {tpl.items.reduce((acc, i) => acc + i.targetSets, 0)} เซต
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Button
            size="lg"
            className="w-full"
            disabled={saving}
            onClick={() => void handleFinishCoachSetup()}
          >
            {saving ? 'กำลังบันทึกแผน...' : 'เริ่มใช้แผนนี้เลย'}
          </Button>
        </div>
      )}
    </div>
  );
}
