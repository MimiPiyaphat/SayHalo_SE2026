import React, { useState } from 'react'
import {
  ArrowLeft, ChartColumn, Clock, Eye, Gauge, Mic, Scale, Trash2, TrendingDown,
} from 'lucide-react'
import { clock } from '../shared/clock'
import { historyRows, removeRound } from './report/storage.js'
import '../styles/dashboard.css'

const practice = [
  { title: 'Campus Life', date: '8 ธ.ค. 2569', seconds: 154, wpm: 110, fillers: 9, pauses: 5 },
  { title: 'First-year Student Survey', date: '15 ธ.ค. 2569', seconds: 170, wpm: 125, fillers: 6, pauses: 3, gaze: 80 },
  { title: 'Smart Farm IoT Proposal', date: '24 ธ.ค. 2569', seconds: 180, wpm: 135, fillers: 4, pauses: 2, gaze: 84 },
]

function Overview({ rounds }) {
  const latest = rounds.at(-1)
  const average = Math.round(rounds.reduce((sum, r) => sum + r.seconds, 0) / rounds.length)
  const speed = latest.wpm < 120 ? 'ช้าไป' : latest.wpm > 150 ? 'เร็วไป' : 'เหมาะสม'
  const change = rounds[0].fillers ? Math.round(100 * (latest.fillers / rounds[0].fillers - 1)) : null
  const metrics = [
    [Mic, rounds.length + ' รอบทั้งหมด', 'พรีเซนต์จริง'],
    [Clock, 'เฉลี่ย ' + clock(average).replace(/^0/, '') + ' นาที', 'เป้าหมาย 3 นาที'],
    [Gauge, latest.wpm + ' WPM', speed],
    [TrendingDown, rounds.length === 1 || change === null ? latest.fillers + ' ครั้ง' : change === 0 ? 'เท่าเดิม' : (change < 0 ? 'ลดลง ' : 'เพิ่มขึ้น ') + Math.abs(change) + '%', 'คำฟุ่มเฟือย'],
  ]
  return <section className="practice-metrics" aria-label="สรุปการซ้อม">
    {metrics.map(([Icon, value, label]) => (
      <article key={value}>
        <Icon size={32} />
        <div><strong>{value}</strong><p>{label}</p></div>
      </article>
    ))}
  </section>
}

function Trends({ rounds }) {
  const cameras = rounds.filter(r => r.gaze != null)
  const gaze = Math.round(cameras.reduce((sum, r) => sum + r.gaze, 0) / cameras.length)
  const points = rounds.map((r, i) => ({
    x: 40 + (i + 0.5) * 260 / rounds.length,
    y: 100 - (r.wpm - 100) * 1.4,
    ...r,
  }))
  const path = points.map(p => p.x + ',' + p.y).join(' ')
  return <>
    <section>
      <h2>แนวโน้มความเร็วการพูด<br />(WPM Trend)<small>ช่วงเหมาะสม 120–150</small></h2>
      <svg viewBox="0 0 320 140" role="img" aria-label={'ความเร็วแต่ละรอบ ' + rounds.map(r => r.wpm).join(', ') + ' คำต่อนาที'}>
        <rect x="40" y="30" width="260" height="42" fill="#e6f4ea" />
        {[150, 120, 100].map(n => <g key={n} transform={'translate(0 ' + (100 - (n - 100) * 1.4) + ')'}>
          <text x="25" y="4">{n}</text>
          <path d="M40 0H300" stroke="#d8e4cf" strokeDasharray="3 3"/>
        </g>)}
        <polygon points={points[0].x + ',100 ' + path + ' ' + points.at(-1).x + ',100'} fill="#bb4b1515"/>
        <polyline points={path} stroke="#b84a14" fill="none" strokeWidth="3"/>
        {points.map(({ x, y, wpm }, i) => <g key={i}>
          <circle cx={x} cy={y} r="5" fill={i === points.length - 1 ? '#1e6b43' : 'white'} stroke={i === points.length - 1 ? 'white' : '#b84a14'} strokeWidth="2"/>
          <text x={x} y={y - 10} fontWeight="bold">{wpm}</text>
          <text x={x} y="121">รอบ {i + 1}</text>
        </g>)}
      </svg>
    </section>
    <section>
      <h2>คำฟุ่มเฟือย &amp; ช่วงหยุด &gt;2วิ <span>🟧 คำฟุ่มเฟือย　🟨 หยุด &gt;2วิ</span></h2>
      <svg viewBox="0 0 320 132" role="img" aria-label={rounds.map(r => 'คำฟุ่มเฟือย ' + r.fillers + ' หยุด ' + r.pauses + ' ครั้ง').join(', ')}>
        {rounds.map((r, i) => <g key={r.id ?? r.title} transform={'translate(' + (i + 0.5) * 320 / rounds.length + ' 0)'}>
          {[r.fillers, r.pauses].map((count, j) => <g key={j} transform={'translate(' + (j ? 11 : -11) + ' 0)'}>
            <rect x="-9" y={102 - count * 9} width="18" height={count * 9} rx="4" fill={j ? '#ffbc21' : '#b84a14'}/>
            <text y={96 - count * 9}>{count}</text>
          </g>)}
          <text y="120">รอบ {i + 1}</text>
        </g>)}
      </svg>
      <p><Eye size={16}/>อัตราการมองกล้องเฉลี่ย (รอบเปิดกล้อง) {cameras.length ? gaze + '%' : '—'}</p>
    </section>
  </>
}

export default function Dashboard() {
  const [rounds, setRounds] = useState(() => [...practice, ...historyRows()])
  return <main className="practice-dashboard">
    <header><button onClick={() => location.assign('./')} aria-label="กลับหน้าหลัก"><ArrowLeft size={18}/></button>
      <h1>แดชบอร์ดและประวัติการซ้อม</h1>
    </header>
    <div className="practice-tabs">
      <button aria-pressed="true"><ChartColumn size={15}/>ภาพรวม &amp; ประวัติ</button>
      <button disabled><Scale size={15}/>เปรียบเทียบ 2 รอบ</button>
    </div>
    {rounds.length > 0 && <>
      <Overview rounds={rounds}/>
      {rounds.length > 5 && <p>กราฟแสดง 5 รอบล่าสุด</p>}
      <Trends rounds={rounds.slice(-5)}/>
    </>}
    <h2>ประวัติการฝึกซ้อมล่าสุด <span>ข้อมูลจำลอง</span></h2>
    {!rounds.length && <section>ยังไม่มีประวัติการซ้อม</section>}
    {rounds.slice().reverse().map(r => <article key={r.id ?? r.title}>
      <details>
        <summary>{r.title}</summary>
        <p>เวลา {clock(r.seconds)} นาที · คำฟุ่มเฟือย {r.fillers} ครั้ง · หยุดเกิน 2 วินาที {r.pauses} ครั้ง</p>
      </details>
      <div className="session-actions">
        พรีเซนต์จริง · {r.date} · {r.wpm} WPM
        <button disabled>เทียบ</button>
        <button aria-label={'ลบ ' + r.title} onClick={() => {
          if (window.confirm('ลบข้อมูลจำลอง ' + r.title + ' รอบนี้ไหม?')) {
            try {
              if (r.id) removeRound(r.id)
            } catch {
              window.alert('ลบไม่สำเร็จ กรุณาตรวจสอบพื้นที่จัดเก็บ')
              return
            }
            setRounds(rounds.filter(item => item !== r))
          }
        }}><Trash2 size={16}/></button>
      </div>
    </article>)}
  </main>
}
