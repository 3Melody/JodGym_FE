import { useNavigate } from '@tanstack/react-router';
import {
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Dumbbell,
  Flame,
  Home,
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
  HOME_EQUIPMENT_OPTIONS,
  type HomeEquipmentItem,
  type PhysiqueGoal,
  type TrainingLocation,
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
  const [trainingLocation, setTrainingLocation] = useState<TrainingLocation>('gym');
  const [homeEquipment, setHomeEquipment] = useState<HomeEquipmentItem[]>([]);
  const [physiqueGoal, setPhysiqueGoal] = useState<PhysiqueGoal>('v_taper');
  const [adoptStarterPresets, setAdoptStarterPresets] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const cleanName = (profile.displayName ?? '').replace(/\s*\(.*\)\s*$/, '').trim();
    if (cleanName && cleanName !== 'นักเพาะกาย') {
      setDisplayName(cleanName);
    }
    if (profile.gender) setGender(profile.gender);
    if (profile.age) setAge(String(profile.age));
    if (profile.heightCm) setHeightCm(String(profile.heightCm));
    if (profile.bodyweightKg) setBodyweightKg(String(profile.bodyweightKg));
    if (profile.trainingDaysPerWeek) setTrainingDays(profile.trainingDaysPerWeek);
    if (profile.trainingLocation) setTrainingLocation(profile.trainingLocation);
    if (profile.homeEquipment) setHomeEquipment(profile.homeEquipment);
    if (profile.physiqueGoal) setPhysiqueGoal(profile.physiqueGoal);
  }, [profile]);

  const genderArchetypes = useMemo(() => getArchetypesByGender(gender), [gender]);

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
        trainingLocation,
        homeEquipment,
      }),
    [
      gender,
      age,
      heightCm,
      bodyweightKg,
      trainingDays,
      physiqueGoal,
      trainingLocation,
      homeEquipment,
    ],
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

  function toggleEquipment(id: HomeEquipmentItem) {
    setHomeEquipment((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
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
        trainingLocation,
        homeEquipment: trainingLocation === 'home' ? homeEquipment : [],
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
              ? 'ร่างกายและสถานที่ซ้อม'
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

      {/* Progress bar */}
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

      {/* STEP 1: Gender, Body Metrics, Location & Home Equipment */}
      {step === 1 && (
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-2">
                <Label>เพศสรีระ</Label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'male', label: 'ผู้ชาย', sub: 'V-Taper · ลีน · กล้ามชัด' },
                      { id: 'female', label: 'ผู้หญิง', sub: 'ปั้นก้นเอวคอด · ร่อง 11 · ฟิต' },
                    ] as const
                  ).map((item) => {
                    const active = gender === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectGender(item.id)}
                        className={`flex min-h-[72px] flex-col items-start justify-center rounded-2xl p-3.5 text-left transition-all ${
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
                <Label>ตั้งใจซ้อมสัปดาห์ละกี่วัน?</Label>
                <div className="grid grid-cols-5 gap-1.5">
                  {TRAINING_DAYS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setTrainingDays(d)}
                      className={`min-h-[46px] rounded-2xl text-sm font-bold tabular-nums transition-colors ${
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

              {/* Training Location: Gym vs Home */}
              <div className="space-y-2 pt-1">
                <Label>ปกติออกกำลังกายที่ไหน?</Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTrainingLocation('gym')}
                    className={`flex min-h-[78px] flex-col items-start justify-center gap-1 rounded-2xl p-3.5 text-left transition-all ${
                      trainingLocation === 'gym'
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'bg-fill/[0.06] text-foreground'
                    }`}
                  >
                    <Building2 className="h-5 w-5" />
                    <span className="text-sm font-bold">ที่ยิม</span>
                    <span
                      className={`text-[11px] ${
                        trainingLocation === 'gym'
                          ? 'text-primary-foreground/75'
                          : 'text-muted-foreground'
                      }`}
                    >
                      มีอุปกรณ์ครบทุกเครื่อง
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTrainingLocation('home')}
                    className={`flex min-h-[78px] flex-col items-start justify-center gap-1 rounded-2xl p-3.5 text-left transition-all ${
                      trainingLocation === 'home'
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'bg-fill/[0.06] text-foreground'
                    }`}
                  >
                    <Home className="h-5 w-5" />
                    <span className="text-sm font-bold">ที่บ้าน</span>
                    <span
                      className={`text-[11px] ${
                        trainingLocation === 'home'
                          ? 'text-primary-foreground/75'
                          : 'text-muted-foreground'
                      }`}
                    >
                      มือเปล่า หรือมีอุปกรณ์บางชิ้น
                    </span>
                  </button>
                </div>
              </div>

              {/* Home Equipment Selector */}
              {trainingLocation === 'home' && (
                <div className="space-y-2 rounded-2xl bg-fill/[0.04] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-xs font-bold">ที่บ้านมีอุปกรณ์อะไรอยู่แล้วบ้าง?</Label>
                    <span className="text-[11px] text-muted-foreground">
                      เลือกได้หลายชิ้น
                    </span>
                  </div>

                  {/* Quick "No Equipment" button */}
                  <button
                    type="button"
                    onClick={() => setHomeEquipment([])}
                    className={`flex min-h-[48px] w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition-colors ${
                      homeEquipment.length === 0
                        ? 'bg-brand text-white'
                        : 'bg-fill/[0.06] text-foreground'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold">ไม่มีอุปกรณ์เลย (มือเปล่า)</p>
                      <p
                        className={`text-[11px] ${
                          homeEquipment.length === 0
                            ? 'text-white/80'
                            : 'text-muted-foreground'
                        }`}
                      >
                        จัดเฉพาะท่า Bodyweight ใช้น้ำหนักตัวล้วน
                      </p>
                    </div>
                    {homeEquipment.length === 0 && (
                      <Check className="h-4 w-4 shrink-0" />
                    )}
                  </button>

                  <div className="space-y-1.5 pt-1">
                    {HOME_EQUIPMENT_OPTIONS.map((opt) => {
                      const active = homeEquipment.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleEquipment(opt.id)}
                          className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-left transition-colors ${
                            active
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-fill/[0.06] text-foreground'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold">{opt.label}</p>
                            <p
                              className={`truncate text-[11px] ${
                                active
                                  ? 'text-primary-foreground/75'
                                  : 'text-muted-foreground'
                              }`}
                            >
                              {opt.subtitle}
                            </p>
                          </div>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                              active
                                ? 'bg-brand text-white'
                                : 'border border-muted-foreground/30'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Button size="lg" className="w-full" onClick={() => setStep(2)}>
            ถัดไป: เลือกทรงหุ่นเป้าหมาย
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* STEP 2: Large, Crystal-Clear Physique Reference Cards */}
      {step === 2 && (
        <div className="space-y-4">
          <p className="px-1 text-sm text-muted-foreground">
            เลือกทรงหุ่นที่คุณอยากปั้น ระบบจะปรับสัดส่วนอาหารและจัดตาราง{' '}
            <strong className="text-foreground">
              {blueprint.locationSummaryLabel}
            </strong>{' '}
            ให้ตรงจุด
          </p>

          <div className="space-y-4">
            {genderArchetypes.map((arch) => {
              const selected = physiqueGoal === arch.id;
              return (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => setPhysiqueGoal(arch.id)}
                  className={`glass block w-full min-w-0 overflow-hidden rounded-3xl text-left transition-all ${
                    selected ? 'ring-2 ring-brand' : ''
                  }`}
                >
                  {/* Large bright studio portrait for crystal-clear muscle contours */}
                  <div className="relative h-72 w-full overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                    <img
                      src={arch.imageUrl}
                      alt={arch.title}
                      loading="eager"
                      className="h-full w-full object-cover object-top"
                    />
                    <div className="absolute left-3.5 top-3.5">
                      <span className="rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                        {arch.badgeLabel}
                      </span>
                    </div>
                    {selected && (
                      <div className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white shadow-lg">
                        <Check className="h-4 w-4" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 p-4">
                    <h3 className="text-lg font-bold leading-snug">{arch.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {arch.subtitle}
                    </p>
                    <p className="pt-1 text-xs font-semibold text-brand">
                      โฟกัส: {arch.focusMusclesLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <Button size="lg" className="w-full" onClick={() => setStep(3)}>
            ดูแผนแคลอรี่และตารางฝึกของคุณ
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
                className="h-16 w-16 shrink-0 rounded-2xl object-cover object-top ring-1 ring-white/20"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    {blueprint.locationSummaryLabel}
                  </span>
                </div>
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
                <h4 className="font-bold">ไกด์จากโค้ชสำหรับคุณ</h4>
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
                      จัดเฉพาะท่าที่ตรงกับ {blueprint.locationSummaryLabel}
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
