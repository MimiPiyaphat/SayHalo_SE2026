import React from 'react'
import { BookOpen, ChevronDown, CircleCheck, RotateCw, Star } from 'lucide-react'
import { Heading, Scene } from './PracticeParts.jsx'
import { level } from './progress.js'
import { clock } from '../shared/clock.js'

export default function Summary({ s, result: r, progress: p, saved, restart, onMap, audio }) {
  const { stars, xp, base, bonus, eligible, checked } = r
  return (
    <>
      <Heading title={'สรุปผลภารกิจ: ' + s.title} step={3} complete={stars === 3} />
      <div className="content result">
        <div className="panel story">
          <Scene s={s} end={stars === 3} />
          <h2>
            {!eligible
              ? 'ตรวจไม่พบเสียงเพียงพอ ลองเช็กไมค์แล้วฝึกอีกครั้ง'
              : stars === 3
                ? s.success
                : stars
                  ? 'อีกนิดเดียว! ลองฝึกประเด็นที่เหลืออีกครั้ง'
                  : 'ยังไม่ได้เช็กประเด็น ลองฝึกใหม่แล้วแตะข้อที่พูดแล้ว'}
          </h2>
        </div>
        <div className="panel reward">
          <div className="row" aria-label={stars + ' ดาว'}>
            {[1, 2, 3].map((i) => (
              <Star
                key={i}
                fill={i <= stars ? '#ffb626' : 'none'}
                className={i > stars ? 'empty' : ''}
              />
            ))}
          </div>
          <b className="amount">+{xp} EXP</b>
          <div>
            ({base} พื้นฐาน{bonus ? ' + ' + bonus + ' โบนัสพูดเอง' : r.seen ? ' • เปิดสคริปต์แล้ว' : ''})
          </div>
          <progress value={p.total % 300} max="300" />
          <div>
            Level {level(p.total)} • {p.total % 300} / 300 EXP (Available {p.available} EXP)
          </div>
          {!saved && <small>เบราว์เซอร์ไม่อนุญาตให้บันทึกความคืบหน้า</small>}
        </div>
        <div>
          <small className="demoLabel">สถิติตัวอย่างจากเดโม • ไม่ได้วิเคราะห์เสียงจริง</small>
          <div className="stats">
            <div className="panel">
              <b>{s.example[0]} WPM</b>
              <span className="pill green">เหมาะสม</span>
            </div>
            <div className="panel">
              คำฟุ่มเฟือย<b>{s.example[1]} ครั้ง</b>
            </div>
            <div className="panel">
              ช่วงหยุด &gt;2 วิ<b>{s.example[2]} ครั้ง</b>
            </div>
          </div>
        </div>
        <div className="panel recap">
          <h2>
            <CircleCheck />
            ผ่าน {stars}/3 ประเด็นภารกิจ • {clock(r.elapsed)}
          </h2>
          {s.goals.map((g, i) => (!checked[i] || !eligible ? <p key={g}>ฝึกเพิ่ม • {g}</p> : null))}
          {audio && <audio controls src={audio} aria-label="ฟังเสียงที่อัดไว้" />}
          <details className="soft" open>
            <summary>
              <BookOpen />
              ตัวอย่างบทพูดแนะนำ (Sample Answer) <ChevronDown />
            </summary>
            <p lang="en">“{s.script.join(' ')}”</p>
          </details>
          <details>
            <summary>
              ดาวและ EXP คิดอย่างไร?
              <ChevronDown />
            </summary>
            <p>
              ใช้รายการที่คุณเช็กเอง ข้อละ 1 ดาว{' '}
              {r.mic
                ? 'ต้องตรวจพบระดับเสียงรวมอย่างน้อย 0.4 วินาที ระบบยังแยกเสียงพูดจากเสียงรบกวนไม่ได้'
                : 'โหมดเดโมไม่ใช้ไมโครโฟน'}
            </p>
            <p>
              พูดเองได้ 25 EXP ต่อข้อ เปิดสคริปต์แล้วได้ 50 × จำนวนดาว ÷ 3 ปัดเป็นจำนวนเต็ม แม้ปิดสคริปต์ภายหลังก็ตาม
            </p>
            <p>แผนที่แสดงดาวสูงสุด รับ EXP หนึ่งครั้งต่อรอบที่จบ ทุก 300 EXP ขึ้น 1 เลเวล</p>
            <p>
              เวลามาจากตัวจับเวลาที่ไม่นับตอนพัก ส่วนความเร็วเป็นคำต่อนาที (WPM) จำนวนคำฟุ่มเฟือย และช่วงเงียบเกิน 2
              วินาที เป็นค่าตัวอย่างตามด่าน ไม่มีผลต่อดาวหรือ EXP
            </p>
          </details>
        </div>
      </div>
      <div className="actions">
        <button disabled className="link">
          ดูรายงานวิเคราะห์ละเอียด (เร็ว ๆ นี้)
        </button>
        <div className="row">
          <button onClick={restart}>
            <RotateCw />
            ฝึกอีกครั้ง
          </button>
          <button className="primary" onClick={onMap}>
            กลับหน้าแผนที่ →
          </button>
        </div>
      </div>
    </>
  )
}
