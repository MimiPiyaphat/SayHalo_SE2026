import React, { useState, useRef, useEffect } from 'react'
import { ArrowRight, Mic, NotebookText, Video, VideoOff } from 'lucide-react'
import { clock } from '../shared/clock.js'
import { cueIndex, startSession, recordingError } from './recordingSession.js'
import { sample, previewSession } from './demo.js'
import { usePermissions, CameraPreview } from '../shared/Permissions.jsx'
import Report from './report/Report.jsx'
import { example } from './report/fixture.js'
import Checkpoint from './Checkpoint.jsx'

const sections = ['Intro (เกริ่นนำ)', 'Body (เนื้อหาหลัก)', 'Conclusion (สรุป)']

export default function Presentation({ setup = sample, onExit, onComplete }) {
  const { allowed, request } = usePermissions()
  const camera = setup.camera && allowed.camera
  const [phase, setPhase] = useState('ready')
  const [error, setError] = useState('')
  const [seconds, setSeconds] = useState(0)
  const [wave, setWave] = useState(Array(35).fill(0))
  const [result, setResult] = useState(null)
  const [report, setReport] = useState(null)
  const current = useRef(null)
  const { topic, targetSeconds, cues } = setup
  const section = cueIndex(seconds, targetSeconds)

  function reset() {
    const active = current.current
    current.current = null
    active?.session?.finish()
    setPhase('ready')
    setReport(null)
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
      const session = preview ? previewSession(targetSeconds) : await startSession()
      if (current.current !== attempt) return session.finish()
      attempt.session = session
      setWave(Array(35).fill(0))
      setSeconds(session.elapsed())
      setPhase('active')
    } catch {
      if (current.current !== attempt) return
      reset()
      setError(
        'เริ่มการจำลองไม่ได้ กรุณาลองใหม่',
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
        setError('การจำลองหยุดลง กรุณาเริ่มใหม่')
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
    else setResult(output.mock ? { ...output, example: example(camera) } : output)
  }

  if (report) return <Report input={report} retry={reset} back={() => setReport(null)} />

  const preview = current.current?.session?.preview
  return (
    <main className="presentation">
      <header className="row spread">
        <b>โหมดพรีเซนต์ • ข้อมูลจำลอง</b>
        {phase === 'active' && <b className="recLight">DEMO</b>}
        <small>ขั้นที่ {result ? 4 : 3}/5</small>
      </header>
      <h1 lang="en">{topic}</h1>
      {result ? (
        <Checkpoint viewExample={() => setReport(result.example)} result={result} exit={onExit} retry={reset} />
      ) : phase === 'ready' || phase === 'waiting' ? (
        <div className="panel recSetup">
          <Mic />
          <h1>ซ้อมพรีเซนต์แบบจำลอง</h1>
          {camera && <CameraPreview />}
          <p>เวลาเป้าหมาย {clock(targetSeconds)} • ซ้อมต่อเนื่องโดยไม่มีปุ่มพัก</p>
          <small>โปรดหลีกเลี่ยงการใส่ชื่อหรือข้อมูลระบุตัวตนของบุคคลอื่น</small>
          {error && <p role="alert">{error}</p>}
          {phase === 'waiting' ? (
            <button onClick={reset}>ยกเลิก</button>
          ) : (
            <>
              <button className="accentAction" onClick={() => request('mic', () => begin(false))}>
                <Mic />
                {error ? 'เริ่มใหม่' : 'เริ่มด้วยไมค์จำลอง'}
              </button>
              <button onClick={() => begin(true)}>ดูตัวอย่างโดยไม่เปิดไมค์</button>
            </>
          )}
          <button onClick={onExit}>กลับไปตั้งค่า</button>
        </div>
      ) : (
        <>
          {camera && <CameraPreview />}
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
                {camera ? <><Video /> กล้องจำลอง</> : <><VideoOff /> กล้องปิด</>}
              </span>
              <span className="pill green">
                <Mic />
                {preview ? 'ตัวอย่าง • ไม่ได้อัดเสียง' : 'ไมค์จำลอง'}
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
            {preview ? 'จบตัวอย่าง' : phase === 'saving' ? 'กำลังบันทึก…' : 'จบการซ้อม'}{' '}
            <ArrowRight />
          </button>
        </>
      )}
    </main>
  )
}
