import React, { useState } from 'react'
import { ChevronDown, Mic, Flag } from 'lucide-react'
import { Switch } from './PracticeParts.jsx'
import { stopTracks } from '../shared/audio.js'
import { MIN_WORDS } from './assessment.js'
export function PracticeOptions({ s, mode, waiting }) {
  const { keywords, setKeywords, mic, setMic } = mode
  const [text, setText] = useState('')
  const edge = Math.round(s.seconds * 0.15)
  const labels = ['เปิดเรื่อง', 'เนื้อหา', 'ปิดเรื่อง']
  const tags = text
    .trim()
    .split(/[,\s]+/)
    .filter(Boolean)
  const next = Array.from(new Set([...keywords, ...tags]))
  function add(e) {
    e.preventDefault()
    if (next.length > 15) return
    setKeywords(next)
    setText('')
  }
  return (
    <details className="outline">
      <summary title="ตั้งค่าไมค์ โครงเรื่อง และคำช่วยจำ">
        <Flag />
        ภารกิจของคุณ • บทบาท {s.role} • {s.seconds} วินาที <ChevronDown />
      </summary>
      <Switch active={mic} onClick={() => !waiting && setMic(!mic)}>
        <Mic />
        อัดเสียงจริง
      </Switch>
      <small>{mic ? 'ฟังแล้วกรอกบทพูดเองหลังอัด' : 'เดโม • จำลองคลื่นเสียงและข้อความโดยไม่ใช้ไมค์'}</small>
      <p>พูดภาษาอังกฤษอย่างน้อย {MIN_WORDS} คำ</p>
      <div className="ratio">
        <span>15%</span>
        <span>70%</span>
        <span>15%</span>
      </div>
      {s.goals.map((g, i) => (
        <p key={g}>
          <b>
            {labels[i]} • {i === 1 ? s.seconds - 2 * edge : edge} วิ
          </b>{' '}
          {g}
        </p>
      ))}
      <p>หายใจลึก ๆ ลองพูดทีละประโยค พักได้เสมอ</p>
      <form className="row" onSubmit={add}>
        <input
          aria-label="คำช่วยจำ"
          placeholder="เพิ่มคำช่วยจำระหว่างพูด"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button disabled={!tags.length || next.length > 15}>เพิ่ม</button>
      </form>
      {next.length > 15 && <p role="alert">เพิ่มคำช่วยจำได้สูงสุด 15 คำ</p>}
      <div className="row wrap">
        {keywords.map((k) => (
          <button
            className="pill green"
            key={k}
            onClick={() => setKeywords(keywords.filter((w) => w !== k))}
          >
            {k} ×
          </button>
        ))}
      </div>
    </details>
  )
}
export function MicCheck() {
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  async function testMic() {
    setPending(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stopTracks(stream)
      setStatus('ไมค์พร้อมใช้งาน')
    } catch {
      setStatus('เปิดไมค์ไม่ได้ • กดไอคอนข้างที่อยู่เว็บ แล้วอนุญาตไมโครโฟน')
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="micCheck">
      <button className="link" disabled={pending} onClick={testMic}>
        {pending ? 'กำลังรอสิทธิ์…' : 'ตรวจสิทธิ์ไมค์ก่อนเริ่ม'}
      </button>
      <small role="status">{status}</small>
    </div>
  )
}
