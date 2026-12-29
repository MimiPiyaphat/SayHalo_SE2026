import React, { useState, useLayoutEffect } from 'react'
import {
  ArrowLeft, ArrowRight, BookOpen, ChevronDown, CircleDot, Shield, SlidersHorizontal, X,
} from 'lucide-react'
import { CameraPreview, usePermissions } from '../shared/Permissions.jsx'
import Presentation from './Presentation.jsx'
import { sample } from './demo.js'
import '../styles/prep.css'

const types = [
  'Class Presentation (นำเสนอในชั้นเรียน)',
  'Project Defense (สอบโปรเจกต์จบ)',
  'Startup / Case Pitch (นำเสนอแผนธุรกิจ)',
  'Q&A Defense (ตอบคำถามกรรมการ)',
]

const initialSetup = {
  type: types[0],
  topic: sample.topic,
  minutes: 3,
  camera: false,
  keywords: ['SayHalo', 'ESP32', 'MVP'],
  script: `- First-year students face the highest anxiety in English class.
- Our SayHalo MVP focuses on low-pressure daily speaking.
- Hardware prototype uses ESP32 for quick classroom feedback.`,
}

function Header({ back }) {
  return (
    <header>
      <div className="prepTitle">
        <button type="button" className="back" aria-label="ย้อนกลับ" onClick={back}><ArrowLeft /></button>
        <h1>ตั้งค่างานพรีเซนต์จริง</h1>
      </div>
      <div className="row spread">
        ขั้นที่ 1/5: ตั้งค่า
        <span className="prepSteps" aria-hidden="true">
          {[1, 2, 3, 4, 5].map(n => <i key={n} className={n === 1 ? 'current' : ''} />)}
        </span>
      </div>
    </header>
  )
}

function Keywords({ words, change }) {
  const [draft, setDraft] = useState(null)
  function add() {
    const value = draft.trim()
    if (value && words.length < 15 && !words.some(w => w.toLowerCase() === value.toLowerCase()))
      change([...words, value])
    setDraft(null)
  }
  return (
    <div>
      <span>คำศัพท์เฉพาะ / Keywords (0–15 คำ)</span>
      <div className="prepTags row wrap">
        {words.map(word => (
          <button key={word} type="button" aria-label={'ลบ ' + word}
            onClick={() => change(words.filter(w => w !== word))}>
            {word}<X />
          </button>
        ))}
        {draft !== null ? (
          <input autoFocus aria-label="คำศัพท์ใหม่" placeholder="พิมพ์แล้วกด Enter"
            value={draft} onChange={e => setDraft(e.target.value)} onBlur={add}
            onKeyDown={e => {
              if (e.nativeEvent.isComposing) return
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault()
                add()
              }
              if (e.key === 'Escape') setDraft(null)
            }} />
        ) : words.length < 15 && (
          <button type="button" className="addWord" onClick={() => setDraft('')}>+ เพิ่มคำ</button>
        )}
      </div>
    </div>
  )
}

function SetupForm({ setup, update, practice }) {
  const { request } = usePermissions()
  const { type, topic, minutes, camera, keywords, script } = setup
  const [expanded, expand] = useState(true)
  const count = script.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0
  return (
    <form onSubmit={e => e.preventDefault()}>
      <div className="prepBody">
        <p className="prepNotice"><CircleDot />ซ้อมต่อเนื่องด้วยข้อมูลจำลอง • ไม่บันทึกภาพหรือเสียง</p>
        <section>
          <h2><SlidersHorizontal />ข้อมูลหลัก (Core Setup)</h2>
          <label>
            ประเภทงาน
            <select value={type} onChange={e => update({ type: e.target.value })}>
              {types.map(t => <option key={t}>{t}</option>)}
            </select>
            <ChevronDown />
          </label>
          <div>
            <div className="row spread">
              <label htmlFor="topic">หัวข้อ หรือ คำถามที่ต้องการฝึก</label>
              <output>{topic.length} / 100</output>
            </div>
            <input id="topic" required maxLength={100} value={topic}
              onChange={e => update({ topic: e.target.value })} aria-describedby="privacy" />
            <small id="privacy"><Shield />โปรดหลีกเลี่ยงชื่อบุคคลอื่น</small>
          </div>
          <div>
            <div className="row spread">
              <label htmlFor="duration">เวลาเป้าหมาย (1–30 นาที)</label>
              <output className="pill peach">{minutes} นาที</output>
            </div>
            <input id="duration" type="range" min="1" max="30" value={minutes}
              style={{ '--filled': ((minutes - 1) / 29 * 100) + '%' }}
              aria-valuetext={minutes + ' นาที'}
              onChange={e => update({ minutes: e.target.valueAsNumber })} />
            <div className="prepTimes">
              {[1, 3, 5, 10].map(n => (
                <button key={n} type="button" aria-pressed={minutes === n}
                  onClick={() => update({ minutes: n })}>{n} นาที</button>
              ))}
            </div>
          </div>
          <button type="button" className="prepCamera" role="switch" aria-checked={camera}
            aria-label="เปิดกล้องจำลอง" onClick={() => camera ? update({ camera: false }) : request('camera', () => update({ camera: true }))}>
            <span>เปิดกล้องจำลอง (Optional)
              <small>{camera ? 'ดูภาพตัวอย่างโดยไม่ใช้กล้องจริง' : 'ฝึกด้วยเสียงล้วน'}</small>
            </span>
            <i />
          </button>
          {camera && <CameraPreview />}
        </section>
        <section>
          <h2>
            <button type="button" aria-expanded={expanded} onClick={() => expand(!expanded)}>
              <BookOpen />ตัวช่วยบริบท (Optional)<ChevronDown />
            </button>
          </h2>
          <div hidden={!expanded}>
            <Keywords words={keywords} change={words => update({ keywords: words })} />
            <label htmlFor="script">ประเด็นหลัก (Key Points) หรือสคริปต์ภาษาอังกฤษ</label>
            <textarea id="script" value={script} onChange={e => update({ script: e.target.value })} />
            <output className="prepCount" data-over={count > 2000}>
              {count.toLocaleString('en-US')} / 2,000 คำ
            </output>
          </div>
        </section>
      </div>
      <footer>
        {count > 2000 && <p role="alert">กรุณาลดสคริปต์ให้เหลือไม่เกิน 2,000 คำ</p>}
        {/* Temporary demo entry until the team connects S-11. */}
        <button type="button" className="prepNext" disabled={!topic.trim() || count > 2000} onClick={practice}>
          ซ้อมด้วยข้อมูลจำลอง <ArrowRight />
        </button>
      </footer>
    </form>
  )
}

export default function PrepSetup({ onBack }) {
  const { allowed } = usePermissions()
  const [setup, setSetup] = useState(() => ({ ...initialSetup, camera: allowed.camera }))
  const [practicing, setPracticing] = useState(false)
  const update = patch => setSetup(previous => ({ ...previous, ...patch }))
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [practicing])

  if (practicing) {
    const points = setup.script.split('\n').map(line => line.trim()).filter(Boolean)
    const cues = [[setup.topic], points.length ? points : [setup.topic], setup.keywords.length ? setup.keywords : [setup.topic]]
    return <Presentation setup={{ topic: setup.topic, targetSeconds: setup.minutes * 60, cues, camera: setup.camera }}
      onExit={() => setPracticing(false)} />
  }
  return (
    <main className="prep">
      <Header back={onBack} />
      <SetupForm {...{ setup, update }} practice={() => setPracticing(true)} />
    </main>
  )
}
