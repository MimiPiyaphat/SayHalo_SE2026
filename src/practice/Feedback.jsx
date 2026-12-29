import React from 'react'
import { ChevronDown } from 'lucide-react'
import { clock } from '../shared/clock.js'
export default function Feedback({ s, r }) {
  const groups = new Map()
  for (const { term, at } of r.hits) {
    if (!groups.has(term)) groups.set(term, [])
    groups.get(term).push(clock(Math.floor(at)))
  }
  const stamp = (t) => clock(Math.floor(t)) + '.' + String(Math.floor(t * 10) % 10)
  return (
    <>
      <h2>สิ่งที่ทำได้ดี</h2>
      <p>
        {r.covered ? 'สื่อสารได้ ' + r.covered + ' จาก 3 ประเด็น' : 'คุณฝึกจนจบรอบแล้ว'}
        {r.pace === 'เหมาะสม' ? ' • ความเร็วพอดี' : ''}
      </p>
      {!r.hits.length && r.count > 0 && <p>เยี่ยมมาก ไม่พบคำฟุ่มเฟือย</p>}
      <h2>จุดที่พัฒนาได้</h2>
      <p>
        {r.reason ||
          (r.covered < 3
            ? 'ลองเพิ่มประเด็นที่ยังขาด'
            : r.wpm < 120
              ? 'ลองเชื่อมประโยคให้ต่อเนื่องขึ้น'
              : r.wpm > 150
                ? 'ลดความเร็วและเว้นจังหวะระหว่างประโยค'
                : 'ลองใช้คำใหม่เพื่อสื่อความหมายเดิม')}
      </p>
      <p lang="en">{s.hint}</p>
      <details>
        <summary>
          วิเคราะห์เนื้อหา • AI จำลอง <ChevronDown />
        </summary>
        {!r.short && (
          <p>
            {['เปิดเรื่อง', 'เนื้อหา', 'สรุป']
              .map((label, i) => label + (r.matched[i] ? ' ✓' : ' –'))
              .join(' • ')}{' '}
            ลองตัดรายละเอียดรองให้เหลือหนึ่งตัวอย่าง
          </p>
        )}
        <p>
          ความชัดเจน (Clarity) •{' '}
          {r.short
            ? 'มีน้อยกว่า 20 คำ ยังประเมินโครงเรื่องไม่ได้'
            : r.matched.every(Boolean)
              ? 'มีทั้งช่วงเปิด เนื้อหา และสรุป'
              : 'ลองเรียงประเด็นตามโครงเรื่องให้ครบ'}
        </p>
        <p>
          ความตรงประเด็น (Relevance) • พบคำสำคัญใน {r.covered}/3 ข้อของหัวข้อ “{s.topic}”
        </p>
        <p>ตัวอย่างปรับประโยค</p>
        <p lang="en">{s.revision}</p>
      </details>
      <details>
        <summary>
          ความเร็ว คำแทรก และช่วงหยุด <ChevronDown />
        </summary>
        <p>
          ความเร็ว • {r.count} คำ ÷ {r.elapsed.toFixed(2)} วินาที × 60{' '}
          {r.wpm !== null ? '≈ ' + r.wpm + ' WPM' : ''} (แนะนำ 120–150 WPM)
        </p>
        <p>คำแทรก • ตรวจ um, uh, like, you know จากต้นฉบับ เวลาโดยประมาณตามตำแหน่งคำ</p>
        {[...groups].map(([k, t]) => (
          <p key={k}>
            {k} × {t.length} • {t.join(', ')}
          </p>
        ))}
        <p>
          ช่วงเงียบเกิน 2 วินาที • {r.pauses.length} ครั้ง {r.mic ? 'โดยประมาณจากระดับเสียง' : 'จากเดโม'}
        </p>
        {r.pauses.map(([a, b]) => (
          <p key={a}>
            {stamp(a)} – {stamp(b)} ({(b - a).toFixed(2)} วินาที)
          </p>
        ))}
      </details>
    </>
  )
}
