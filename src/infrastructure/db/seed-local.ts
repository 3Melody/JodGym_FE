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
 * Mirrors JodGym_BE/src/db/seed-data.ts with identical deterministic UUIDs
 * so offline workouts (both Gym and Home/Bodyweight) sync seamlessly.
 */
export const LOCAL_SYSTEM_EXERCISES_SEED: readonly Exercise[] = [
  sysEx(1, 'Barbell Bench Press', 'เบนช์เพรสบาร์เบล (อกกลาง)', 'chest', 'barbell', 'ท่าหลักสร้างความแข็งแรงอกกลาง ไหล่หน้า และหลังแขน'),
  sysEx(2, 'Incline Dumbbell Bench Press', 'อินไคลน์ดัมเบลเพรส (อกบน)', 'chest', 'dumbbell', 'ปรับเบาะเอียง 30-45 องศา เน้นกล้ามเนื้ออกส่วนบน'),
  sysEx(3, 'Dumbbell Flat Bench Press', 'ดัมเบลเบนช์เพรสนอนราบ (อกกลาง)', 'chest', 'dumbbell', 'เพิ่มระยะการยืดกล้ามเนื้ออกได้ลึกกว่าบาร์เบล'),
  sysEx(4, 'Machine Chest Press', 'เครื่องเชสต์เพรส (ดันอก)', 'chest', 'machine', 'คุมวิถีแรงคงที่ เหมาะสำหรับฝึกใกล้ Failure อย่างปลอดภัย'),
  sysEx(5, 'Cable Chest Fly', 'เคเบิลฟลาย (หนีบอก)', 'chest', 'cable', 'รักษาแรงตึงต่อเนื่องตลอดช่วงการบีบอก'),
  sysEx(6, 'Pec Deck Machine Fly', 'เครื่องเพ็คเด็คฟลาย (หนีบอก)', 'chest', 'machine', 'แยกกล้ามเนื้ออกโดยไม่ต้องพะวงการทรงตัว'),
  sysEx(7, 'Chest Dip', 'ดิปบาร์คู่เน้นอก', 'chest', 'bodyweight', 'โน้มตัวไปข้างหน้าเล็กน้อย เน้นอกล่างและหลังแขน'),
  sysEx(8, 'Push-Up', 'วิดพื้นมาตรฐาน', 'chest', 'bodyweight', 'ท่าพื้นฐาน Bodyweight สร้างความทนทานอกและแกนกลาง'),
  sysEx(9, 'Barbell Overhead Press', 'โอเวอร์เฮดเพรสบาร์เบล (ดันไหล่ท่ายืน)', 'shoulders', 'barbell', 'ท่า Compound หลักพัฒนาหัวไหล่และแกนกลางลำตัว'),
  sysEx(10, 'Seated Dumbbell Shoulder Press', 'ดัมเบลโชลเดอร์เพรส (ดันไหล่)', 'shoulders', 'dumbbell', 'เน้นไหล่หน้าและไหล่ข้าง ทำได้ทั้งที่ยิมและที่บ้าน'),
  sysEx(11, 'Dumbbell Lateral Raise', 'ดัมเบลแลทเทอรัลเรส (ยกไหล่ข้าง)', 'shoulders', 'dumbbell', 'สร้างความกว้างของหัวไหล่ด้านข้าง (Side Delts)'),
  sysEx(12, 'Cable Lateral Raise', 'เคเบิลแลทเทอรัลเรส (ดึงสายไหล่ข้าง)', 'shoulders', 'cable', 'ให้แรงตึงตั้งแต่จุดเริ่มต้นของการกางแขน'),
  sysEx(13, 'Cable Triceps Pushdown', 'เคเบิลไทรเซปพุชดาวน์ (กดสายหลังแขน)', 'triceps', 'cable', 'ล็อกศอกชิดลำตัว เน้นกล้ามเนื้อหลังแขน'),
  sysEx(14, 'Overhead Cable Triceps Extension', 'เคเบิลไทรเซปข้ามศีรษะ (ยืดหลังแขนมัดยาว)', 'triceps', 'cable', 'ยืด Long Head ของหลังแขนได้เต็มระยะ'),
  sysEx(15, 'Pull-Up', 'ดึงข้อบาร์โหน (พุลอัพ)', 'back', 'bodyweight', 'สร้างความกว้างของปีกหลัง (Lats) และหน้าแขน'),
  sysEx(16, 'Lat Pulldown', 'แลทพุลดาวน์ (ดึงสลิงปีกหลัง)', 'back', 'cable', 'ดึงบาร์ลงหาอกส่วนบน เน้นกล้ามเนื้อปีกหลัง'),
  sysEx(17, 'Barbell Bent-Over Row', 'บาร์เบลโรว์ (ก้มดึงบาร์เข้าหาตัว)', 'back', 'barbell', 'เพิ่มความหนาของหลังกลางและปีกหลัง'),
  sysEx(18, 'Seated Cable Row', 'ซีทเต็ดเคเบิลโรว์ (นั่งดึงสายเข้าลำตัว)', 'back', 'cable', 'บีบสะบักเข้าหากันเพื่อเน้นหลังส่วนกลาง'),
  sysEx(19, 'One-Arm Dumbbell Row', 'ดัมเบลโรว์แขนเดียว', 'back', 'dumbbell', 'แก้ปัญหาแรงดึงซ้าย-ขวาไม่เท่ากัน ทำที่บ้านกับขอบเก้าอี้ได้'),
  sysEx(20, 'Chest-Supported Machine Row', 'เครื่องโรว์มีเบาะพักอก', 'back', 'machine', 'ตัดภาระหลังล่าง โฟกัสหลังส่วนบนเต็มที่'),
  sysEx(21, 'Cable Face Pull', 'เคเบิลเฟซพุล (ดึงเชือกเข้าหาหน้า/ไหล่หลัง)', 'shoulders', 'cable', 'บริหารไหล่หลัง (Rear Delts) และความมั่นคงข้อไหล่'),
  sysEx(22, 'Barbell Biceps Curl', 'บาร์เบลเคิร์ล (พับแขนหน้าแขน)', 'biceps', 'barbell', 'ท่าหลักสร้างมวลกล้ามเนื้อหน้าแขน (Biceps)'),
  sysEx(23, 'Incline Dumbbell Curl', 'ดัมเบลเคิร์ลหน้าแขน', 'biceps', 'dumbbell', 'พับแขนยกดัมเบลสร้างกล้ามเนื้อหน้าแขน'),
  sysEx(24, 'Dumbbell Hammer Curl', 'แฮมเมอร์เคิร์ล (พับแขนจับดัมเบลแนวตั้ง)', 'biceps', 'dumbbell', 'เน้น Brachialis และความหนาของท่อนแขน'),
  sysEx(25, 'Barbell Back Squat', 'บาร์เบลแบ็คสควอท', 'quads', 'barbell', 'ท่าหลักสร้างกำลังต้นขาด้านหน้า สะโพก และแกนกลาง'),
  sysEx(26, 'Leg Press', 'เครื่องเลกเพรส (ถีบขา)', 'quads', 'machine', 'อัด Volume ต้นขาได้อย่างมั่นคงโดยไม่โหลดกระดูกสันหลัง'),
  sysEx(27, 'Bulgarian Split Squat', 'บัลแกเรียนสปลิทสควอท (ย่อขาข้างเดียวพาดเก้าอี้)', 'quads', 'dumbbell', 'เน้นต้นขาหน้าและก้นทีละข้าง ใช้มือเปล่าหรือถือดัมเบลก็ได้'),
  sysEx(28, 'Leg Extension', 'เครื่องเลกเอ็กซ์เทนชัน (เตะขาหน้า)', 'quads', 'machine', 'Isolation ต้นขาด้านหน้า (Quadriceps) โดยตรง'),
  sysEx(29, 'Barbell Romanian Deadlift (RDL)', 'โรมาเนียนเดดลิฟต์บาร์เบล (RDL)', 'hamstrings', 'barbell', 'พับสะโพกยืดต้นขาด้านหลัง (Hamstrings) และสะโพก'),
  sysEx(30, 'Seated Leg Curl', 'เครื่องเลกเคิร์ลท่านั่ง (พับขาหลัง)', 'hamstrings', 'machine', 'บริหารต้นขาด้านหลังในมุมสะโพกงอ ยืดกล้ามเนื้อได้ดี'),
  sysEx(31, 'Barbell Hip Thrust', 'บาร์เบลฮิปทรัสต์ (ดันสะโพกเน้นก้น)', 'glutes', 'barbell', 'ท่าหลักพัฒนากล้ามเนื้อสะโพก (Glutes)'),
  sysEx(32, 'Standing Calf Raise', 'เครื่องเขย่งน่องท่ายืน', 'calves', 'machine', 'ยืดส้นเท้าลงสุดและเขย่งค้างเน้นกล้ามเนื้อน่อง'),
  sysEx(33, 'Hanging Leg Raise', 'โหนบาร์ยกขา (บริหารหน้าท้อง)', 'core', 'bodyweight', 'ม้วนเชิงกรานขึ้นเพื่อเน้นกล้ามเนื้อหน้าท้องส่วนล่าง'),
  sysEx(34, 'Cable Crunch', 'เคเบิลครันช์ (คุกเข่าก้มดึงเชือกหน้าท้อง)', 'core', 'cable', 'เพิ่มน้ำหนัก Progressive Overload ให้กล้ามเนื้อหน้าท้องได้ชัดเจน'),

  // --- HOME & BODYWEIGHT EXERCISES (ซ้อมที่บ้าน มือเปล่า / ดัมเบล / ยางยืด) ---
  sysEx(35, 'Bodyweight Squat', 'สควอทน้ำหนักตัว (มือเปล่า)', 'quads', 'bodyweight', 'ย่อสะโพกลงช้าๆ 3 วินาที บริหารต้นขาและสะโพกโดยไม่ต้องใช้อุปกรณ์'),
  sysEx(36, 'Glute Bridge', 'บริดจ์ดันสะโพกนอนพื้น (ปั้นก้นมือเปล่า)', 'glutes', 'bodyweight', 'นอนหงายชันเข่า ดันสะโพกขึ้นแล้วบีบก้นค้าง 2 วินาที'),
  sysEx(37, 'Single-Leg Glute Bridge', 'ดันสะโพกขาเดียว (ปั้นก้นเข้มข้นที่บ้าน)', 'glutes', 'bodyweight', 'เพิ่มโหลดให้กล้ามเนื้อก้นทีละข้างได้หนักขึ้นแม้มือเปล่า'),
  sysEx(38, 'Reverse Lunge', 'ก้าวถอยย่อขา (รีเวิร์สลันจ์กระชับขา-ก้น)', 'quads', 'bodyweight', 'เซฟหัวเข่าและช่วยปั้นทรงขากับสะโพกให้เฟิร์มกระชับ'),
  sysEx(39, 'Pike Push-Up', 'วิดพื้นยกสะโพกสูง (ปั้นหัวไหล่มือเปล่า)', 'shoulders', 'bodyweight', 'สร้างกล้ามเนื้อหัวไหล่ด้านหน้าและข้างที่บ้านแทนการยกดัมเบล'),
  sysEx(40, 'Diamond Push-Up', 'วิดพื้นมือชิด (เน้นหลังแขนและอกใน)', 'triceps', 'bodyweight', 'วางมือชิดเป็นรูปเพชร เน้นกระชับหลังแขนและร่องอก'),
  sysEx(41, 'Wide Grip Push-Up', 'วิดพื้นกางแขนกว้าง (เน้นอกและไหล่)', 'chest', 'bodyweight', 'กางมือออกกว้างกว่าหัวไหล่เล็กน้อยเพื่อโฟกัสกล้ามเนื้ออกเต็มที่'),
  sysEx(42, 'Superman Back Squeeze', 'นอนคว่ำยกอกบีบสะบัก (บริหารหลังมือเปล่า)', 'back', 'bodyweight', 'เสริมแผ่นหลังและบุคลิกไหล่ผายแม้อยู่บ้านไม่มีบาร์โหน'),
  sysEx(43, 'Prone Towel Lat Pull', 'นอนคว่ำดึงผ้าขนหนูเกร็งปีกหลัง (สร้างทรง V มือเปล่า)', 'back', 'bodyweight', 'จับผ้าขนหนูดึงเข้าหาอกพร้อมเกร็งปีกหลังจำลองท่า Lat Pulldown ที่บ้าน'),
  sysEx(44, 'Plank', 'แพลงก์ล็อกแกนกลางลำตัว', 'core', 'bodyweight', 'เกร็งหน้าท้องและก้นให้ลำตัวตรง เสริมแกนกลางและเอวกระชับ'),
  sysEx(45, 'Bicycle Crunch', 'ปั่นจักรยานอากาศ (เน้นซิกแพค & ร่อง 11)', 'core', 'bodyweight', 'บิดศอกแตะเข่าสลับซ้าย-ขวาช้าๆ เก็บร่องหน้าท้องด้านข้าง'),
  sysEx(46, 'Bodyweight Calf Raise', 'เขย่งน่องน้ำหนักตัวที่บ้าน', 'calves', 'bodyweight', 'ยืนเขย่งปลายเท้าบนพื้นหรือขอบบันไดขึ้นสุดลงสุด'),
  sysEx(47, 'Dumbbell Goblet Squat', 'ดัมเบลก็อบเล็ตสควอท (อุ้มดัมเบลสควอท)', 'quads', 'dumbbell', 'ถือดัมเบลแนบอกแล้วย่อสควอท ทำที่บ้านได้ปลอดภัยและตรงจุด'),
  sysEx(48, 'Dumbbell Romanian Deadlift', 'ดัมเบล RDL (พับสะโพกเน้นก้นและแฮมสตริง)', 'hamstrings', 'dumbbell', 'ถือดัมเบลสองข้างพับสะโพกไปด้านหลัง ปั้นก้นและต้นขาหลังที่บ้าน'),
  sysEx(49, 'Dumbbell Hip Thrust', 'ดันสะโพกวางดัมเบลหน้าตัก (ปั้นก้นที่บ้าน)', 'glutes', 'dumbbell', 'พิงหลังส่วนบนกับโซฟาหรือเตียง วางดัมเบลบนตักแล้วดันสะโพก'),
  sysEx(50, 'Dumbbell Floor Press', 'นอนพื้นดันดัมเบลบริหารอก (ไม่ต้องมีม้านั่ง)', 'chest', 'dumbbell', 'นอนหงายบนพื้นหรือเสื่อโยคะแล้วดันดัมเบลขึ้นเหนืออก'),
  sysEx(51, 'Resistance Band Row', 'ดึงยางยืดบริหารแผ่นหลังและปีกหลัง', 'back', 'other', 'คล้องยางยืดกับเสาหรือฝ่าเท้าแล้วดึงบีบสะบักสร้างทรงหลัง'),
  sysEx(52, 'Resistance Band Lateral Raise', 'ดึงยางยืดยกไหล่ข้าง (สร้างไหล่กว้างที่บ้าน)', 'shoulders', 'other', 'เหยียบยางยืดแล้วกางแขนออกด้านข้าง เพิ่มความกว้างหัวไหล่'),
] as const;
