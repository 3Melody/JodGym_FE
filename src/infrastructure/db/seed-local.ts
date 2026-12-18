import type { Exercise } from '@/domain';

const SEED_EPOCH = '2026-01-01T00:00:00.000Z';

function sysEx(
  idSuffix: number,
  name: string,
  nameTh: string,
  muscleGroup: Exercise['muscleGroup'],
  equipmentType: Exercise['equipmentType'],
  notes: string,
): Exercise {
  const hex = idSuffix.toString().padStart(12, '0');
  return {
    id: `00000000-0000-4000-8000-${hex}`,
    userId: null,
    isSystem: true,
    name,
    nameTh,
    muscleGroup,
    equipmentType,
    notes,
    createdAt: SEED_EPOCH,
    updatedAt: SEED_EPOCH,
    deletedAt: null,
  };
}

/**
 * Mirrors JodGym_BE/drizzle/seed-data.ts with identical deterministic UUIDs
 * so offline workouts logged before first cloud sync link seamlessly.
 */
export const LOCAL_SYSTEM_EXERCISES_SEED: readonly Exercise[] = [
  sysEx(1, 'Barbell Bench Press', 'เบนช์เพรสบาร์เบล (อกกลาง)', 'chest', 'barbell', 'ท่าหลักสร้างความแข็งแรงอกกลาง ไหล่หน้า และหลังแขน'),
  sysEx(2, 'Incline Dumbbell Bench Press', 'อินไคลน์ดัมเบลเพรส (อกบน)', 'chest', 'dumbbell', 'ปรับเบาะเอียง 30-45 องศา เน้นกล้ามเนื้ออกส่วนบน'),
  sysEx(3, 'Dumbbell Flat Bench Press', 'ดัมเบลเบนช์เพรสนอนราบ (อกกลาง)', 'chest', 'dumbbell', 'เพิ่มระยะการยืดกล้ามเนื้ออกได้ลึกกว่าบาร์เบล'),
  sysEx(4, 'Machine Chest Press', 'เครื่องเชสต์เพรส (ดันอก)', 'chest', 'machine', 'คุมวิถีแรงคงที่ เหมาะสำหรับฝึกใกล้ Failure อย่างปลอดภัย'),
  sysEx(5, 'Cable Chest Fly', 'เคเบิลฟลาย (หนีบอก)', 'chest', 'cable', 'รักษาแรงตึงต่อเนื่องตลอดช่วงการบีบอก'),
  sysEx(6, 'Pec Deck Machine Fly', 'เครื่องเพ็คเด็คฟลาย (หนีบอก)', 'chest', 'machine', 'แยกกล้ามเนื้ออกโดยไม่ต้องพะวงการทรงตัว'),
  sysEx(7, 'Chest Dip', 'ดิปบาร์คู่เน้นอก', 'chest', 'bodyweight', 'โน้มตัวไปข้างหน้าเล็กน้อย เน้นอกล่างและหลังแขน'),
  sysEx(8, 'Push-Up', 'วิดพื้น', 'chest', 'bodyweight', 'ท่าพื้นฐาน Bodyweight สร้างความทนทานอกและแกนกลาง'),
  sysEx(9, 'Barbell Overhead Press', 'โอเวอร์เฮดเพรสบาร์เบล (ดันไหล่ท่ายืน)', 'shoulders', 'barbell', 'ท่า Compound หลักพัฒนาหัวไหล่และแกนกลางลำตัว'),
  sysEx(10, 'Seated Dumbbell Shoulder Press', 'ดัมเบลโชลเดอร์เพรสท่านั่ง (ดันไหล่)', 'shoulders', 'dumbbell', 'เน้นไหล่หน้าและไหล่ข้างในท่านั่งพิงเบาะ'),
  sysEx(11, 'Dumbbell Lateral Raise', 'ดัมเบลแลทเทอรัลเรส (ยกไหล่ข้าง)', 'shoulders', 'dumbbell', 'สร้างความกว้างของหัวไหล่ด้านข้าง (Side Delts)'),
  sysEx(12, 'Cable Lateral Raise', 'เคเบิลแลทเทอรัลเรส (ดึงสายไหล่ข้าง)', 'shoulders', 'cable', 'ให้แรงตึงตั้งแต่จุดเริ่มต้นของการกางแขน'),
  sysEx(13, 'Cable Triceps Pushdown', 'เคเบิลไทรเซปพุชดาวน์ (กดสายหลังแขน)', 'triceps', 'cable', 'ล็อกศอกชิดลำตัว เน้นกล้ามเนื้อหลังแขน'),
  sysEx(14, 'Overhead Cable Triceps Extension', 'เคเบิลไทรเซปข้ามศีรษะ (ยืดหลังแขนมัดยาว)', 'triceps', 'cable', 'ยืด Long Head ของหลังแขนได้เต็มระยะ'),
  sysEx(15, 'Pull-Up', 'ดึงข้อ (พุลอัพ)', 'back', 'bodyweight', 'สร้างความกว้างของปีกหลัง (Lats) และหน้าแขน'),
  sysEx(16, 'Lat Pulldown', 'แลทพุลดาวน์ (ดึงสลิงปีกหลัง)', 'back', 'cable', 'ดึงบาร์ลงหาอกส่วนบน เน้นกล้ามเนื้อปีกหลัง'),
  sysEx(17, 'Barbell Bent-Over Row', 'บาร์เบลโรว์ (ก้มดึงบาร์เข้าหาตัว)', 'back', 'barbell', 'เพิ่มความหนาของหลังกลางและปีกหลัง'),
  sysEx(18, 'Seated Cable Row', 'ซีทเต็ดเคเบิลโรว์ (นั่งดึงสายเข้าลำตัว)', 'back', 'cable', 'บีบสะบักเข้าหากันเพื่อเน้นหลังส่วนกลาง'),
  sysEx(19, 'One-Arm Dumbbell Row', 'ดัมเบลโรว์แขนเดียว', 'back', 'dumbbell', 'แก้ปัญหาแรงดึงซ้าย-ขวาไม่เท่ากัน'),
  sysEx(20, 'Chest-Supported Machine Row', 'เครื่องโรว์มีเบาะพักอก', 'back', 'machine', 'ตัดภาระหลังล่าง โฟกัสหลังส่วนบนเต็มที่'),
  sysEx(21, 'Cable Face Pull', 'เคเบิลเฟซพุล (ดึงเชือกเข้าหาหน้า/ไหล่หลัง)', 'shoulders', 'cable', 'บริหารไหล่หลัง (Rear Delts) และความมั่นคงข้อไหล่'),
  sysEx(22, 'Barbell Biceps Curl', 'บาร์เบลเคิร์ล (พับแขนหน้าแขน)', 'biceps', 'barbell', 'ท่าหลักสร้างมวลกล้ามเนื้อหน้าแขน (Biceps)'),
  sysEx(23, 'Incline Dumbbell Curl', 'อินไคลน์ดัมเบลเคิร์ล (พับแขนบนเบาะเอียง)', 'biceps', 'dumbbell', 'ยืดหน้าแขนเต็มระยะในมุมหัวไหล่เปิดด้านหลัง'),
  sysEx(24, 'Dumbbell Hammer Curl', 'แฮมเมอร์เคิร์ล (พับแขนจับดัมเบลแนวตั้ง)', 'biceps', 'dumbbell', 'เน้น Brachialis และความหนาของท่อนแขน'),
  sysEx(25, 'Barbell Back Squat', 'บาร์เบลแบ็คสควอท', 'quads', 'barbell', 'ท่าหลักสร้างกำลังต้นขาด้านหน้า สะโพก และแกนกลาง'),
  sysEx(26, 'Leg Press', 'เครื่องเลกเพรส (ถีบขา)', 'quads', 'machine', 'อัด Volume ต้นขาได้อย่างมั่นคงโดยไม่โหลดกระดูกสันหลัง'),
  sysEx(27, 'Bulgarian Split Squat', 'บัลแกเรียนสปลิทสควอท (ย่อขาข้างเดียว)', 'quads', 'dumbbell', 'เน้นต้นขาหน้าและก้นทีละข้าง ลดความไม่สมดุล'),
  sysEx(28, 'Leg Extension', 'เครื่องเลกเอ็กซ์เทนชัน (เตะขาหน้า)', 'quads', 'machine', 'Isolation ต้นขาด้านหน้า (Quadriceps) โดยตรง'),
  sysEx(29, 'Barbell Romanian Deadlift (RDL)', 'โรมาเนียนเดดลิฟต์ (RDL เน้นแฮมสตริง/ก้น)', 'hamstrings', 'barbell', 'พับสะโพกยืดต้นขาด้านหลัง (Hamstrings) และสะโพก'),
  sysEx(30, 'Seated Leg Curl', 'เครื่องเลกเคิร์ลท่านั่ง (พับขาหลัง)', 'hamstrings', 'machine', 'บริหารต้นขาด้านหลังในมุมสะโพกงอ ยืดกล้ามเนื้อได้ดี'),
  sysEx(31, 'Barbell Hip Thrust', 'บาร์เบลฮิปทรัสต์ (ดันสะโพกเน้นก้น)', 'glutes', 'barbell', 'ท่าหลักพัฒนากล้ามเนื้อสะโพก (Glutes)'),
  sysEx(32, 'Standing Calf Raise', 'คาล์ฟเรสท่ายืน (เขย่งน่อง)', 'calves', 'machine', 'ยืดส้นเท้าลงสุดและเขย่งค้างเน้นกล้ามเนื้อน่อง'),
  sysEx(33, 'Hanging Leg Raise', 'โหนบาร์ยกขา (บริหารหน้าท้อง)', 'core', 'bodyweight', 'ม้วนเชิงกรานขึ้นเพื่อเน้นกล้ามเนื้อหน้าท้องส่วนล่าง'),
  sysEx(34, 'Cable Crunch', 'เคเบิลครันช์ (คุกเข่าก้มดึงเชือกหน้าท้อง)', 'core', 'cable', 'เพิ่มน้ำหนัก Progressive Overload ให้กล้ามเนื้อหน้าท้องได้ชัดเจน'),
] as const;
