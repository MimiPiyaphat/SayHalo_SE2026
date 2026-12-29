import React, { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ChevronLeft,
  ChevronRight,
  Settings,
  Check,
  SlidersHorizontal,
  Mic,
  ChartNoAxesColumn,
  LockKeyhole,
  Trophy,
  Zap,
  X,
  Headphones,
  Clock,
  UserRound,
  Star,
  UsersRound,
  Coffee,
  Info,
  BookOpen,
  ArrowRight,
} from 'lucide-react'
import { stages, locked, readProgress, credit, level, storageKey } from './stages'
import Practice, { PracticeOptions } from './Practice'
import { MIN_WORDS } from './assessment'
import './style.css'
import './practice-v4.css'

const worlds = [
  {
    title: 'โลกฝึกซ้อม',
    subtitle: 'Practice World • เล่นเป็นด่าน พักเสียงได้',
    image: '/planets/practice.webp',
    benefits: [
      [Check, 'เล่นเป็นด่านบนแผนที่ 2D ตามสถานการณ์จริง'],
      [Check, 'กดพักเสียง (Pause) ได้ ซ้อมสบายไม่กดดัน'],
      [Check, 'สะสม EXP เพื่อปลดล็อกด่านระดับสูง'],
    ],
    action: 'เข้าสู่ดินแดนภารกิจ →',
  },
  {
    title: 'โลกพรีเซนต์จริง',
    subtitle: 'Open Presentation • ซ้อมเสมือนจริง',
    image: '/planets/presentation.webp',
    benefits: [
      [SlidersHorizontal, 'กำหนดหัวข้อ เวลา และคำสำคัญ (Keywords) ได้เอง'],
      [Mic, 'บันทึกต่อเนื่องไร้ปุ่มหยุด จำลองเวทีนำเสนอจริง'],
      [ChartNoAxesColumn, 'ดูรายงานวิเคราะห์และติดตามผลผ่าน Dashboard'],
    ],
    action: 'ลุยซ้อมพรีเซนต์ →',
  },
]

function WorldSheet({ close }) {
  const [presentation, select] = useState(true)
  const start = useRef(null)
  const [drag, setDrag] = useState(null)
  const progress = drag ?? Number(presentation)

  function move(event) {
    const origin = start.current
    if (origin?.id !== event.pointerId) return
    const dx = event.clientX - origin.x
    const dy = event.clientY - origin.y
    if (Math.abs(dx) <= Math.abs(dy)) return
    const offset = dx / event.currentTarget.clientWidth
    setDrag(Math.max(0, Math.min(1, Number(presentation) - offset)))
  }

  function cancelSwipe() {
    start.current = null
    setDrag(null)
  }

  function swipe(event) {
    const origin = start.current
    if (origin?.id !== event.pointerId) return
    const dx = event.clientX - origin.x
    const dy = event.clientY - origin.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) select(dx < 0)
    cancelSwipe()
  }

  return (
    <section
      className="worldSheet"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return
        event.currentTarget.setPointerCapture(event.pointerId)
        start.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
      }}
      onPointerMove={move}
      onPointerUp={swipe}
      onPointerCancel={cancelSwipe}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') select(false)
        if (event.key === 'ArrowRight') select(true)
      }}
    >
      <button className="close" aria-label="ปิด" onClick={close}>
        <X />
      </button>
      <div
        className="worldTrack"
        data-dragging={drag !== null}
        style={{ transform: `translateX(${-100 * progress}%)` }}
      >
        {worlds.map(({ title, subtitle, image, benefits, action }, index) => (
          <div className="spotlight" key={title} inert={presentation !== Boolean(index)}>
            <div className="sky">
              <img
                src={image}
                alt=""
                draggable={false}
                style={{ transform: `rotate(${(index - progress) * 150}deg)` }}
              />
            </div>
            <div className="details">
              <h1>{title}</h1>
              <p>{subtitle}</p>
              <ul>
                {benefits.map(([Icon, label]) => (
                  <li key={label}>
                    <Icon />
                    {label}
                  </li>
                ))}
              </ul>
              <button disabled={Boolean(index)} onClick={close}>
                {action}
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        className={presentation ? 'worldArrow previous' : 'worldArrow next'}
        aria-label={presentation ? 'ไปโลกฝึกซ้อม' : 'ไปโลกพรีเซนต์จริง'}
        onClick={() => select(!presentation)}
      >
        {presentation ? <ChevronLeft /> : <ChevronRight />}
      </button>
      <div className="worldDots">
        {['โลกฝึกซ้อม', 'โลกพรีเซนต์จริง'].map((label, index) => (
          <button
            key={label}
            aria-label={label}
            aria-pressed={presentation === Boolean(index)}
            onClick={() => select(Boolean(index))}
          />
        ))}
      </div>
    </section>
  )
}

const buildings = [...stages.map((s) => s.title + ' (' + s.en + ')'), ...locked.map((l) => l[0])]
const positions = [83, 71, 58, 44, 31, 16]
function Stars({ n }) {
  return (
    <span className="stars" aria-label={n + ' จาก 3 ดาว'}>
      {[1, 2, 3].map((i) => (
        <Star key={i} fill={i <= n ? 'currentColor' : 'none'} className={i > n ? 'empty' : ''} />
      ))}
    </span>
  )
}
function Brief({ stage: s, index, stars, start, mode }) {
  const Icon = [Coffee, Info, BookOpen][index]
  return (
    <div className="brief">
      <div className="handle" />
      <div className="row">
        <div className={'badgePic ' + s.id} />
        <div>
          <h2>
            ด่านที่ {index + 1}: {s.title}
          </h2>
          <div className="row">
            <span className="pill green">
              {s.level} ({index === 2 ? 'Medium' : 'Easy'})
            </span>
            <span className="pill gold">
              <Stars n={stars} /> {stars}/3
            </span>
          </div>
        </div>
      </div>
      <div className="row wrap">
        <span className="pill">
          <Icon />
          บทบาท: {s.role}
        </span>
        <span className="pill">
          <Clock />
          เวลา: {s.seconds} วินาที
        </span>
      </div>
      <div className="panel soft">
        <p>
          <UserRound />
          ผู้ฟัง: {s.person} ({s.listener})
        </p>
        <p>
          <UsersRound />
          ทักษะที่ฝึก: {s.skill}
        </p>
        <p>
          <Star />
          รางวัล: 50 EXP (พูดเองไม่ดูสคริปต์รับ +50% = 75 EXP)
        </p>
      </div>
      <small>พูดภาษาอังกฤษอย่างน้อย {MIN_WORDS} คำ</small>
      <PracticeOptions s={s} mode={mode} />
      <button className="primary" onClick={start}>
        เข้าสู่เนื้อเรื่องด่าน <ArrowRight />
      </button>
    </div>
  )
}
function MapView({ progress: p, enter, labels, toggle, modeFor }) {
  const modal = useRef(null)
  const [selected, select] = useState(null)
  const open = (id) => select(id)
  const close = () => modal.current?.close()
  useEffect(() => {
    if (selected !== null) modal.current.showModal()
  }, [selected])
  const s = stages[selected],
    lock = locked[selected - 3]
  const world = selected === 'โลกพรีเซนต์จริง'
  const name = buildings[selected] || selected
  return (
    <main className="campus" aria-label="แผนที่ภารกิจ">
      <div className="terrain">
        {buildings.map((title, i) => (
          <button
            key={title}
            className={'building ' + (i % 2 ? 'east' : 'west') + (selected === i ? ' chosen' : '')}
            style={{ top: positions[i] + '%' }}
            onClick={() => open(i)}
            aria-label={title}
          >
            {labels && (
              <span className="tag">
                <b>
                  {i > 2 ? <LockKeyhole /> : <i className={i === 2 ? 'medium' : ''} />}
                  {title}
                </b>
                {i > 2 ? (
                  <span className="pill gold">{locked[i - 3][1]} EXP</span>
                ) : (
                  <span className="row">
                    <span className={'pill ' + (i === 2 ? 'peach' : 'green')}>
                      {stages[i].level}
                    </span>
                    <Stars n={p.stars[i]} />
                  </span>
                )}
              </span>
            )}
          </button>
        ))}
      </div>
      <header className="hud">
        <div className="profile">
          <img src="/practice/avatar.png" alt="" />
          <div>
            <div className="row">
              <b>Arm0217</b>
              <span className="pill gold">Lv.{level(p.total_exp)}</span>
              <span className="pill peach">🔥 3</span>
            </div>
            <progress value={p.total_exp % 300} max="300" />
            <div>
              {p.total_exp % 300}/300 EXP • Available {p.available_exp}
            </div>
          </div>
        </div>
        <button aria-label="สถิติ" onClick={() => open('สถิติ')}>
          <ChartNoAxesColumn />
        </button>
        <button aria-label="ตั้งค่า" onClick={() => open('ตั้งค่า')}>
          <Settings />
        </button>
      </header>
      <button className="event" onClick={() => open('Event x1.2')}>
        <Trophy /> Event x1.2
      </button>
      <footer className="mapNav">
        <button onClick={() => open('ฝึกอิสระ')}>
          <Zap color="#cd5500" /> ฝึกอิสระ
        </button>
        <button className="world" onClick={() => open('โลกพรีเซนต์จริง')}>
          <img src={worlds[1].image} alt={worlds[1].title} draggable={false} />
          <span className="worldHint" aria-hidden="true">
            {worlds[1].title}
          </span>
        </button>
      </footer>
      <dialog
        ref={modal}
        className={world ? 'worldDialog' : s || lock ? 'bottomSheet' : ''}
        aria-label={world ? 'เลือกโลก' : name || undefined}
        onClose={() => select(null)}
        onClick={(e) => {
          if (e.target === modal.current) close()
        }}
      >
        {world ? (
          <WorldSheet close={close} />
        ) : (
          <>
            <button className="close" aria-label="ปิด" onClick={close}>
              <X />
            </button>
            {s ? (
              <Brief
                stage={s}
                mode={modeFor(selected)}
                index={selected}
                stars={p.stars[selected]}
                start={() => {
                  close()
                  enter(selected)
                }}
              />
            ) : (
              <article>
                <h2>{name}</h2>
                {lock ? (
                  <p>
                    🔒 ใช้ {lock[1]} EXP เพื่อปลดล็อก
                    <br />
                    คุณมี {p.available_exp} EXP • ยังไม่เปิดในเดโมนี้
                  </p>
                ) : selected === 'สถิติ' ? (
                  <>
                    <p>
                      Lv.{level(p.total_exp)} · {p.total_exp % 300}/300 EXP · ฝึกต่อเนื่อง 3 วัน
                    </p>
                    {stages.map((stage, i) => (
                      <p key={stage.id}>
                        {stage.title} <Stars n={p.stars[i]} />
                      </p>
                    ))}
                  </>
                ) : selected === 'ตั้งค่า' ? (
                  <label>
                    <input type="checkbox" checked={labels} onChange={() => toggle(!labels)} />{' '}
                    แสดงป้ายชื่อตึก
                  </label>
                ) : selected === 'Event x1.2' ? (
                  <p>
                    กิจกรรมยังไม่เปิดในเดโมนี้
                    <br />
                    รับ EXP ตามรูปแบบการฝึกที่เลือก
                  </p>
                ) : (
                  <>
                    <p>ลองพูดประโยคนี้</p>
                    <h3 lang="en">How was your day?</h3>
                    {'speechSynthesis' in window && (
                      <button
                        onClick={() => {
                          speechSynthesis.cancel()
                          const voice = new SpeechSynthesisUtterance('How was your day?')
                          voice.lang = 'en-US'
                          speechSynthesis.speak(voice)
                        }}
                      >
                        <Headphones /> ฟังตัวอย่าง
                      </button>
                    )}
                  </>
                )}
              </article>
            )}
          </>
        )}
      </dialog>
    </main>
  )
}
function App() {
  const [index, enter] = useState(null),
    [labels, toggle] = useState(true)
  const [progress, setProgress] = useState(readProgress)
  const [saved, setSaved] = useState(true)
  // Remember the chosen devices and cues per mission. Only the script flag affects EXP.
  const [modes, setModes] = useState({})
  function modeFor(i) {
    const mode = modes[i] ?? { seen: false, guided: false, keywords: [], mic: false }
    const update = (next) => setModes((old) => ({ ...old, [i]: { ...mode, ...next } }))
    return {
      ...mode,
      setMic: (mic) => update({ mic }),
      setKeywords: (keywords) => update({ keywords }),
      choose: (guided) => update({ seen: mode.seen || guided, guided }),
      reset: () => update({ seen: false, guided: false }),
    }
  }
  const save = (reward, id) => {
    modeFor(index).reset()
    const next = credit(progress, index, reward, id)
    setProgress(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }
  return index === null ? (
    <MapView {...{ progress, enter, labels, toggle, modeFor }} />
  ) : (
    <Practice
      mode={modeFor(index)}
      {...{ progress, index, save, saved }}
      onMap={() => enter(null)}
    />
  )
}
createRoot(document.getElementById('root')).render(<App />)
