import type {
  PresetLocationTarget,
  WorkoutPreset,
  WorkoutPresetItem,
} from '../schemas/preset.schema';
import type {
  Gender,
  GoalType,
  HomeEquipmentItem,
  PhysiqueGoal,
  TrainingLocation,
} from '../schemas/profile.schema';

export interface HomeEquipmentOption {
  id: HomeEquipmentItem;
  label: string;
  subtitle: string;
}

export const HOME_EQUIPMENT_OPTIONS: readonly HomeEquipmentOption[] = [
  { id: 'dumbbell', label: 'ดัมเบล', subtitle: 'คู่เดียวปรับน้ำหนักได้หรือคงที่' },
  { id: 'band', label: 'ยางยืดออกกำลังกาย', subtitle: 'ใช้ดึงหลัง ไหล่ และปั้นก้น' },
  { id: 'pullup_bar', label: 'บาร์โหน', subtitle: 'ติดประตูหรือตั้งพื้น' },
  { id: 'barbell', label: 'บาร์เบล / แผ่นน้ำหนัก', subtitle: 'สำหรับท่าหนักที่บ้าน' },
  { id: 'bench', label: 'ม้านั่งปรับระดับ', subtitle: 'ใช้นอนดันอกและรองแขน' },
] as const;

export const PRESET_LOCATION_LABELS: Record<PresetLocationTarget, string> = {
  all: 'ทุกที่',
  gym: 'ที่ยิม',
  home_bodyweight: 'ที่บ้าน (มือเปล่า)',
  home_equipped: 'ที่บ้าน (มีอุปกรณ์)',
};

export interface PhysiqueArchetypeMeta {
  id: PhysiqueGoal;
  gender: Gender;
  title: string;
  badgeLabel: string;
  subtitle: string;
  imageUrl: string;
  focusMusclesLabel: string;
  trainingTip: string;
  nutritionTip: string;
}

export const PHYSIQUE_ARCHETYPES: readonly PhysiqueArchetypeMeta[] = [
  // --- MALE ---
  {
    id: 'v_taper',
    gender: 'male',
    title: 'หุ่น V-Taper ไหล่กว้างเอวสอบ',
    badgeLabel: 'V-Taper',
    subtitle: 'เน้นไหล่ข้าง อกบน และปีกหลังผายกว้าง รับกับช่วงเอวกระชับสมส่วน',
    imageUrl: '/images/physiques/v_taper.jpg',
    focusMusclesLabel: 'ไหล่ข้าง · ปีกหลัง · อกส่วนบน',
    trainingTip:
      'เน้นเพิ่มน้ำหนักและจำนวนครั้งในท่ายกไหล่ข้าง (Lateral Raise), ดึงปีกหลัง (Lat Pulldown) และดันอกบน 2 รอบต่อสัปดาห์',
    nutritionTip:
      'กินโปรตีนให้ถึงเป้าทุกวันเพื่อสร้างทรงไหล่และปีกหลัง โดยคุมแคลอรี่ให้พอดีไม่ให้ไขมันสะสมรอบเอว',
  },
  {
    id: 'lean_defined',
    gender: 'male',
    title: 'หุ่นลีนชัด ซิกแพคคม',
    badgeLabel: 'Lean & Defined',
    subtitle: 'รีดไขมันส่วนเกินให้ลายกล้ามเนื้อและหน้าท้องคมชัด คล่องตัวตลอดปี',
    imageUrl: '/images/physiques/lean_defined.jpg',
    focusMusclesLabel: 'แกนกลางท้อง · ท่าหลักทั่วตัว',
    trainingTip:
      'รักษาน้ำหนักยกในท่าหลักไม่ให้ตก เพื่อส่งสัญญาณให้ร่างกายเก็บกล้ามเนื้อไว้และดึงไขมันออกมาใช้',
    nutritionTip:
      'คุมแคลอรี่ติดลบเล็กน้อยแบบไม่หักโหม และดันโปรตีนสูงขึ้นเพื่อล็อกมวลกล้ามเนื้อไม่ให้หายช่วงลีน',
  },
  {
    id: 'muscle_mass',
    gender: 'male',
    title: 'หุ่นหนาแน่น กล้ามชัดเต็มตัว',
    badgeLabel: 'Muscle & Mass',
    subtitle: 'เพิ่มขนาดมวลกล้ามเนื้อและความแข็งแรงเต็มทรง อก แขน ขา แน่นสมดุล',
    imageUrl: '/images/physiques/muscle_mass.jpg',
    focusMusclesLabel: 'อก · หลัง · ไหล่ · ต้นขา',
    trainingTip:
      'โฟกัสท่าหลัก (Bench, Row, Squat, Press) พักระหว่างเซต 90-120 วินาที และขยับน้ำหนักหรือจำนวนครั้งขึ้นทุกสัปดาห์',
    nutritionTip:
      'กินพลังงานเกินเผาผลาญเล็กน้อย (+250-300 kcal) เน้นคาร์บคุณภาพก่อนและหลังซ้อมเพื่อเติมแรงยก',
  },

  // --- FEMALE ---
  {
    id: 'hourglass_glutes',
    gender: 'female',
    title: 'หุ่นนาฬิกาทราย ปั้นก้นกลมสวย',
    badgeLabel: 'Hourglass & Glutes',
    subtitle: 'ปั้นสะโพกและก้นกลมกระชับ พร้อมแผ่นหลังและไหล่ลีนขับให้เอวดูคอด',
    imageUrl: '/images/physiques/hourglass_glutes.jpg',
    focusMusclesLabel: 'สะโพกและก้น · แฮมสตริง · แผ่นหลัง',
    trainingTip:
      'เน้นท่า Hip Thrust และ RDL สัปดาห์ละ 2 วัน คู่กับท่าดึงหลังส่วนบนเพื่อให้สัดส่วนบน-ล่างรับกันเป็นทรงนาฬิกาทราย',
    nutritionTip:
      'อย่ากลัวการกินโปรตีนและคาร์บพอเหมาะ เพราะกล้ามเนื้อก้นต้องใช้พลังงานและโปรตีนในการสร้างทรงให้เฟิร์มเด้ง',
  },
  {
    id: 'lean_toned',
    gender: 'female',
    title: 'หุ่นลีนกระชับ ร่อง 11 ชัด',
    badgeLabel: 'Lean & Toned',
    subtitle: 'ลดไขมันสะสม แขนขาเรียวเฟิร์ม หน้าท้องแบนกระชับเห็นร่อง 11 สุขภาพดี',
    imageUrl: '/images/physiques/lean_toned.jpg',
    focusMusclesLabel: 'หน้าท้องร่อง 11 · ขาและแขนกระชับ',
    trainingTip:
      'ใช้เวทเทรนนิ่งช่วง 12-15 ครั้งต่อเซต ควบคู่ท่าแกนกลางหน้าท้อง ช่วยให้ผิวและกล้ามเนื้อเฟิร์มไม่ย้วยเวลาลดน้ำหนัก',
    nutritionTip:
      'ลดแคลอรี่ลงแบบพอดี ไม่ต้องอดอาหาร เน้นโปรตีนอิ่มนานและดื่มน้ำให้ครบเป้าเพื่อลดอาการบวมน้ำ',
  },
  {
    id: 'athletic_fit',
    gender: 'female',
    title: 'หุ่นสปอร์ต แข็งแรงสมส่วน',
    badgeLabel: 'Athletic Fit',
    subtitle: 'ฟิตเฟิร์มทั้งตัว พลังงานเต็มเปี่ยม บุคลิกมั่นใจคล่องแคล่วในทุกกิจกรรม',
    imageUrl: '/images/physiques/athletic_fit.jpg',
    focusMusclesLabel: 'สมดุลทั่วตัว · แกนกลางแข็งแรง',
    trainingTip:
      'ซ้อมแบบทั่วตัว (Full-Body) สัปดาห์ละ 3-4 วัน ใช้ตารางเดิมต่อเนื่องตลอดเดือนเพื่อวัดพัฒนาการความแข็งแรงได้ชัดเจน',
    nutritionTip:
      'ทานพลังงานสมดุลเท่าที่ใช้จริง เน้นสารอาหารครบทั้งโปรตีน คาร์บเชิงซ้อน และไขมันดีเพื่อสมดุลฮอร์โมน',
  },
] as const;

export function getArchetypesByGender(gender: Gender): PhysiqueArchetypeMeta[] {
  return PHYSIQUE_ARCHETYPES.filter((item) => item.gender === gender);
}

export function getArchetypeMeta(goal: PhysiqueGoal | null | undefined): PhysiqueArchetypeMeta | null {
  if (!goal) return null;
  return PHYSIQUE_ARCHETYPES.find((item) => item.id === goal) ?? null;
}

export interface CoachAssessmentInput {
  gender: Gender;
  age: number;
  heightCm: number;
  bodyweightKg: number;
  trainingDaysPerWeek: number;
  physiqueGoal: PhysiqueGoal;
  trainingLocation?: TrainingLocation;
  homeEquipment?: readonly HomeEquipmentItem[];
}

export interface StarterPresetTemplate {
  title: string;
  description: string;
  focusTag: PhysiqueGoal;
  genderTarget: Gender;
  locationTarget: PresetLocationTarget;
  items: WorkoutPresetItem[];
}

export interface CoachBlueprint {
  archetype: PhysiqueArchetypeMeta;
  goalType: GoalType;
  trainingLocation: TrainingLocation;
  homeEquipment: HomeEquipmentItem[];
  locationSummaryLabel: string;
  bmrKcal: number;
  tdeeKcal: number;
  targetKcal: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatG: number;
  waterLiters: number;
  bmi: number;
  systemGuideBullets: string[];
  starterPresets: StarterPresetTemplate[];
}

function activityMultiplierForDays(days: number): number {
  if (days <= 1) return 1.3;
  if (days === 2) return 1.375;
  if (days === 3) return 1.465;
  if (days === 4) return 1.55;
  if (days === 5) return 1.65;
  return 1.725;
}

const COACH_ID = '00000000-0000-4000-8000-00000000c0ac';
const SEED_ISO = '2026-01-01T00:00:00.000Z';

export const OFFICIAL_COACH_PRESETS_LOCAL: readonly WorkoutPreset[] = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'V-Taper วัน A: อกบน & ไหล่กว้าง',
    description: 'เน้นเพิ่มความกว้างหัวไหล่ด้านข้างและอกส่วนบน ให้ช่วงบนดูผายรับกับเอว',
    focusTag: 'v_taper',
    genderTarget: 'male',
    locationTarget: 'gym',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 148,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000002',
        exerciseName: 'Incline Dumbbell Bench Press',
        exerciseNameTh: 'อินไคลน์ดัมเบลเพรส (อกบน)',
        muscleGroup: 'chest',
        equipmentType: 'dumbbell',
        targetSets: 4,
        targetRepsLabel: '8-12',
        defaultReps: 10,
        restSeconds: 90,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000010',
        exerciseName: 'Seated Dumbbell Shoulder Press',
        exerciseNameTh: 'ดัมเบลโชลเดอร์เพรสท่านั่ง (ดันไหล่)',
        muscleGroup: 'shoulders',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '8-12',
        defaultReps: 10,
        restSeconds: 90,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000011',
        exerciseName: 'Dumbbell Lateral Raise',
        exerciseNameTh: 'ดัมเบลแลทเทอรัลเรส (ยกไหล่ข้าง)',
        muscleGroup: 'shoulders',
        equipmentType: 'dumbbell',
        targetSets: 4,
        targetRepsLabel: '12-15',
        defaultReps: 15,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000005',
        exerciseName: 'Cable Chest Fly',
        exerciseNameTh: 'เคเบิลฟลาย (หนีบอก)',
        muscleGroup: 'chest',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000013',
        exerciseName: 'Cable Triceps Pushdown',
        exerciseNameTh: 'เคเบิลไทรเซปพุชดาวน์ (กดสายหลังแขน)',
        muscleGroup: 'triceps',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '10-15',
        defaultReps: 12,
        restSeconds: 60,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'V-Taper วัน B: ปีกหลังกว้าง & หน้าแขน',
    description: 'สร้างทรงหลังรูปตัว V ด้วยท่าดึงมุมกว้าง เก็บรายละเอียดไหล่หลังและแขน',
    focusTag: 'v_taper',
    genderTarget: 'male',
    locationTarget: 'gym',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 132,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000016',
        exerciseName: 'Lat Pulldown',
        exerciseNameTh: 'แลทพุลดาวน์ (ดึงสลิงปีกหลัง)',
        muscleGroup: 'back',
        equipmentType: 'cable',
        targetSets: 4,
        targetRepsLabel: '8-12',
        defaultReps: 10,
        restSeconds: 90,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000020',
        exerciseName: 'Chest-Supported Machine Row',
        exerciseNameTh: 'เครื่องโรว์มีเบาะพักอก',
        muscleGroup: 'back',
        equipmentType: 'machine',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 10,
        restSeconds: 90,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000021',
        exerciseName: 'Cable Face Pull',
        exerciseNameTh: 'เคเบิลเฟซพุล (ดึงเชือกเข้าหาหน้า/ไหล่หลัง)',
        muscleGroup: 'shoulders',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 15,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000023',
        exerciseName: 'Incline Dumbbell Curl',
        exerciseNameTh: 'อินไคลน์ดัมเบลเคิร์ล (พับแขนบนเบาะเอียง)',
        muscleGroup: 'biceps',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 12,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000033',
        exerciseName: 'Hanging Leg Raise',
        exerciseNameTh: 'โหนบาร์ยกขา (บริหารหน้าท้อง)',
        muscleGroup: 'core',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 60,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'Lean & Defined: รีดไขมันรักษากล้ามเนื้อ',
    description: 'ตาราง Compound ผสมแกนกลางท้อง เผาผลาญพลังงานสูงและรักษามวลกล้ามเนื้อช่วงลีน',
    focusTag: 'lean_defined',
    genderTarget: 'male',
    locationTarget: 'gym',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 119,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000001',
        exerciseName: 'Barbell Bench Press',
        exerciseNameTh: 'เบนช์เพรสบาร์เบล (อกกลาง)',
        muscleGroup: 'chest',
        equipmentType: 'barbell',
        targetSets: 3,
        targetRepsLabel: '8-10',
        defaultReps: 8,
        restSeconds: 90,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000015',
        exerciseName: 'Pull-Up',
        exerciseNameTh: 'ดึงข้อ (พุลอัพ)',
        muscleGroup: 'back',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '6-12',
        defaultReps: 8,
        restSeconds: 90,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000026',
        exerciseName: 'Leg Press',
        exerciseNameTh: 'เครื่องเลกเพรส (ถีบขา)',
        muscleGroup: 'quads',
        equipmentType: 'machine',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 10,
        restSeconds: 90,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000012',
        exerciseName: 'Cable Lateral Raise',
        exerciseNameTh: 'เคเบิลแลทเทอรัลเรส (ดึงสายไหล่ข้าง)',
        muscleGroup: 'shoulders',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 15,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000034',
        exerciseName: 'Cable Crunch',
        exerciseNameTh: 'เคเบิลครันช์ (คุกเข่าก้มดึงเชือกหน้าท้อง)',
        muscleGroup: 'core',
        equipmentType: 'cable',
        targetSets: 4,
        targetRepsLabel: '12-15',
        defaultReps: 15,
        restSeconds: 60,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000004',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'Muscle & Mass: อัดมวลกล้ามช่วงบนแน่นเต็มตัว',
    description: 'เน้นท่าหลักสร้างแรงบวก Progressive Overload เพื่อเพิ่มความหนาอก หลัง และแขน',
    focusTag: 'muscle_mass',
    genderTarget: 'male',
    locationTarget: 'gym',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 97,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000001',
        exerciseName: 'Barbell Bench Press',
        exerciseNameTh: 'เบนช์เพรสบาร์เบล (อกกลาง)',
        muscleGroup: 'chest',
        equipmentType: 'barbell',
        targetSets: 4,
        targetRepsLabel: '6-10',
        defaultReps: 8,
        restSeconds: 120,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000017',
        exerciseName: 'Barbell Bent-Over Row',
        exerciseNameTh: 'บาร์เบลโรว์ (ก้มดึงบาร์เข้าหาตัว)',
        muscleGroup: 'back',
        equipmentType: 'barbell',
        targetSets: 4,
        targetRepsLabel: '8-10',
        defaultReps: 8,
        restSeconds: 120,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000009',
        exerciseName: 'Barbell Overhead Press',
        exerciseNameTh: 'โอเวอร์เฮดเพรสบาร์เบล (ดันไหล่ท่ายืน)',
        muscleGroup: 'shoulders',
        equipmentType: 'barbell',
        targetSets: 3,
        targetRepsLabel: '6-10',
        defaultReps: 8,
        restSeconds: 120,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000022',
        exerciseName: 'Barbell Biceps Curl',
        exerciseNameTh: 'บาร์เบลเคิร์ล (พับแขนหน้าแขน)',
        muscleGroup: 'biceps',
        equipmentType: 'barbell',
        targetSets: 3,
        targetRepsLabel: '8-12',
        defaultReps: 10,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000014',
        exerciseName: 'Overhead Cable Triceps Extension',
        exerciseNameTh: 'เคเบิลไทรเซปข้ามศีรษะ (ยืดหลังแขนมัดยาว)',
        muscleGroup: 'triceps',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 10,
        restSeconds: 75,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000005',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'Hourglass วัน A: ปั้นก้นกลมเด้ง & สะโพกสวย',
    description: 'โฟกัสก้นและแฮมสตริงโดยตรงด้วยท่าหลักปั้นทรงนาฬิกาทรายโดยไม่เน้นต้นขาหน้าโต',
    focusTag: 'hourglass_glutes',
    genderTarget: 'female',
    locationTarget: 'gym',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 184,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000031',
        exerciseName: 'Barbell Hip Thrust',
        exerciseNameTh: 'บาร์เบลฮิปทรัสต์ (ดันสะโพกเน้นก้น)',
        muscleGroup: 'glutes',
        equipmentType: 'barbell',
        targetSets: 4,
        targetRepsLabel: '8-12',
        defaultReps: 10,
        restSeconds: 90,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000029',
        exerciseName: 'Barbell Romanian Deadlift (RDL)',
        exerciseNameTh: 'โรมาเนียนเดดลิฟต์ (RDL เน้นแฮมสตริง/ก้น)',
        muscleGroup: 'hamstrings',
        equipmentType: 'barbell',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 10,
        restSeconds: 90,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000027',
        exerciseName: 'Bulgarian Split Squat',
        exerciseNameTh: 'บัลแกเรียนสปลิทสควอท (ย่อขาข้างเดียว)',
        muscleGroup: 'quads',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 10,
        restSeconds: 90,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000030',
        exerciseName: 'Seated Leg Curl',
        exerciseNameTh: 'เครื่องเลกเคิร์ลท่านั่ง (พับขาหลัง)',
        muscleGroup: 'hamstrings',
        equipmentType: 'machine',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 60,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000006',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'Hourglass วัน B: หลังลีน & ไหล่สวยขับเอวคอด',
    description: 'กระชับแผ่นหลังและหัวไหล่ให้บุคลิกสง่า ช่วยให้ช่วงเอวดูคอดเล็กลงอย่างเป็นธรรมชาติ',
    focusTag: 'hourglass_glutes',
    genderTarget: 'female',
    locationTarget: 'gym',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 156,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000016',
        exerciseName: 'Lat Pulldown',
        exerciseNameTh: 'แลทพุลดาวน์ (ดึงสลิงปีกหลัง)',
        muscleGroup: 'back',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 12,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000018',
        exerciseName: 'Seated Cable Row',
        exerciseNameTh: 'ซีทเต็ดเคเบิลโรว์ (นั่งดึงสายเข้าลำตัว)',
        muscleGroup: 'back',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000011',
        exerciseName: 'Dumbbell Lateral Raise',
        exerciseNameTh: 'ดัมเบลแลทเทอรัลเรส (ยกไหล่ข้าง)',
        muscleGroup: 'shoulders',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 15,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000013',
        exerciseName: 'Cable Triceps Pushdown',
        exerciseNameTh: 'เคเบิลไทรเซปพุชดาวน์ (กดสายหลังแขน)',
        muscleGroup: 'triceps',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 15,
        restSeconds: 60,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000007',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'Lean & Toned: หุ่นลีนกระชับ ร่อง 11 ชัด',
    description: 'บริหารทั่วตัวแบบกระชับสัดส่วน แขนขาเรียวเฟิร์ม พร้อมเน้นร่องหน้าท้อง',
    focusTag: 'lean_toned',
    genderTarget: 'female',
    locationTarget: 'gym',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 163,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000031',
        exerciseName: 'Barbell Hip Thrust',
        exerciseNameTh: 'บาร์เบลฮิปทรัสต์ (ดันสะโพกเน้นก้น)',
        muscleGroup: 'glutes',
        equipmentType: 'barbell',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000016',
        exerciseName: 'Lat Pulldown',
        exerciseNameTh: 'แลทพุลดาวน์ (ดึงสลิงปีกหลัง)',
        muscleGroup: 'back',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000004',
        exerciseName: 'Machine Chest Press',
        exerciseNameTh: 'เครื่องเชสต์เพรส (ดันอก)',
        muscleGroup: 'chest',
        equipmentType: 'machine',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000034',
        exerciseName: 'Cable Crunch',
        exerciseNameTh: 'เคเบิลครันช์ (คุกเข่าก้มดึงเชือกหน้าท้อง)',
        muscleGroup: 'core',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '15-20',
        defaultReps: 15,
        restSeconds: 60,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000008',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'Athletic Fit: ฟิตแข็งแรงสมส่วนทั้งตัว',
    description: 'ตาราง Full-Body สมดุลทั้งช่วงล่าง ช่วงบน และแกนกลาง เล่นซ้ำได้สัปดาห์ละ 3 วันตลอดเดือน',
    focusTag: 'athletic_fit',
    genderTarget: 'female',
    locationTarget: 'gym',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 112,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000026',
        exerciseName: 'Leg Press',
        exerciseNameTh: 'เครื่องเลกเพรส (ถีบขา)',
        muscleGroup: 'quads',
        equipmentType: 'machine',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 12,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000029',
        exerciseName: 'Barbell Romanian Deadlift (RDL)',
        exerciseNameTh: 'โรมาเนียนเดดลิฟต์ (RDL เน้นแฮมสตริง/ก้น)',
        muscleGroup: 'hamstrings',
        equipmentType: 'barbell',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 10,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000018',
        exerciseName: 'Seated Cable Row',
        exerciseNameTh: 'ซีทเต็ดเคเบิลโรว์ (นั่งดึงสายเข้าลำตัว)',
        muscleGroup: 'back',
        equipmentType: 'cable',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 12,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000010',
        exerciseName: 'Seated Dumbbell Shoulder Press',
        exerciseNameTh: 'ดัมเบลโชลเดอร์เพรสท่านั่ง (ดันไหล่)',
        muscleGroup: 'shoulders',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 10,
        restSeconds: 75,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  // --- HOME WORKOUT OFFICIAL PRESETS (มือเปล่า & มีอุปกรณ์ที่บ้าน) ---
  {
    id: '10000000-0000-4000-8000-000000000009',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'ซ้อมที่บ้าน (มือเปล่า): V-Taper & ลีนชัดไม่ง้ออุปกรณ์',
    description: 'ปั้นไหล่ อก ปีกหลัง และหน้าท้องที่บ้านด้วยน้ำหนักตัวล้วนและผ้าขนหนู 1 ผืน',
    focusTag: 'v_taper',
    genderTarget: 'male',
    locationTarget: 'home_bodyweight',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 141,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000039',
        exerciseName: 'Pike Push-Up',
        exerciseNameTh: 'วิดพื้นยกสะโพกสูง (ปั้นหัวไหล่มือเปล่า)',
        muscleGroup: 'shoulders',
        equipmentType: 'bodyweight',
        targetSets: 4,
        targetRepsLabel: '8-15',
        defaultReps: 10,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000041',
        exerciseName: 'Wide Grip Push-Up',
        exerciseNameTh: 'วิดพื้นกางแขนกว้าง (เน้นอกและไหล่)',
        muscleGroup: 'chest',
        equipmentType: 'bodyweight',
        targetSets: 4,
        targetRepsLabel: '12-20',
        defaultReps: 15,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000043',
        exerciseName: 'Prone Towel Lat Pull',
        exerciseNameTh: 'นอนคว่ำดึงผ้าขนหนูเกร็งปีกหลัง (สร้างทรง V มือเปล่า)',
        muscleGroup: 'back',
        equipmentType: 'bodyweight',
        targetSets: 4,
        targetRepsLabel: '15-20',
        defaultReps: 15,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000040',
        exerciseName: 'Diamond Push-Up',
        exerciseNameTh: 'วิดพื้นมือชิด (เน้นหลังแขนและอกใน)',
        muscleGroup: 'triceps',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '8-15',
        defaultReps: 10,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000045',
        exerciseName: 'Bicycle Crunch',
        exerciseNameTh: 'ปั่นจักรยานอากาศ (เน้นซิกแพค & ร่อง 11)',
        muscleGroup: 'core',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '15-20',
        defaultReps: 20,
        restSeconds: 45,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000010',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'ซ้อมที่บ้าน (มือเปล่า): ปั้นก้นเด้ง & ร่อง 11 ไม่ใช้อุปกรณ์',
    description: 'ตารางปั้นสะโพก ขาเรียว และร่องหน้าท้องที่บ้าน ทำบนเสื่อโยคะผืนเดียวได้เลย',
    focusTag: 'hourglass_glutes',
    genderTarget: 'female',
    locationTarget: 'home_bodyweight',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 176,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000037',
        exerciseName: 'Single-Leg Glute Bridge',
        exerciseNameTh: 'ดันสะโพกขาเดียว (ปั้นก้นเข้มข้นที่บ้าน)',
        muscleGroup: 'glutes',
        equipmentType: 'bodyweight',
        targetSets: 4,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000036',
        exerciseName: 'Glute Bridge',
        exerciseNameTh: 'บริดจ์ดันสะโพกนอนพื้น (ปั้นก้นมือเปล่า)',
        muscleGroup: 'glutes',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '15-20',
        defaultReps: 20,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000038',
        exerciseName: 'Reverse Lunge',
        exerciseNameTh: 'ก้าวถอยย่อขา (รีเวิร์สลันจ์กระชับขา-ก้น)',
        muscleGroup: 'quads',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000042',
        exerciseName: 'Superman Back Squeeze',
        exerciseNameTh: 'นอนคว่ำยกอกบีบสะบัก (บริหารหลังมือเปล่า)',
        muscleGroup: 'back',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '15-20',
        defaultReps: 15,
        restSeconds: 45,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000045',
        exerciseName: 'Bicycle Crunch',
        exerciseNameTh: 'ปั่นจักรยานอากาศ (เน้นซิกแพค & ร่อง 11)',
        muscleGroup: 'core',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '15-20',
        defaultReps: 20,
        restSeconds: 45,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000011',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'ซ้อมที่บ้าน (มีดัมเบล): V-Taper ไหล่กว้าง & อกแน่น',
    description: 'ใช้แค่ดัมเบล 1 คู่ที่บ้าน ปั้นหัวไหล่ด้านข้าง อก และปีกหลังได้ครบโดยไม่ต้องมีม้านั่ง',
    focusTag: 'v_taper',
    genderTarget: 'male',
    locationTarget: 'home_equipped',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 129,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000010',
        exerciseName: 'Seated Dumbbell Shoulder Press',
        exerciseNameTh: 'ดัมเบลโชลเดอร์เพรส (ดันไหล่)',
        muscleGroup: 'shoulders',
        equipmentType: 'dumbbell',
        targetSets: 4,
        targetRepsLabel: '8-12',
        defaultReps: 10,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000011',
        exerciseName: 'Dumbbell Lateral Raise',
        exerciseNameTh: 'ดัมเบลแลทเทอรัลเรส (ยกไหล่ข้าง)',
        muscleGroup: 'shoulders',
        equipmentType: 'dumbbell',
        targetSets: 4,
        targetRepsLabel: '12-15',
        defaultReps: 15,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000050',
        exerciseName: 'Dumbbell Floor Press',
        exerciseNameTh: 'นอนพื้นดันดัมเบลบริหารอก (ไม่ต้องมีม้านั่ง)',
        muscleGroup: 'chest',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 12,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000019',
        exerciseName: 'One-Arm Dumbbell Row',
        exerciseNameTh: 'ดัมเบลโรว์แขนเดียว',
        muscleGroup: 'back',
        equipmentType: 'dumbbell',
        targetSets: 4,
        targetRepsLabel: '10-12',
        defaultReps: 12,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000024',
        exerciseName: 'Dumbbell Hammer Curl',
        exerciseNameTh: 'แฮมเมอร์เคิร์ล (พับแขนจับดัมเบลแนวตั้ง)',
        muscleGroup: 'biceps',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 12,
        restSeconds: 60,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000012',
    userId: COACH_ID,
    authorName: 'โค้ช JodGym',
    title: 'ซ้อมที่บ้าน (มีดัมเบล): ปั้นก้นกลม & หลังลีนเอวคอด',
    description: 'ใช้ดัมเบลคู่เดียวที่บ้าน ปั้นสะโพก แฮมสตริง และกระชับแผ่นหลังครบจบ',
    focusTag: 'hourglass_glutes',
    genderTarget: 'female',
    locationTarget: 'home_equipped',
    isPublic: true,
    isSystemCoach: true,
    cloneCount: 152,
    items: [
      {
        exerciseId: '00000000-0000-4000-8000-000000000049',
        exerciseName: 'Dumbbell Hip Thrust',
        exerciseNameTh: 'ดันสะโพกวางดัมเบลหน้าตัก (ปั้นก้นที่บ้าน)',
        muscleGroup: 'glutes',
        equipmentType: 'dumbbell',
        targetSets: 4,
        targetRepsLabel: '10-15',
        defaultReps: 12,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000048',
        exerciseName: 'Dumbbell Romanian Deadlift',
        exerciseNameTh: 'ดัมเบล RDL (พับสะโพกเน้นก้นและแฮมสตริง)',
        muscleGroup: 'hamstrings',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 12,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000027',
        exerciseName: 'Bulgarian Split Squat',
        exerciseNameTh: 'บัลแกเรียนสปลิทสควอท (ย่อขาข้างเดียวพาดเก้าอี้)',
        muscleGroup: 'quads',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '10-12',
        defaultReps: 10,
        restSeconds: 75,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000019',
        exerciseName: 'One-Arm Dumbbell Row',
        exerciseNameTh: 'ดัมเบลโรว์แขนเดียว',
        muscleGroup: 'back',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000011',
        exerciseName: 'Dumbbell Lateral Raise',
        exerciseNameTh: 'ดัมเบลแลทเทอรัลเรส (ยกไหล่ข้าง)',
        muscleGroup: 'shoulders',
        equipmentType: 'dumbbell',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 15,
        restSeconds: 60,
      },
    ],
    createdAt: SEED_ISO,
    updatedAt: SEED_ISO,
    deletedAt: null,
  },
];

function buildHomeStarterPresets(params: {
  gender: Gender;
  archetype: PhysiqueArchetypeMeta;
  equipment: readonly HomeEquipmentItem[];
}): StarterPresetTemplate[] {
  const hasDumbbell = params.equipment.includes('dumbbell');
  const hasBand = params.equipment.includes('band');
  const hasPullupBar = params.equipment.includes('pullup_bar');
  const isBodyweightOnly = params.equipment.length === 0;
  const locationTarget: PresetLocationTarget = isBodyweightOnly
    ? 'home_bodyweight'
    : 'home_equipped';

  if (params.gender === 'male') {
    const upperItems: WorkoutPresetItem[] = [
      hasDumbbell
        ? {
            exerciseId: '00000000-0000-4000-8000-000000000010',
            exerciseName: 'Seated Dumbbell Shoulder Press',
            exerciseNameTh: 'ดัมเบลโชลเดอร์เพรส (ดันไหล่)',
            muscleGroup: 'shoulders',
            equipmentType: 'dumbbell',
            targetSets: 4,
            targetRepsLabel: '8-12',
            defaultReps: 10,
            restSeconds: 75,
          }
        : {
            exerciseId: '00000000-0000-4000-8000-000000000039',
            exerciseName: 'Pike Push-Up',
            exerciseNameTh: 'วิดพื้นยกสะโพกสูง (ปั้นหัวไหล่มือเปล่า)',
            muscleGroup: 'shoulders',
            equipmentType: 'bodyweight',
            targetSets: 4,
            targetRepsLabel: '8-15',
            defaultReps: 10,
            restSeconds: 60,
          },
      hasDumbbell
        ? {
            exerciseId: '00000000-0000-4000-8000-000000000011',
            exerciseName: 'Dumbbell Lateral Raise',
            exerciseNameTh: 'ดัมเบลแลทเทอรัลเรส (ยกไหล่ข้าง)',
            muscleGroup: 'shoulders',
            equipmentType: 'dumbbell',
            targetSets: 4,
            targetRepsLabel: '12-15',
            defaultReps: 15,
            restSeconds: 60,
          }
        : hasBand
          ? {
              exerciseId: '00000000-0000-4000-8000-000000000052',
              exerciseName: 'Resistance Band Lateral Raise',
              exerciseNameTh: 'ดึงยางยืดยกไหล่ข้าง (สร้างไหล่กว้างที่บ้าน)',
              muscleGroup: 'shoulders',
              equipmentType: 'other',
              targetSets: 4,
              targetRepsLabel: '12-15',
              defaultReps: 15,
              restSeconds: 60,
            }
          : {
              exerciseId: '00000000-0000-4000-8000-000000000040',
              exerciseName: 'Diamond Push-Up',
              exerciseNameTh: 'วิดพื้นมือชิด (เน้นหลังแขนและอกใน)',
              muscleGroup: 'triceps',
              equipmentType: 'bodyweight',
              targetSets: 3,
              targetRepsLabel: '8-15',
              defaultReps: 10,
              restSeconds: 60,
            },
      hasDumbbell
        ? {
            exerciseId: '00000000-0000-4000-8000-000000000050',
            exerciseName: 'Dumbbell Floor Press',
            exerciseNameTh: 'นอนพื้นดันดัมเบลบริหารอก (ไม่ต้องมีม้านั่ง)',
            muscleGroup: 'chest',
            equipmentType: 'dumbbell',
            targetSets: 3,
            targetRepsLabel: '10-12',
            defaultReps: 12,
            restSeconds: 75,
          }
        : {
            exerciseId: '00000000-0000-4000-8000-000000000041',
            exerciseName: 'Wide Grip Push-Up',
            exerciseNameTh: 'วิดพื้นกางแขนกว้าง (เน้นอกและไหล่)',
            muscleGroup: 'chest',
            equipmentType: 'bodyweight',
            targetSets: 4,
            targetRepsLabel: '12-20',
            defaultReps: 15,
            restSeconds: 60,
          },
      hasPullupBar
        ? {
            exerciseId: '00000000-0000-4000-8000-000000000015',
            exerciseName: 'Pull-Up',
            exerciseNameTh: 'ดึงข้อบาร์โหน (พุลอัพ)',
            muscleGroup: 'back',
            equipmentType: 'bodyweight',
            targetSets: 4,
            targetRepsLabel: '6-12',
            defaultReps: 8,
            restSeconds: 90,
          }
        : hasDumbbell
          ? {
              exerciseId: '00000000-0000-4000-8000-000000000019',
              exerciseName: 'One-Arm Dumbbell Row',
              exerciseNameTh: 'ดัมเบลโรว์แขนเดียว',
              muscleGroup: 'back',
              equipmentType: 'dumbbell',
              targetSets: 4,
              targetRepsLabel: '10-12',
              defaultReps: 12,
              restSeconds: 75,
            }
          : hasBand
            ? {
                exerciseId: '00000000-0000-4000-8000-000000000051',
                exerciseName: 'Resistance Band Row',
                exerciseNameTh: 'ดึงยางยืดบริหารแผ่นหลังและปีกหลัง',
                muscleGroup: 'back',
                equipmentType: 'other',
                targetSets: 4,
                targetRepsLabel: '12-15',
                defaultReps: 15,
                restSeconds: 60,
              }
            : {
                exerciseId: '00000000-0000-4000-8000-000000000043',
                exerciseName: 'Prone Towel Lat Pull',
                exerciseNameTh: 'นอนคว่ำดึงผ้าขนหนูเกร็งปีกหลัง (สร้างทรง V มือเปล่า)',
                muscleGroup: 'back',
                equipmentType: 'bodyweight',
                targetSets: 4,
                targetRepsLabel: '15-20',
                defaultReps: 15,
                restSeconds: 60,
              },
      {
        exerciseId: '00000000-0000-4000-8000-000000000045',
        exerciseName: 'Bicycle Crunch',
        exerciseNameTh: 'ปั่นจักรยานอากาศ (เน้นซิกแพค & ร่อง 11)',
        muscleGroup: 'core',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '15-20',
        defaultReps: 20,
        restSeconds: 45,
      },
    ];

    const lowerCoreItems: WorkoutPresetItem[] = [
      hasDumbbell
        ? {
            exerciseId: '00000000-0000-4000-8000-000000000047',
            exerciseName: 'Dumbbell Goblet Squat',
            exerciseNameTh: 'ดัมเบลก็อบเล็ตสควอท (อุ้มดัมเบลสควอท)',
            muscleGroup: 'quads',
            equipmentType: 'dumbbell',
            targetSets: 4,
            targetRepsLabel: '10-12',
            defaultReps: 12,
            restSeconds: 75,
          }
        : {
            exerciseId: '00000000-0000-4000-8000-000000000035',
            exerciseName: 'Bodyweight Squat',
            exerciseNameTh: 'สควอทน้ำหนักตัว (มือเปล่า)',
            muscleGroup: 'quads',
            equipmentType: 'bodyweight',
            targetSets: 4,
            targetRepsLabel: '15-20',
            defaultReps: 15,
            restSeconds: 60,
          },
      {
        exerciseId: '00000000-0000-4000-8000-000000000038',
        exerciseName: 'Reverse Lunge',
        exerciseNameTh: 'ก้าวถอยย่อขา (รีเวิร์สลันจ์กระชับขา-ก้น)',
        muscleGroup: 'quads',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '12-15',
        defaultReps: 12,
        restSeconds: 60,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000046',
        exerciseName: 'Bodyweight Calf Raise',
        exerciseNameTh: 'เขย่งน่องน้ำหนักตัวที่บ้าน',
        muscleGroup: 'calves',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '15-20',
        defaultReps: 20,
        restSeconds: 45,
      },
      {
        exerciseId: '00000000-0000-4000-8000-000000000044',
        exerciseName: 'Plank',
        exerciseNameTh: 'แพลงก์ล็อกแกนกลางลำตัว',
        muscleGroup: 'core',
        equipmentType: 'bodyweight',
        targetSets: 3,
        targetRepsLabel: '15-20',
        defaultReps: 15,
        restSeconds: 45,
      },
    ];

    const label = isBodyweightOnly ? 'มือเปล่า' : 'ตามอุปกรณ์ที่มี';
    return [
      {
        title: `ที่บ้าน (${label}): ${params.archetype.badgeLabel} ช่วงบน`,
        description: `จัดเฉพาะท่าที่ซ้อมได้ที่บ้านสำหรับเป้าหมาย ${params.archetype.title}`,
        focusTag: params.archetype.id,
        genderTarget: params.gender,
        locationTarget,
        items: upperItems,
      },
      {
        title: `ที่บ้าน (${label}): ขา & แกนกลางกระชับ`,
        description: 'เสริมความแข็งแรงช่วงล่างและปั้นซิกแพคให้สมส่วน',
        focusTag: params.archetype.id,
        genderTarget: params.gender,
        locationTarget,
        items: lowerCoreItems,
      },
    ];
  }

  // Female Home Routines
  const glutesItems: WorkoutPresetItem[] = [
    hasDumbbell
      ? {
          exerciseId: '00000000-0000-4000-8000-000000000049',
          exerciseName: 'Dumbbell Hip Thrust',
          exerciseNameTh: 'ดันสะโพกวางดัมเบลหน้าตัก (ปั้นก้นที่บ้าน)',
          muscleGroup: 'glutes',
          equipmentType: 'dumbbell',
          targetSets: 4,
          targetRepsLabel: '10-15',
          defaultReps: 12,
          restSeconds: 75,
        }
      : {
          exerciseId: '00000000-0000-4000-8000-000000000037',
          exerciseName: 'Single-Leg Glute Bridge',
          exerciseNameTh: 'ดันสะโพกขาเดียว (ปั้นก้นเข้มข้นที่บ้าน)',
          muscleGroup: 'glutes',
          equipmentType: 'bodyweight',
          targetSets: 4,
          targetRepsLabel: '12-15',
          defaultReps: 12,
          restSeconds: 60,
        },
    hasDumbbell
      ? {
          exerciseId: '00000000-0000-4000-8000-000000000048',
          exerciseName: 'Dumbbell Romanian Deadlift',
          exerciseNameTh: 'ดัมเบล RDL (พับสะโพกเน้นก้นและแฮมสตริง)',
          muscleGroup: 'hamstrings',
          equipmentType: 'dumbbell',
          targetSets: 3,
          targetRepsLabel: '10-12',
          defaultReps: 12,
          restSeconds: 75,
        }
      : {
          exerciseId: '00000000-0000-4000-8000-000000000036',
          exerciseName: 'Glute Bridge',
          exerciseNameTh: 'บริดจ์ดันสะโพกนอนพื้น (ปั้นก้นมือเปล่า)',
          muscleGroup: 'glutes',
          equipmentType: 'bodyweight',
          targetSets: 3,
          targetRepsLabel: '15-20',
          defaultReps: 20,
          restSeconds: 60,
        },
    {
      exerciseId: '00000000-0000-4000-8000-000000000038',
      exerciseName: 'Reverse Lunge',
      exerciseNameTh: 'ก้าวถอยย่อขา (รีเวิร์สลันจ์กระชับขา-ก้น)',
      muscleGroup: 'quads',
      equipmentType: 'bodyweight',
      targetSets: 3,
      targetRepsLabel: '12-15',
      defaultReps: 12,
      restSeconds: 60,
    },
    {
      exerciseId: '00000000-0000-4000-8000-000000000045',
      exerciseName: 'Bicycle Crunch',
      exerciseNameTh: 'ปั่นจักรยานอากาศ (เน้นซิกแพค & ร่อง 11)',
      muscleGroup: 'core',
      equipmentType: 'bodyweight',
      targetSets: 3,
      targetRepsLabel: '15-20',
      defaultReps: 20,
      restSeconds: 45,
    },
  ];

  const toneUpperItems: WorkoutPresetItem[] = [
    hasDumbbell
      ? {
          exerciseId: '00000000-0000-4000-8000-000000000019',
          exerciseName: 'One-Arm Dumbbell Row',
          exerciseNameTh: 'ดัมเบลโรว์แขนเดียว',
          muscleGroup: 'back',
          equipmentType: 'dumbbell',
          targetSets: 3,
          targetRepsLabel: '12-15',
          defaultReps: 12,
          restSeconds: 60,
        }
      : hasBand
        ? {
            exerciseId: '00000000-0000-4000-8000-000000000051',
            exerciseName: 'Resistance Band Row',
            exerciseNameTh: 'ดึงยางยืดบริหารแผ่นหลังและปีกหลัง',
            muscleGroup: 'back',
            equipmentType: 'other',
            targetSets: 3,
            targetRepsLabel: '12-15',
            defaultReps: 15,
            restSeconds: 60,
          }
        : {
            exerciseId: '00000000-0000-4000-8000-000000000042',
            exerciseName: 'Superman Back Squeeze',
            exerciseNameTh: 'นอนคว่ำยกอกบีบสะบัก (บริหารหลังมือเปล่า)',
            muscleGroup: 'back',
            equipmentType: 'bodyweight',
            targetSets: 3,
            targetRepsLabel: '15-20',
            defaultReps: 15,
            restSeconds: 45,
          },
    hasDumbbell
      ? {
          exerciseId: '00000000-0000-4000-8000-000000000011',
          exerciseName: 'Dumbbell Lateral Raise',
          exerciseNameTh: 'ดัมเบลแลทเทอรัลเรส (ยกไหล่ข้าง)',
          muscleGroup: 'shoulders',
          equipmentType: 'dumbbell',
          targetSets: 3,
          targetRepsLabel: '12-15',
          defaultReps: 15,
          restSeconds: 60,
        }
      : hasBand
        ? {
            exerciseId: '00000000-0000-4000-8000-000000000052',
            exerciseName: 'Resistance Band Lateral Raise',
            exerciseNameTh: 'ดึงยางยืดยกไหล่ข้าง (สร้างไหล่กว้างที่บ้าน)',
            muscleGroup: 'shoulders',
            equipmentType: 'other',
            targetSets: 3,
            targetRepsLabel: '12-15',
            defaultReps: 15,
            restSeconds: 60,
          }
        : {
            exerciseId: '00000000-0000-4000-8000-000000000008',
            exerciseName: 'Push-Up',
            exerciseNameTh: 'วิดพื้นมาตรฐาน',
            muscleGroup: 'chest',
            equipmentType: 'bodyweight',
            targetSets: 3,
            targetRepsLabel: '8-15',
            defaultReps: 10,
            restSeconds: 60,
          },
    {
      exerciseId: '00000000-0000-4000-8000-000000000044',
      exerciseName: 'Plank',
      exerciseNameTh: 'แพลงก์ล็อกแกนกลางลำตัว',
      muscleGroup: 'core',
      equipmentType: 'bodyweight',
      targetSets: 3,
      targetRepsLabel: '15-20',
      defaultReps: 15,
      restSeconds: 45,
    },
  ];

  const label = isBodyweightOnly ? 'มือเปล่า' : 'ตามอุปกรณ์ที่มี';
  return [
    {
      title: `ที่บ้าน (${label}): ปั้นก้น & ร่อง 11`,
      description: `จัดเฉพาะท่าซ้อมที่บ้านสำหรับเป้าหมาย ${params.archetype.title}`,
      focusTag: params.archetype.id,
      genderTarget: params.gender,
      locationTarget,
      items: glutesItems,
    },
    {
      title: `ที่บ้าน (${label}): หลังลีน ไหล่สวย เอวคอด`,
      description: 'กระชับแผ่นหลัง แขน และแกนกลางลำตัว ขับสัดส่วนให้ชัดขึ้น',
      focusTag: params.archetype.id,
      genderTarget: params.gender,
      locationTarget,
      items: toneUpperItems,
    },
  ];
}

/**
 * Pure domain Coach Blueprint calculator using Mifflin-St Jeor BMR + activity multiplier +
 * physique-specific macro partitioning for Male and Female athletes.
 */
export function calculateCoachBlueprint(input: CoachAssessmentInput): CoachBlueprint {
  const safeWeight = Math.min(250, Math.max(30, input.bodyweightKg));
  const safeHeight = Math.min(230, Math.max(120, input.heightCm));
  const safeAge = Math.min(90, Math.max(14, Math.round(input.age)));
  const safeDays = Math.min(7, Math.max(1, Math.round(input.trainingDaysPerWeek)));

  const archetype =
    getArchetypeMeta(input.physiqueGoal) ??
    getArchetypesByGender(input.gender)[0]!;

  // Mifflin-St Jeor equation
  const genderOffset = input.gender === 'male' ? 5 : -161;
  const bmrRaw = 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + genderOffset;
  const bmrKcal = Math.round(bmrRaw);
  const tdeeKcal = Math.round(bmrRaw * activityMultiplierForDays(safeDays));

  const heightM = safeHeight / 100;
  const bmi = Number((safeWeight / (heightM * heightM)).toFixed(1));

  let goalType: GoalType = 'maintain';
  let calorieDelta = 0;
  let proteinPerKg = 1.9;
  let fatPerKg = 0.85;

  switch (archetype.id) {
    case 'v_taper': {
      // Lean recomp/gain if leaner, gentle recomp cut if higher bodyfat
      if (bmi < 23.5) {
        goalType = 'bulk';
        calorieDelta = 140;
      } else {
        goalType = 'cut';
        calorieDelta = -220;
      }
      proteinPerKg = 2.0;
      fatPerKg = 0.85;
      break;
    }
    case 'lean_defined': {
      goalType = 'cut';
      calorieDelta = -400;
      proteinPerKg = 2.2;
      fatPerKg = 0.8;
      break;
    }
    case 'muscle_mass': {
      goalType = 'bulk';
      calorieDelta = 280;
      proteinPerKg = 2.0;
      fatPerKg = 0.9;
      break;
    }
    case 'hourglass_glutes': {
      if (bmi < 22.5) {
        goalType = 'bulk';
        calorieDelta = 120;
      } else {
        goalType = 'maintain';
        calorieDelta = -100;
      }
      proteinPerKg = 1.9;
      fatPerKg = 0.9;
      break;
    }
    case 'lean_toned': {
      goalType = 'cut';
      calorieDelta = -320;
      proteinPerKg = 2.0;
      fatPerKg = 0.85;
      break;
    }
    case 'athletic_fit': {
      goalType = 'maintain';
      calorieDelta = 0;
      proteinPerKg = 1.85;
      fatPerKg = 0.9;
      break;
    }
  }

  const minFloorKcal = input.gender === 'male' ? 1500 : 1250;
  const rawTargetKcal = Math.max(minFloorKcal, tdeeKcal + calorieDelta);
  // Round to nearest 10 kcal for clean consumer presentation
  const targetKcal = Math.round(rawTargetKcal / 10) * 10;

  const targetProteinG = Math.round(safeWeight * proteinPerKg);
  const targetFatG = Math.max(35, Math.round(safeWeight * fatPerKg));
  const remainingCarbKcal = Math.max(
    200,
    targetKcal - targetProteinG * 4 - targetFatG * 9,
  );
  const targetCarbsG = Math.round(remainingCarbKcal / 4);

  const waterLiters = Number((safeWeight * 0.035 + safeDays * 0.1).toFixed(1));
  const trainingLocation: TrainingLocation = input.trainingLocation ?? 'gym';
  const homeEquipment: HomeEquipmentItem[] =
    trainingLocation === 'home' ? Array.from(new Set(input.homeEquipment ?? [])) : [];

  let starterPresets: StarterPresetTemplate[];
  let locationSummaryLabel: string;
  let locationGuideTip: string;

  if (trainingLocation === 'home') {
    starterPresets = buildHomeStarterPresets({
      gender: input.gender,
      archetype,
      equipment: homeEquipment,
    });
    if (homeEquipment.length === 0) {
      locationSummaryLabel = 'ที่บ้าน · มือเปล่า (ไม่ใช้อุปกรณ์)';
      locationGuideTip =
        'ซ้อมที่บ้านมือเปล่า: เน้นผ่อนจังหวะลงช้าๆ 3 วินาที และเพิ่มจำนวนครั้งหรือลดเวลาพักทีละนิดทุกสัปดาห์แทนการเพิ่มน้ำหนัก';
    } else {
      const names = homeEquipment
        .map((id) => HOME_EQUIPMENT_OPTIONS.find((o) => o.id === id)?.label ?? id)
        .join(', ');
      locationSummaryLabel = `ที่บ้าน · มี ${names}`;
      locationGuideTip = `จัดตารางเฉพาะอุปกรณ์ที่คุณมีที่บ้าน (${names}) ผสมท่า Bodyweight เพื่อให้ทำตามได้จริงทุกวัน`;
    }
  } else {
    locationSummaryLabel = 'ที่ยิม · อุปกรณ์ครบ';
    locationGuideTip = `ใช้ตารางซ้อมประจำชุดเดิมต่อเนื่อง 4 สัปดาห์ (ซ้อม ${safeDays} วัน/สัปดาห์) เพื่อให้ร่างกายพัฒนาความแข็งแรงได้เต็มที่`;
    starterPresets = OFFICIAL_COACH_PRESETS_LOCAL.filter(
      (p) => p.focusTag === archetype.id && p.locationTarget === 'gym',
    ).map((p) => ({
      title: p.title,
      description: p.description ?? '',
      focusTag: archetype.id,
      genderTarget: input.gender,
      locationTarget: 'gym' as const,
      items: p.items,
    }));
  }

  const systemGuideBullets = [
    locationGuideTip,
    archetype.trainingTip,
    archetype.nutritionTip,
    `ดื่มน้ำประมาณ ${waterLiters} ลิตร/วัน และนอนพักผ่อน 7-8 ชั่วโมงเพื่อให้กล้ามเนื้อซ่อมแซมตัวเอง`,
  ];

  return {
    archetype,
    goalType,
    trainingLocation,
    homeEquipment,
    locationSummaryLabel,
    bmrKcal,
    tdeeKcal,
    targetKcal,
    targetProteinG,
    targetCarbsG,
    targetFatG,
    waterLiters,
    bmi,
    systemGuideBullets,
    starterPresets,
  };
}
