import React, { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, CircleAlert, Eye, ListChecks, MessageCircle, RotateCcw, Search, Target } from 'lucide-react'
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
  const counts = [...new Set(fillers.map(f => f.term))].map(term =>
    term + ' × ' + fillers.filter(f => f.term === term).length)
  function save() {
    try {
      saveRound(summary(input))
      location.assign('./s16a.html')
    } catch { setError(true) }
  }

  return <main className="s15">
    <header>
      <button aria-label="ย้อนกลับ" onClick={back}><ArrowLeft size={18}/></button>
      <h1>รายงานผลการนำเสนอ</h1>
      <div>ขั้นที่ 5/5 • พรีเซนต์จริง <span aria-hidden="true">● ● ● ● ▬</span></div>
    </header>
    <article>
      <Card icon={BookOpen} title={input.title}>
        {input.mock && <strong className="notice">ข้อมูลจำลอง • ตัวอย่างแยกจากรอบซ้อมของคุณ ไม่มีการวิเคราะห์เสียงหรือภาพจริง</strong>}
        {input.uncertain && <p className="notice"><CircleAlert size={14}/> บางช่วงอาจถอดเสียงคลาดเคลื่อน (เช่น ศัพท์เฉพาะหรือภาษาไทย) โปรดเทียบกับข้อมูลจริงก่อนปรับบทพูด</p>}
      </Card>
      {wpm === null ? <section role="alert">ไม่พบเสียงพูดภาษาอังกฤษชัดเจน กรุณาลองใหม่</section> : <>
        <div className="metrics">
          <section>ความเร็ว<b>{wpm} WPM</b><em>{pace}</em><small>(120–150)</small></section>
          <section>คำฟุ่มเฟือย<b>{fillers.length} ครั้ง</b>{counts.join(', ') || 'ไม่พบคำฟุ่มเฟือย'}</section>
          <section>ช่วงหยุด &gt; 2 วิ<b>{pauses.length} ครั้ง</b>{pauses.map(p => time(p.start)).join(', ') || 'ไม่พบช่วงหยุดยาว'}</section>
        </div>
        <details>
          <summary>ที่มาของตัวเลขและช่วงเวลา</summary>
          <p>{input.wordCount} คำ × 60 ÷ {input.seconds} วินาที = {wpm} WPM (ปัดเป็นจำนวนเต็ม)</p>
          {fillers.map((f,i) => <span key={i}>{time(f.at)} · {f.term}　</span>)}
          {pauses.map((p,i) => <p key={i}>หยุดที่ {time(p.start)}–{time(p.end)} นาน {(p.end-p.start).toFixed(1)} วินาที</p>)}
        </details>
        {input.clarity && <Card icon={Search} title="ความชัดเจน (Clarity)">{input.clarity}</Card>}
        {input.relevance && <Card icon={Target} title="ความตรงประเด็น (Relevance)">{input.relevance}</Card>}
        {input.sections && <Card icon={ListChecks} title="โครงสร้าง & Key Points">
          {input.sections.map(s => <em key={s}><CheckCircle2 size={12}/> {s}</em>)}
          {input.points && input.missing && <p>ครบ {input.points.length}/{input.points.length + input.missing.length} ประเด็น {input.missing.length > 0 && '(ขาด ' + input.missing.join(', ') + ')'}</p>}
        </Card>}
        {input.before && input.after && <Card icon={MessageCircle} title="ตัวอย่างปรับประโยค">
          <p lang="en">พูดเดิม “{input.before}”</p><p className="improved" lang="en">แนะนำ “{input.after}”</p>
        </Card>}
        {input.camera && <Card icon={Eye} title="ภาษากายเบื้องต้น (เมื่อเปิดกล้อง)">
          สัดส่วนมองกล้อง {input.camera.gaze}% • {input.camera.posture}
        </Card>}
        <Card icon={RotateCcw} title="ลองปรับในรอบถัดไป">
          {wpm > 150 ? 'ลดความเร็วและแบ่งประโยคยาวเป็นวลีสั้น ๆ' : wpm < 120 ? 'ลองเชื่อมวลีให้ต่อเนื่องขึ้น' : 'รักษาจังหวะการพูดในช่วง 120–150 WPM'}
          {fillers.length > 0 && <p>ลองเว้นจังหวะสั้น ๆ แทนคำว่า “{fillers[0].term}” ที่ {time(fillers[0].at)}</p>}
          {pauses.length > 0 && <p>ทบทวนช่วง {time(pauses[0].start)} ว่าตั้งใจหยุดเพื่อเน้นประเด็นหรือไม่</p>}
        </Card>
      </>}
      {error && <p role="alert">บันทึกไม่ได้ โปรดตรวจสอบพื้นที่จัดเก็บในเบราว์เซอร์แล้วลองอีกครั้ง</p>}
      <footer>
        <button onClick={retry}><RotateCcw size={16}/>ซ้อมอีกครั้ง</button>
        {wpm !== null && input.mock && <button onClick={save}>บันทึกและดู Dashboard <ArrowRight size={16}/></button>}
      </footer>
    </article>
  </main>
}
