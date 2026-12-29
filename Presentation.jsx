import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight, Mic, VideoOff, NotebookText, CheckCircle2 } from 'lucide-react'
import { clock } from './stages'
import { cueIndex, startSession, recordingError } from './recordingSession.js'

const sample = {
  topic: 'Why did you survey only first-year students?',
  targetSeconds: 180,
  cues: [
    ['Research question', 'First-year experience'],
    [
      'Demographics — First-year student sample group',
      'Method — Online survey & short follow-up',
      'Sample limitations — Scope & generalizability',
    ],
    ['Key findings', 'Next steps — Include other year groups'],
  ],
}
const sections = ['Intro (เกริ่นนำ)', 'Body (เนื้อหาหลัก)', 'Conclusion (สรุป)']

function previewSession() {
  const start = performance.now()
  return {
    preview: true,
    elapsed: () => 102 + Math.floor((performance.now() - start) / 1000),
    read: () => Math.random() / 9,
    finish: () => Promise.resolve(),
  }
}

function Checkpoint({ result, exit, retry }) {
  const [url, setUrl] = useState()
  useEffect(() => {
    const src = URL.createObjectURL(result.audio)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [result])
  return (
    <div className="panel recSetup">
      <CheckCircle2 />
      <h1>บันทึกเสียงแล้ว • {clock(result.durationSeconds)}</h1>
      <p>ขั้นที่ 4/5 • ตัวอย่างจุดส่งต่อไฟล์เสียง ยังไม่มีการวิเคราะห์</p>
      <audio controls src={url} aria-label="ฟังเสียงที่บันทึก" />
      <small>เสียงจะถูกล้างเมื่อออกจากหน้านี้</small>
      <button className="accentAction" onClick={retry}>
        ซ้อมอีกครั้ง
      </button>
      <button onClick={exit}>กลับแผนที่</button>
    </div>
  )
}

export default function Presentation({ setup = sample, onExit, onComplete }) {
  const [phase, setPhase] = useState('ready')
  const [error, setError] = useState('')
  const [seconds, setSeconds] = useState(0)
  const [wave, setWave] = useState(Array(35).fill(0))
  const [result, setResult] = useState(null)
  const current = useRef(null)
  const { topic, targetSeconds, cues } = setup
  const section = cueIndex(seconds, targetSeconds)

  function reset() {
    const active = current.current
    current.current = null
    active?.session?.finish()
    setPhase('ready')
    setResult(null)
    setError('')
  }

  useEffect(() => {
    window.addEventListener('pagehide', reset)
    return () => {
      window.removeEventListener('pagehide', reset)
      current.current?.session?.finish()
      current.current = null
    }
  }, [])

  async function begin(preview) {
    if (current.current) return
    const attempt = {}
    current.current = attempt
    setError('')
    setPhase('waiting')
    try {
      const session = preview ? previewSession() : await startSession()
      if (current.current !== attempt) return session.finish()
      attempt.session = session
      setWave(Array(35).fill(0))
      setSeconds(session.elapsed())
      setPhase('active')
    } catch {
      if (current.current !== attempt) return
      reset()
      setError(
        'เปิดไมค์ไม่ได้ กรุณาตรวจสอบอุปกรณ์และอนุญาตไมโครโฟนในการตั้งค่าเว็บไซต์ แล้วลองใหม่',
      )
    }
  }

  useEffect(() => {
    if (phase !== 'active') return
    const attempt = current.current
    const session = attempt.session
    const timer = setInterval(() => {
      if (attempt !== current.current || attempt.finishing) return
      if (session.ended) {
        reset()
        setError('การบันทึกหยุดลง กรุณาตรวจสอบไมโครโฟนแล้วเริ่มใหม่')
        return
      }
      setSeconds(session.elapsed())
      const power = session.read()
      setWave((values) => [...values.slice(1), power])
    }, 80)
    return () => clearInterval(timer)
  }, [phase])

  async function finish() {
    const attempt = current.current
    if (!attempt || attempt.finishing) return
    if (attempt.session.preview) return reset()
    attempt.finishing = true
    setPhase('saving')
    const output = await attempt.session.finish()
    if (attempt !== current.current) return
    reset()
    const message = recordingError(output)
    if (message) setError(message)
    else if (onComplete) onComplete(output)
    else setResult(output)
  }

  const preview = current.current?.session?.preview
  return (
    <main className="presentation">
      <header className="row spread">
        <b>โหมดพรีเซนต์จริง • บันทึกต่อเนื่อง</b>
        {phase === 'active' && <b className="recLight">{preview ? 'DEMO' : '● REC'}</b>}
        <small>ขั้นที่ {result ? 4 : 3}/5</small>
      </header>
      <h1 lang="en">{topic}</h1>
      {result ? (
        <Checkpoint result={result} exit={onExit} retry={reset} />
      ) : phase === 'ready' || phase === 'waiting' ? (
        <div className="panel recSetup">
          <Mic />
          <h1>ซ้อมพรีเซนต์แบบเสียงล้วน</h1>
          <p>เวลาเป้าหมาย {clock(targetSeconds)} • บันทึกต่อเนื่องโดยไม่มีปุ่มพัก</p>
          <small>โปรดหลีกเลี่ยงการใส่ชื่อหรือข้อมูลระบุตัวตนของบุคคลอื่น</small>
          {error && <p role="alert">{error}</p>}
          {phase === 'waiting' ? (
            <button onClick={reset}>ยกเลิกการขอสิทธิ์ไมค์</button>
          ) : (
            <>
              <button className="accentAction" onClick={() => begin(false)}>
                <Mic />
                {error ? 'เริ่มใหม่' : 'เริ่มอัดเสียง'}
              </button>
              <button onClick={() => begin(true)}>ดูตัวอย่างโดยไม่เปิดไมค์</button>
            </>
          )}
          <button onClick={onExit}>กลับแผนที่</button>
        </div>
      ) : (
        <>
          <section className="panel recMeter">
            <strong>{clock(seconds)}</strong> / {clock(targetSeconds)}
            <progress
              value={Math.min(seconds, targetSeconds)}
              max={targetSeconds}
              aria-label="เวลาเป้าหมาย"
            />
            {seconds >= targetSeconds && <p>ครบเวลาเป้าหมายแล้ว • กดจบเมื่อพร้อม</p>}
            <div className="recWave" aria-hidden="true">
              {wave.map((v, i) => (
                <i key={i} style={{ height: Math.min(58, 5 + v * 440) }} />
              ))}
            </div>
            <div className="row wrap">
              <span className="pill">
                <VideoOff /> กล้องปิด
              </span>
              <span className="pill green">
                <Mic />
                {preview ? 'ตัวอย่าง • ไม่ได้อัดเสียง' : 'ไมค์กำลังบันทึก'}
              </span>
            </div>
          </section>
          <section className="panel recCue">
            <h2>
              <NotebookText />
              กำลังอยู่ในช่วง {section + 1}. {sections[section]}
            </h2>
            <ul>
              {cues[section].map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
          <button className="accentAction" disabled={phase === 'saving'} onClick={finish}>
            {preview ? 'จบตัวอย่าง' : phase === 'saving' ? 'กำลังบันทึก…' : 'จบการนำเสนอและตรวจผล'}{' '}
            <ArrowRight />
          </button>
        </>
      )}
    </main>
  )
}
