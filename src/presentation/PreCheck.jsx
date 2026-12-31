import React, { useState } from 'react'
import {
  ArrowLeft, ArrowRight, Camera, CircleCheck, Mic, MicOff, Shield, Sun, ScanLine, Video, VideoOff,
} from 'lucide-react'
import '../styles/precheck.css'

function Mirror({ camera }) {
  return (
    <section className="checkMirror" aria-label="ตัวอย่างภาพจากกล้องหน้า">
      {camera ? (
        <>
          <div className="checkGuide">
            <Video aria-hidden="true" />
            ภาพกล้องจำลอง
          </div>
          <span className="checkLight"><Sun /> แสงสว่างเหมาะสม</span>
          <span className="checkFrame"><ScanLine /> จัดใบหน้าและไหล่ให้อยู่ในกรอบ</span>
        </>
      ) : (
        <div className="checkNoVideo">
          <VideoOff />
          <strong>โหมดเสียงล้วน</strong>
          ปิดกล้องจำลองแล้ว
        </div>
      )}
    </section>
  )
}

function MicLevel() {
  return (
    <span className="checkMeter" role="img" aria-label="ระดับเสียงไมโครโฟนจำลองปกติ">
      {[5, 9, 12, 8, 6, 4].map((height, index) => (
        <i key={index} style={{ height, animationDelay: -index * 0.31 + 's' }} />
      ))}
    </span>
  )
}

export default function PreCheck() {
  const [camera, setCamera] = useState(true)
  const [mic, setMic] = useState(true)
  const [phase, setPhase] = useState('ready')
  const recording = phase === 'recording'
  const feedback = {
    ready: mic ? 'โหมดจำลอง • ไม่ใช้กล้องหรือไมค์จริง' : 'เปิดไมโครโฟนจำลองก่อนเริ่มบันทึก',
    recording: camera ? 'กำลังจำลองการบันทึกภาพและเสียง' : 'กำลังจำลองการบันทึกเสียงล้วน',
    finished: 'จบการจำลองแล้ว • ไม่มีการเก็บไฟล์',
    cancelled: 'ยกเลิกการบันทึกจำลองแล้ว',
    back: 'โหมดจำลอง • ยังไม่ได้เชื่อมหน้าก่อนหน้า',
  }

  function toggleCamera() {
    setCamera(!camera)
    setPhase('ready')
  }

  function toggleMic() {
    setMic(!mic)
    setPhase('ready')
  }

  function toggleRecording() {
    setPhase(recording ? 'finished' : 'recording')
  }

  return (
    <main className="precheck">
      <header>
        <button className="back" aria-label="ย้อนกลับ" onClick={() => setPhase(recording ? 'cancelled' : 'back')}><ArrowLeft /></button>
        <h1>ตรวจความพร้อมกล้องและไมค์</h1>
      </header>
      <div className="checkBody">
        <Mirror camera={camera} />
        <section className="checkDevices" aria-label="สถานะอุปกรณ์">
          <button onClick={toggleCamera} aria-pressed={camera} disabled={recording}
            aria-label="กล้องจำลอง">
            <span className="checkIcon">{camera ? <Camera /> : <VideoOff />}</span>
            <span>
              {camera ? 'กล้องเชื่อมต่อแล้ว' : 'กล้องปิดอยู่'}
              <small>{camera ? <><CircleCheck /> พร้อมใช้งาน</> : 'กดเพื่อเปิดกล้อง'}</small>
            </span>
          </button>
          <button onClick={toggleMic} aria-pressed={mic}
            aria-label="ไมโครโฟนจำลอง" disabled={recording}>
            <span className="checkIcon">{mic ? <Mic /> : <MicOff />}</span>
            <span>
              {mic ? 'ไมโครโฟนพร้อม' : 'ไมโครโฟนปิดอยู่'}
              {mic ? <MicLevel /> : <small>กดเพื่อเปิดไมค์</small>}
            </span>
          </button>
        </section>
        <section className="checkTips" aria-label="ความเป็นส่วนตัวและคำแนะนำการจัดเฟรม">
          <Shield />
          <p>ระบบวิเคราะห์เฉพาะสัดส่วนการมองกล้องและท่าทางไหล่ ไม่ประเมินความกังวลหรือความมั่นใจ</p>
          <ul>
            <li>วางกล้องระดับสายตา ห่างประมาณ 1 ช่วงแขน</li>
            <li>หันหน้าเข้าหาแสงธรรมชาติหรือโคมไฟด้านหน้า</li>
          </ul>
        </section>
        <p role="status" className="checkFeedback">
          {feedback[phase]}
        </p>
      </div>
      <footer>
        <button className="checkStart" disabled={!mic} onClick={toggleRecording}>
          {recording ? 'จบการจำลอง' : <>พร้อมแล้ว เริ่มบันทึก <ArrowRight /></>}
        </button>
        <button onClick={toggleCamera} disabled={recording}>
          {camera ? 'ปิดกล้องและใช้โหมดเสียงล้วน' : 'เปิดกล้องจำลองอีกครั้ง'}
        </button>
      </footer>
    </main>
  )
}
