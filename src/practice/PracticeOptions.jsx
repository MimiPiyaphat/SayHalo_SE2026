import React, { useState } from 'react'
import { ChevronDown, Flag } from 'lucide-react'
import { MIN_WORDS } from './assessment.js'
export function PracticeOptions({ s, mode }) {
  const { keywords, setKeywords } = mode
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
      <summary title="โครงเรื่อง และคำช่วยจำ">
        <Flag />
        ภารกิจของคุณ • บทบาท {s.role} • {s.seconds} วินาที <ChevronDown />
      </summary>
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
