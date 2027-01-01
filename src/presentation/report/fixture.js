import { sample } from '../demo.js'

// Proposed S-14 contract. These events are scripted, never inferred from a recording.
export function example(camera = true) {
  return {
    id: crypto.getRandomValues(new Uint32Array(4)).join('-'), date: new Date().toLocaleDateString('th-TH', { dateStyle: 'medium' }),
    title: sample.topic, mock: true, uncertain: true, seconds: 180, wordCount: 405,
    fillers: [{ term: 'um', at: 14 }, { term: 'like', at: 42 }, { term: 'um', at: 74 }, { term: 'like', at: 109 }],
    pauses: [{ start: 56, end: 58.8 }, { start: 81, end: 84.2 }],
    clarity: 'ที่ 00:48 คำว่า “this one / here” อาจกำกวม ลองระบุชื่อกลุ่มตัวอย่างให้ชัดเจน',
    relevance: 'อธิบายเหตุผลที่เลือกนักศึกษาปี 1 และเชื่อมโยงกับการปรับตัวจากโรงเรียนสู่มหาวิทยาลัยได้ตรงคำถาม',
    sections: ['Intro', 'Body', 'Conclusion'],
    points: ['กลุ่มตัวอย่าง', 'วิธีสำรวจ'], missing: ['Future work'],
    before: 'We surveyed only freshman because it was easy.',
    after: 'We surveyed only first-year students because they were easy to reach.',
    camera: camera ? { gaze: 82, posture: 'ระดับไหล่สมดุล' } : null,
  }
}
