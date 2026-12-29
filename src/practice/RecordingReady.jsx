import React from 'react'
import { Mic } from 'lucide-react'
import { clock } from '../shared/clock.js'
import { Heading, Scene, Preview } from './PracticeParts.jsx'

export default function RecordingReady({ s, ready, video, start, back }) {
  return (
    <>
      <Heading title="เตรียมพร้อมฝึกพูด" step={2} stepLabel=": เตรียมก่อนเริ่ม" />
      <div className="content playing">
        <div className="panel row partner">
          <Scene s={s} mini />
          <div className="soft">
            <b>{s.person}</b>
            <br />“{s.short}”
          </div>
        </div>
        {video && <Preview />}
        <div className="panel timer">
          <div className="digits">
            00:00 <b>/ {clock(s.seconds)}</b>
          </div>
          <small>{ready.mic ? 'ไมค์จำลอง • ใช้คลื่นเสียงและบทพูดตัวอย่าง' : 'โหมดเดโม • ฝึกโดยไม่เปิดไมค์'}</small>
          <small>ไม่มีการบันทึกภาพหรือเสียงจริง</small>
        </div>
      </div>
      <div className="actions">
        <button className="primary" onClick={() => start(ready)}>
          <Mic />
          {ready.mic ? 'เริ่มฝึกด้วยไมค์จำลอง' : 'เริ่มฝึกพูด (เดโม)'}
        </button>
        <button className="link" onClick={back}>
          กลับไปเตรียมตัว
        </button>
      </div>
    </>
  )
}
