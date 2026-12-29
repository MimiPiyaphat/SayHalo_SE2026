import React from 'react'
import { Star, CircleCheck, BookOpen, ChevronDown, RotateCw } from 'lucide-react'
import { Heading, Scene } from './PracticeParts.jsx'
import { level } from './progress.js'
import Feedback from './Feedback.jsx'
import { clock } from '../shared/clock.js'
import { MIN_SECONDS, MIN_WORDS } from './assessment.js'

export default function PracticeReport({
  s,
  result: r,
  progress: p,
  saved,
  restart,
  onMap,
  audio,
}) {
  const { stars, xp, matched } = r
  return (
    <>
      <Heading title={'สรุปผลภารกิจ: ' + s.title} step={3} complete={stars === 3} />
      <div className="content result">
        <div className="panel story">
          <Scene s={s} end={stars === 3} />
          <h2>{r.reason || (stars === 3 ? s.success : 'ดีมาก! ลองเก็บประเด็นที่เหลืออีกครั้ง')}</h2>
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
            {xp === 75
              ? '50 พื้นฐาน + 25 โบนัสพูดเอง'
              : xp === 50
                ? '50 พื้นฐาน • เปิดสคริปต์แล้ว'
                : 'ลองฝึกอีกครั้งเพื่อรับรางวัล'}
          </div>
          <progress value={p.total % 300} max="300" />
          <div>
            Level {level(p.total)} • {p.total % 300} / 300 EXP (Available {p.available} EXP)
          </div>
          {!saved && <small>เบราว์เซอร์ไม่อนุญาตให้บันทึกความคืบหน้า</small>}
        </div>
        <div>
          <small className="demoLabel">
            {r.mic ? 'บทถอดเสียงจำลองและระดับเสียง' : 'ข้อมูลจากบทพูดจำลอง'} • AI จำลอง
          </small>
          <div className="stats">
            <div className="panel">
              <b>{r.wpm ?? '—'} WPM</b>
              <span className="pill green">{r.pace || 'ไม่มีข้อมูล'}</span>
            </div>
            <div className="panel">
              คำฟุ่มเฟือย<b>{r.hits.length} ครั้ง</b>
            </div>
            <div className="panel">
              ช่วงหยุด &gt;2 วิ<b>{r.pauses.length} ครั้ง</b>
            </div>
          </div>
        </div>
        <div className="panel recap">
          <h2>
            <CircleCheck />
            AI จำลองตรวจพบ {r.covered}/3 ประเด็น • {r.count} คำ • {clock(Math.floor(r.elapsed))}
          </h2>
          {s.goals.map((g, i) => (
            <p key={g} className={matched[i] ? 'hit' : ''}>
              {matched[i] ? '✓ พบ' : 'ฝึกเพิ่ม'} • {g}
            </p>
          ))}
          {audio && <audio controls src={audio} aria-label="ฟังเสียงที่อัดไว้" />}
          {r.uncertain && (
            <p className="soft" role="alert">
              พบคำไทยปนอยู่ บางช่วงอาจคลาดเคลื่อน โปรดเทียบกับบทพูดจริง
            </p>
          )}
          <Feedback s={s} r={r} />
          <details className="soft">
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
              ฝึกอย่างน้อย {MIN_SECONDS} วินาที มีคำอังกฤษต้นฉบับอย่างน้อย {MIN_WORDS} คำ และพบอย่างน้อย 1 ประเด็น
              จึงได้ดาวข้อละ 1 ดวงตามคำสำคัญในบทถอดเสียงจำลอง
            </p>
            <p>เมื่อผ่านจะได้ 75 EXP ถ้าเคยเปิดสคริปต์ในรอบนี้จะได้ 50 EXP แม้ปิดไปแล้ว จำนวนดาวไม่เปลี่ยน EXP</p>
            <p>แผนที่เก็บดาวสูงสุด เพิ่ม EXP ทั้งยอดสะสมและยอดใช้ได้ครั้งเดียวต่อรอบ ทุก 300 EXP ขึ้น 1 เลเวล</p>
            <p>
              เวลาฝึกไม่นับช่วงกดพัก ความเร็วและคำฟุ่มเฟือยคำนวณจากบทถอดเสียงจำลอง ไมค์ตรวจระดับเสียงเบื้องต้น
              แยกเสียงรบกวนจากคำพูดไม่ได้
            </p>
          </details>
        </div>
      </div>
      <div className="actions">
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
