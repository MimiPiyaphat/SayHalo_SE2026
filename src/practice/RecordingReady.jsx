import React, { useState } from 'react'
import { Mic } from 'lucide-react'
import { clock } from '../shared/clock.js'
import { Heading, Scene, Preview } from './PracticeParts.jsx'

export default function RecordingReady({ s, ready, video, waiting, error, cancel, start, back }) {
  const [consent, setConsent] = useState(false)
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
        {video && <Preview stream={video} />}
        <div className="panel timer">
          <div className="digits">
            00:00 <b>/ {clock(s.seconds)}</b>
          </div>
          {ready.mic ? (
            <label className="consent">
              <input
                type="checkbox"
                checked={consent}
                disabled={waiting}
                onChange={(event) => setConsent(event.target.checked)}
              />
              ยินยอมให้ใช้ไมค์และเก็บเสียงชั่วคราวในเครื่องเพื่อฟังย้อนหลัง
            </label>
          ) : (
            <small>โหมดเดโม • จำลองการฝึกโดยไม่เปิดไมค์</small>
          )}
          {ready.mic && <small>โปรดหลีกเลี่ยงชื่อหรือข้อมูลส่วนตัวของผู้อื่น</small>}
        </div>
      </div>
      <div className="actions">
        {error && <p role="alert">{error}</p>}
        {waiting ? (
          <button onClick={cancel}>กำลังรอสิทธิ์ไมค์ • ยกเลิก</button>
        ) : (
          <button className="primary" disabled={ready.mic && !consent} onClick={() => start(ready)}>
            <Mic />
            {ready.mic ? 'เริ่มอัดเสียง' : 'เริ่มฝึกพูด (เดโม)'}
          </button>
        )}
        <button className="link" onClick={back}>
          กลับไปเตรียมตัว
        </button>
      </div>
    </>
  )
}
