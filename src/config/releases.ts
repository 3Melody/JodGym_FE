export interface AppReleaseEntry {
  version: string;
  dateLabel: string;
  title: string;
  summary: string;
  highlights: readonly string[];
}

export const APP_VERSION = '1.0.1';

/**
 * Ordered newest-first (`APP_RELEASES[0]` must always match `APP_VERSION` and `package.json`).
 * Written in friendly, jargon-free consumer Thai for the in-app What's New dialog.
 */
export const APP_RELEASES: readonly AppReleaseEntry[] = [
  {
    version: '1.0.1',
    dateLabel: '22 ธ.ค. 2026',
    title: 'พร้อมใช้งานออนไลน์บนมือถือทุกที่',
    summary: 'ปรับปรุงการเปิดแอปผ่านเว็บจริงให้เข้าถึงทุกหน้าได้ทันทีและเพิ่มลงหน้าจอโฮมได้ลื่นไหล',
    highlights: [
      'รองรับการเปิดลิงก์ตรงไปยังหน้าโภชนาการ สถิติ และตั้งค่าได้ทันทีโดยไม่สะดุด',
      'ปรับปรุงการเชื่อมต่อระบบสำรองข้อมูลออนไลน์ให้พร้อมใช้งานบนมือถือ',
    ],
  },
  {
    version: '1.0.0',
    dateLabel: '21 ธ.ค. 2026',
    title: 'เปิดตัว JodGym เวอร์ชัน 1.0',
    summary: 'ผู้ช่วยจดซ้อมเวทและดูแลโภชนาการรายวันที่ออกแบบมาให้ใช้งานมือเดียวในยิมได้ลื่นไหล',
    highlights: [
      'บันทึกเซตซ้อมพร้อมเทียบสถิติครั้งก่อนให้อัตโนมัติ และจับเวลาพักเซตแบบแม่นยำแม้พับหน้าจอ',
      'วิเคราะห์พัฒนาการความแข็งแรงรายท่า (e1RM) และสรุปผลความก้าวหน้าทันทีหลังจบเซต',
      'จดแคลอรี่และโปรตีนแยก 4 มื้อ พร้อมปุ่มลัดเมนูยอดฮิตและรายการอาหารโปรด',
      'กราฟสรุปความแข็งแรง จำนวนเซตแยกตามกล้ามเนื้อ และพลังงานย้อนหลัง 7 วัน',
      'รองรับทั้งโหมดสว่างและโหมดมืด พร้อมใช้งานต่อเนื่องได้ทันทีแม้ในยิมที่ไม่มีสัญญาณเน็ต',
    ],
  },
] as const;
