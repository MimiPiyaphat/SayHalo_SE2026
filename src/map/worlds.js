import { ChartNoAxesColumn, Check, Mic, SlidersHorizontal } from 'lucide-react'

export const worlds = [
  {
    title: 'โลกฝึกซ้อม',
    subtitle: 'Practice World • เล่นเป็นด่าน พักเสียงได้',
    image: '/planets/practice.webp',
    benefits: [
      [Check, 'เล่นเป็นด่านบนแผนที่ 2D ตามสถานการณ์จริง'],
      [Check, 'กดพักเสียง (Pause) ได้ ซ้อมสบายไม่กดดัน'],
      [Check, 'สะสม EXP เพื่อปลดล็อกด่านระดับสูง'],
    ],
    action: 'เข้าสู่ดินแดนภารกิจ →',
  },
  {
    title: 'โลกพรีเซนต์จริง',
    subtitle: 'Open Presentation • ซ้อมเสมือนจริง',
    image: '/planets/presentation.webp',
    benefits: [
      [SlidersHorizontal, 'กำหนดหัวข้อ เวลา และคำสำคัญ (Keywords) ได้เอง'],
      [Mic, 'บันทึกต่อเนื่องไร้ปุ่มหยุด จำลองเวทีนำเสนอจริง'],
      [ChartNoAxesColumn, 'ดูรายงานวิเคราะห์และติดตามผลผ่าน Dashboard'],
    ],
    action: 'ลุยซ้อมพรีเซนต์ →',
  },
]
