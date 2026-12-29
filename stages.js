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
  {
    id: 'interview',
    title: 'ห้องสัมภาษณ์',
    en: 'Interview',
    cost: 150,
    role: 'ผู้สมัครสหกิจศึกษา',
    level: 'กลาง',
    seconds: 90,
    person: 'Anna',
    about: 'HR',
    listener: 'HR และหัวหน้าทีมวิศวกร',
    skill: 'เล่าประสบการณ์และเชื่อมโยงกับงาน',
    question: 'Tell us about a project you worked on. Why would you like to join our team?',
    short: 'Why would you like to join our team?',
    goals: ['แนะนำตัวและสาขาที่เรียน', 'เล่าบทบาทและผลลัพธ์ในโครงการ', 'อธิบายเหตุผลที่สมัคร'],
    script: [
      'I study software engineering.',
      'I built a booking form that cut waiting time in half.',
      'I want to learn how your team tests new features.',
    ],
    success: 'Anna เข้าใจประสบการณ์และแรงจูงใจของคุณแล้ว',
    example: [128, 2, 1],
  },
  {
    id: 'meeting',
    title: 'ประชุมออนไลน์',
    en: 'Meeting',
    cost: 300,
    role: 'หัวหน้าทีม',
    level: 'กลาง',
    seconds: 120,
    person: 'Sam',
    about: 'Project Manager',
    listener: 'ทีมพัฒนาและผู้จัดการ',
    skill: 'รายงานความคืบหน้าและขอความช่วยเหลือ',
    question: 'What have you finished this week, and what is blocking the release?',
    short: 'What is blocking the release?',
    goals: ['รายงานงานที่เสร็จ', 'ระบุปัญหาและผลกระทบ', 'ขอความช่วยเหลือพร้อมกำหนดเวลา'],
    script: [
      'We finished the new dashboard.',
      'We need test data before we can release it.',
      'Could you send the sample data by Friday?',
    ],
    success: 'Sam เข้าใจอุปสรรคและกำหนดส่งงานแล้ว',
    example: [124, 3, 1],
  },
  {
    id: 'pitch',
    title: 'หอประชุม Pitch',
    en: 'Pitch',
    cost: 500,
    role: 'ผู้ก่อตั้งสตาร์ตอัป',
    level: 'ยาก',
    seconds: 180,
    person: 'Kim',
    about: 'Investor',
    listener: 'นักลงทุนและกรรมการ',
    skill: 'นำเสนอคุณค่าและชวนผู้ฟังลงมือทำ',
    question: 'What problem are you solving and why should we support your idea?',
    short: 'Why should we support your idea?',
    goals: ['เปิดด้วยปัญหาของผู้ใช้', 'อธิบายทางออกและจุดเด่น', 'ปิดด้วยข้อเสนอที่ชัดเจน'],
    script: [
      'Students rarely get to practice speaking in public.',
      'Our app simulates real talks and gives instant feedback.',
      'Help us run a pilot in ten schools.',
    ],
    success: 'Kim เห็นคุณค่าของแนวคิดและเข้าใจข้อเสนอแล้ว',
    example: [130, 3, 2],
  },
]
export function access(progress, stage) {
  const locked = !!stage.cost && !progress.unlocked.includes(stage.id)
  return { locked, missing: locked ? Math.max(0, stage.cost - progress.available) : 0 }
}
export function unlock(progress, stage) {
  const { locked, missing } = access(progress, stage)
  if (!locked || missing) return progress
  return {
    ...progress,
    available: progress.available - stage.cost,
    unlocked: [...progress.unlocked, stage.id],
  }
}
export const storageKey = 'sayhalo.practice.v1'
export const initial = {
  total: 150,
  available: 150,
  unlocked: [],
  stars: [3, 2, 0, 0, 0, 0],
  last: null,
}
export function readProgress() {
  try {
    const v = JSON.parse(localStorage.getItem(storageKey))
    if (
      Number.isSafeInteger(v?.total) &&
      v.total >= 0 &&
      Array.isArray(v.stars) &&
      [3, stages.length].includes(v.stars.length) &&
      v.stars.every((n) => Number.isInteger(n) && n >= 0 && n <= 3)
    ) {
      const unlocked = stages.filter(
        (s) => s.cost && Array.isArray(v.unlocked) && v.unlocked.includes(s.id),
      )
      const spent = unlocked.reduce((sum, s) => sum + s.cost, 0)
      if (spent > v.total) return initial
      return {
        total: v.total,
        available: v.total - spent,
        last: v.last,
        unlocked: unlocked.map((s) => s.id),
        stars: stages.map((_, i) => v.stars[i] ?? 0),
      }
    }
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
    ...previous,
    available: previous.available + reward.xp,
    total: previous.total + reward.xp,
    stars: previous.stars.map((n, i) => (i === index ? Math.max(n, reward.stars) : n)),
    last: id,
  }
}
export const level = (total) => 3 + Math.floor(total / 300)
export function clock(s) {
  return [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
