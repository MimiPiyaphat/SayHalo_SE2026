import React, { useState, useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { clock } from '../shared/clock.js'

export default function Checkpoint({ result, exit, retry, viewExample }) {
  const [url, setUrl] = useState()
  useEffect(() => {
    if (result.mock) return
    const src = URL.createObjectURL(result.audio)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [result])
  return (
    <div className="panel recSetup">
      <CheckCircle2 />
      <h1>{result.mock ? 'ซ้อมจบแล้ว' : 'บันทึกเสียงแล้ว'} • {clock(result.durationSeconds)}</h1>
      {result.mock ? <p>ข้อมูลจำลอง • ไม่มีการเก็บไฟล์เสียงหรือภาพจากกล้อง</p> : <>
      <p>ขั้นที่ 4/5 • ตัวอย่างจุดส่งต่อไฟล์เสียง ยังไม่มีการวิเคราะห์</p>
      <audio controls src={url} aria-label="ฟังเสียงที่บันทึก" />
      <small>เสียงจะถูกล้างเมื่อออกจากหน้านี้</small>
      </>}
      {result.mock && viewExample && <button className="accentAction" onClick={viewExample}>
        ดูรายงานตัวอย่าง (ข้อมูลจำลอง)
      </button>}
      <button onClick={retry}>
        ซ้อมอีกครั้ง
      </button>
      <button onClick={exit}>กลับไปตั้งค่า</button>
    </div>
  )
}
