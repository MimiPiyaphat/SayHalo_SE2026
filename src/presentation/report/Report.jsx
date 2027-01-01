import React, { useState } from 'react'
import { ArrowLeft, CheckCircle2, CircleAlert, Eye, ListChecks, MessageCircle, RotateCcw, Search, Target } from 'lucide-react'
import { clock } from '../../shared/clock.js'
import { evaluate, summary } from './model.js'
import { saveRound } from './storage.js'
import '../../styles/report.css'

const time = seconds => clock(Math.floor(seconds)) +
  (Number.isInteger(seconds) ? '' : String(seconds).slice(String(Math.floor(seconds)).length))
function Card({ icon: Icon, title, children }) {
  return <section><h2><Icon size={17} />{title}</h2>{children}</section>
}

export default function Report({ input, back, retry }) {
  const [error, setError] = useState(false)
  const { wpm, pace, fillers, pauses } = evaluate(input)
  const occurrences = new Map()
  for (const { term, at } of fillers) {
    if (!occurrences.has(term)) occurrences.set(term, [])
    occurrences.get(term).push(time(at))
  }
  function save() {
    try {
      saveRound(summary(input))
      location.assign('./s16a.html')
    } catch { setError(true) }
  }

  return <main className="s15">
    <header>
      <button aria-label="ย้อนกลับ" onClick={back}><ArrowLeft size={18}/></button>
      <h1>ผลการพรีเซนต์</h1>
    </header>
    <article>
      <div className="topic">
        <h2>{input.title}</h2>
        {input.mock && <strong>ข้อมูลจำลอง • ไม่มีการวิเคราะห์เสียงหรือภาพจริง</strong>}
      </div>
      {wpm === null ? <section role="alert">ไม่พบเสียงพูดภาษาอังกฤษชัดเจน กรุณาลองใหม่</section> : <>
        <div className="metrics">
          <section><b>{wpm}</b>WPM<small>{pace}</small></section>
          <section><b>{fillers.length}</b>คำฟุ่มเฟือย<small>ครั้ง</small></section>
          <section><b>{pauses.length}</b>หยุดนาน<small>เกิน 2 วินาที</small></section>
        </div>
        <section className="advice">
          <h2><Target />คำแนะนำหลัก</h2>
          {wpm > 150 ? 'ลองพูดช้าลง โดยแบ่งประโยคยาวเป็นวลีสั้น ๆ' : wpm < 120 ? 'ลองพูดวลีที่มีใจความเดียวกันให้ต่อเนื่องขึ้น' : 'รักษาจังหวะเดิม แล้วลองเน้นคำสำคัญในแต่ละประโยค'}
        </section>
        <details>
          <summary>วิเคราะห์การพูด</summary>
          {input.uncertain && <p className="notice"><CircleAlert size={14}/> บางช่วงอาจถอดเสียงคลาดเคลื่อน (เช่น ศัพท์เฉพาะหรือภาษาไทย) โปรดเทียบกับข้อมูลจริงก่อนปรับบทพูด</p>}
          <p><strong>ความเร็วในการพูด</strong></p>
          <p>พูดเฉลี่ย {wpm} คำต่อนาที (WPM) {wpm < 120 ? 'ช้ากว่า' : wpm > 150 ? 'เร็วกว่า' : 'อยู่ใน'}ช่วงเป้าหมาย 120–150 คำต่อนาที</p>
          <p><strong>คำฟุ่มเฟือย</strong></p>
          {!fillers.length && <p>ไม่พบคำฟุ่มเฟือย</p>}
          {[...occurrences].map(([term, times]) => <p key={term}>
            “{term}” {times.length} ครั้ง<br />พบที่ {times.join(', ')}
          </p>)}
          <p><strong>ช่วงหยุดพูดเกิน 2 วินาที</strong></p>
          {!pauses.length && <p>ไม่พบช่วงหยุดยาว</p>}
          {pauses.map((p,i) => <p key={i}>เริ่มที่ {time(p.start)} หยุดนาน {Number((p.end - p.start).toFixed(6))} วินาที</p>)}
          {input.clarity && <Card icon={Search} title="ความชัดเจน (Clarity)">{input.clarity}</Card>}
          {input.relevance && <Card icon={Target} title="ความตรงประเด็น (Relevance)">{input.relevance}</Card>}
          {input.sections && <Card icon={ListChecks} title="โครงสร้าง & Key Points">
            {input.sections.map(s => <em key={s}><CheckCircle2 size={12}/> {s}</em>)}
            {input.points && input.missing && <p>ครบ {input.points.length}/{input.points.length + input.missing.length} ประเด็น {input.missing.length > 0 && '(ขาด ' + input.missing.join(', ') + ')'}</p>}
          </Card>}
        </details>
        {input.camera && <details>
          <summary>กล้องและภาษากาย</summary>
          <p><Eye /> สัดส่วนมองกล้อง {input.camera.gaze}% • {input.camera.posture}</p>
        </details>}
        <details>
          <summary>คำแนะนำเพิ่มเติม</summary>
          {input.before && input.after && <Card icon={MessageCircle} title="ตัวอย่างปรับประโยค">
            <p lang="en">พูดเดิม “{input.before}”</p><p className="improved" lang="en">แนะนำ “{input.after}”</p>
          </Card>}
          {fillers.length > 0 && <p>ลองซ้อมประโยคเดิมโดยเว้นจังหวะสั้น ๆ แทนคำว่า “{fillers[0].term}”</p>}
          {pauses.length > 0 && <p>จดคำแรกของประเด็นถัดไปไว้ในบท แล้วลองซ้อมพูดเชื่อมสองประเด็นเข้าด้วยกัน</p>}
          {!fillers.length && !pauses.length && !(input.before && input.after) && <p>ไม่มีคำแนะนำเพิ่มเติมในรอบนี้</p>}
        </details>
      </>}
      {error && <p role="alert">บันทึกไม่ได้ โปรดตรวจสอบพื้นที่จัดเก็บในเบราว์เซอร์แล้วลองอีกครั้ง</p>}
      <footer>
        <button onClick={retry}><RotateCcw size={16}/>ซ้อมอีกครั้ง</button>
        {wpm !== null && input.mock && <button onClick={save}>บันทึกผล</button>}
      </footer>
    </article>
  </main>
}
