export const stages = [
  {
    id: 'cafe',
    title: 'ร้านกาแฟ',
    en: 'Cafe',
    role: 'บาริสต้า (Barista)',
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
    topic: 'แนะนำเครื่องดื่มให้ลูกค้า',
    script: [
      'Welcome to our campus cafe! Would you like something hot or iced today? Do you prefer a sweet drink or something a little lighter?',
      'I recommend our iced green tea latte. We mix fresh milk with green tea and ice. It tastes creamy and it is not too sweet.',
      'A regular cup costs fifty five baht. Would you like to try one? Thank you for visiting us today!',
    ],
    sample:
      'Hello and welcome to our campus cafe. Would you like something hot or cold? Um, do you usually prefer sweet drinks or something a little lighter? I recommend our iced green tea latte. It has fresh milk and green tea, so it tastes creamy. We can make it with less sugar if you like. A regular cup costs fifty five baht. Would you like to try one today? We can also make it with oat milk. You know, it goes really well with our cookies. Thank you for coming in and enjoy your drink!',
    gaps: [[10, 12.6]],
    hint: 'Would you like it hot or iced?',
    revision: '“This one is good.” → “I recommend the green tea latte because it is creamy.”',
    success: 'ยอดเยี่ยม! Alex เข้าใจเมนูชัดเจนและสั่งเครื่องดื่มเรียบร้อย',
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
    topic: 'บอกทางไปห้องสมุด',
    script: [
      'Hi there! Welcome to our campus. Are you looking for the library where the workshop is taking place today? I can show you the way.',
      'Go straight along this path until you reach the fountain. Turn left there and walk past the small garden.',
      'The library is on your right, under the clock tower. Can you see it from here? Does that make sense?',
    ],
    sample:
      'Hi there, welcome to our campus! You are looking for the library for the workshop today, right? I can help you find it. First, go straight down this path past the cafe. When you reach the fountain, turn left. Um, keep walking past the little garden and look to your right. The building with the big clock tower is the library. You can enter through the glass doors. The walk takes about five minutes from here. Can you see the tower? Does that make sense? Have a great time at the workshop!',
    gaps: [
      [8, 10.2],
      [27, 29.5],
    ],
    hint: 'Turn left at the fountain.',
    revision: '“Turn over there.” → “Turn left at the fountain and look for the clock tower.”',
    success: 'บอกทางได้ชัดเจน! Mia เห็นหอนาฬิกาและไปถึงห้องสมุดทันเวลา',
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
    topic: 'แลกเปลี่ยนความคิดเห็นเรื่องการเรียนกลุ่ม',
    script: [
      'I prefer studying in small groups, especially when we are preparing for a difficult exam. Listening to different ideas helps me see what I might have missed.',
      'For example, last week I struggled with a math problem. A friend drew a diagram and explained it step by step. Later, I helped her practise an English presentation. Teaching each other made the lesson easier to remember.',
      'That is why I think group study works well for us. What do you think? Would you rather study alone or with friends?',
    ],
    sample:
      'In my opinion, studying in small groups is a good way to prepare for a difficult exam. We learn from each other because each person has a different way of explaining things. Um, last week I was stuck on a math problem. For example, my friend drew a simple diagram and I finally understood the question. Then I helped her practise an English presentation. Uh, teaching each other made the lesson easier to remember. I still study alone when I need to read quietly. That is why I prefer group study for difficult topics. What do you think? Do you learn more on your own or with friends?',
    gaps: [
      [14, 16.6],
      [30, 33],
    ],
    hint: 'I prefer group study because we can help each other.',
    revision:
      '“Groups are better.” → “I prefer small groups because we can explain difficult ideas to each other.”',
    success: 'อธิบายได้เห็นภาพ! Dr. Lee และเพื่อน ๆ พร้อมแลกเปลี่ยนความคิดเห็น',
  },
]
export const locked = [
  ['ห้องสัมภาษณ์', 150],
  ['ประชุมออนไลน์', 300],
  ['หอประชุม Pitch', 500],
]
export const storageKey = 'sayhalo.practice.v1'
// Migrate existing map saves in place. Only aggregate progress is persisted.
export const initial = { total_exp: 150, available_exp: 150, stars: [3, 2, 0], last: null }
export function readProgress() {
  try {
    const v = JSON.parse(localStorage.getItem(storageKey))
    const total = v?.total_exp ?? v?.total
    const available = v?.available_exp ?? total
    if (
      Number.isSafeInteger(total) &&
      total >= 0 &&
      Number.isSafeInteger(available) &&
      available >= 0 &&
      available <= total &&
      Array.isArray(v.stars) &&
      v.stars.length === 3 &&
      v.stars.every((n) => Number.isInteger(n) && n >= 0 && n <= 3)
    ) {
      return { total_exp: total, available_exp: available, stars: v.stars, last: v.last ?? null }
    }
  } catch {}
  return initial
}
export function credit(previous, index, reward, id) {
  if (previous.last === id || !reward.xp) return previous
  return {
    total_exp: previous.total_exp + reward.xp,
    available_exp: previous.available_exp + reward.xp,
    stars: previous.stars.map((n, i) => (i === index ? Math.max(n, reward.stars) : n)),
    last: id,
  }
}
export const level = (total) => 3 + Math.floor(total / 300)
export function clock(s) {
  return [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
