export const stages = [
  {
    id: 'cafe',
    title: 'ร้านกาแฟ',
    en: 'Cafe',
    role: 'บาริสต้า',
    level: 'ง่าย',
    seconds: 45,
    person: 'Alex',
    about: 'Exchange Student',
    listener: 'นักศึกษาแลกเปลี่ยนต่างชาติ',
    skill: 'อธิบายเมนูด้วยคำง่ายโดยไม่หลุดคำไทย',
    question: "Hi! I can't read the Thai menu. What drink do you recommend?",
    short: 'What drink do you recommend?',
    goals: [
      'ทักทายและถามความชอบหวาน/เย็น',
      'อธิบายเมนูแนะนำด้วยคำอังกฤษง่าย ๆ โดยไม่หลุดคำไทย',
      'แจ้งราคาและปิดการขายอย่างสุภาพ',
    ],
    script: [
      'Welcome! Would you like your drink iced or hot?',
      'I recommend our iced green tea latte. It’s creamy and not too sweet.',
      'It’s 55 baht. Thank you!',
    ],
    success: 'ยอดเยี่ยม! Alex เข้าใจเมนูชัดเจนและสั่งเครื่องดื่มเรียบร้อย',
    example: [134, 2, 1],
  },
  {
    id: 'info',
    title: 'จุดประชาสัมพันธ์',
    en: 'Info',
    role: 'เจ้าหน้าที่',
    level: 'ง่าย',
    seconds: 45,
    person: 'Mia',
    about: 'Campus Visitor',
    listener: 'ผู้มาเยือนมหาวิทยาลัย',
    skill: 'บอกทางทีละขั้นโดยใช้จุดสังเกต',
    question: 'Excuse me, I’m here for a workshop. How do I get to the library?',
    short: 'How do I get to the library?',
    goals: [
      'ทักทายและยืนยันว่ากำลังไปห้องสมุด',
      'บอกให้เดินตรงไปแล้วเลี้ยวซ้ายที่น้ำพุ',
      'บอกจุดสังเกตและถามว่าเข้าใจเส้นทางไหม',
    ],
    script: [
      'Hi! You’re looking for the library, right?',
      'Walk straight along this path and turn left at the fountain.',
      'Look for the clock tower on your right. That’s the library. Does that make sense?',
    ],
    success: 'บอกทางได้ชัดเจน! Mia เห็นหอนาฬิกาและไปถึงห้องสมุดทันเวลา',
    example: [121, 1, 2],
  },
  {
    id: 'class',
    title: 'ห้องเรียน',
    en: 'Classroom',
    role: 'นักศึกษาผู้นำเสนอ',
    level: 'กลาง',
    seconds: 60,
    person: 'Dr. Lee',
    about: 'Lecturer',
    listener: 'อาจารย์และเพื่อนร่วมชั้น',
    skill: 'แสดงความคิดเห็นพร้อมเหตุผลและตัวอย่าง',
    question: 'Some students prefer studying alone. What do you think about studying in groups?',
    short: 'Is it better to study in groups? Why?',
    goals: [
      'บอกความคิดเห็นเรื่องการเรียนเป็นกลุ่ม',
      'ให้เหตุผลพร้อมยกตัวอย่างจากประสบการณ์',
      'สรุปความคิดและชวนเพื่อนแลกเปลี่ยน',
    ],
    script: [
      'I think studying in small groups helps us learn.',
      'We can explain difficult ideas to each other. Last week, my friend showed me how to solve a math problem, and I helped her with English.',
      'That’s why I prefer group study. How about you?',
    ],
    success: 'อธิบายได้เห็นภาพ! Dr. Lee และเพื่อน ๆ พร้อมแลกเปลี่ยนความคิดเห็น',
    example: [115, 3, 2],
  },
]
export const locked = [
  ['ห้องสัมภาษณ์', 150],
  ['ประชุมออนไลน์', 300],
  ['หอประชุม Pitch', 500],
]
export const storageKey = 'sayhalo.practice.v1'
export const initial = { total: 150, stars: [3, 2, 0], last: null }
export function readProgress() {
  try {
    const v = JSON.parse(localStorage.getItem(storageKey))
    if (
      Number.isSafeInteger(v?.total) &&
      v.total >= 0 &&
      Array.isArray(v.stars) &&
      v.stars.length === 3 &&
      v.stars.every((n) => Number.isInteger(n) && n >= 0 && n <= 3)
    )
      return v
  } catch {}
  return initial
}
export function award(checked, seen, eligible) {
  const stars = eligible ? checked.filter(Boolean).length : 0
  const base = Math.round((50 * stars) / 3)
  const xp = seen ? base : 25 * stars
  return { stars, base, xp, bonus: xp - base }
}
export function credit(previous, index, reward, id) {
  if (previous.last === id) return previous
  return {
    total: previous.total + reward.xp,
    stars: previous.stars.map((n, i) => (i === index ? Math.max(n, reward.stars) : n)),
    last: id,
  }
}
export const level = (total) => 3 + Math.floor(total / 300)
export function clock(s) {
  return [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
