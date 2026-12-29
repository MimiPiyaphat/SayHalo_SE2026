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
import { stages, access, unlock, readProgress, credit, level, storageKey } from './stages'
import Practice from './Practice'
import './style.css'
import Presentation from './Presentation'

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

function WorldSheet({ close, present }) {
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
              <button onClick={index ? present : close}>{action}</button>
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

const buildings = stages.map((s) => (s.cost ? s.title : s.title + ' (' + s.en + ')'))
const positions = [83, 71, 58, 44, 31, 16]
// Silhouettes traced on campus.png in a 400 × 900 coordinate system.
const outlines = [
  'M71 721 L128 679 167 707 167 720 Q177 738 166 742 L167 773 115 814 105 810 104 804 73 783 Z',
  'M248 610 L271 594 288 591 303 615 303 664 281 683 250 665 249 651 252 649 252 633 247 628 Z',
  'M79 497 L134 457 175 485 174 535 163 543 164 562 144 577 137 565 118 585 79 558 Z',
  'M239 360 L273 334 324 367 323 427 296 448 296 463 273 452 268 458 248 447 250 438 239 432 Z',
  'M71 250 L123 213 168 242 168 316 144 336 131 327 137 336 120 347 113 342 105 346 71 318 Z',
  'M241 107 L270 87 Q276 77 287 74 L294 54 302 74 Q328 81 326 114 L348 129 345 158 327 175 327 202 313 213 293 201 273 215 236 190 245 178 Z',
]
function Stars({ n }) {
  return (
    <span className="stars" aria-label={n + ' จาก 3 ดาว'}>
      {[1, 2, 3].map((i) => (
        <Star key={i} fill={i <= n ? 'currentColor' : 'none'} className={i > n ? 'empty' : ''} />
      ))}
    </span>
  )
}
function Brief({ stage: s, index, stars, start }) {
  const Icon = [Coffee, Info, BookOpen, UserRound, UsersRound, Mic][index]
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
              {s.level} ({index < 2 ? 'Easy' : index === 5 ? 'Hard' : 'Medium'})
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
      <button className="primary" onClick={start}>
        เข้าสู่เนื้อเรื่องด่าน <ArrowRight />
      </button>
    </div>
  )
}
function UnlockSheet({ stage, index, progress, confirm, close }) {
  const { missing } = access(progress, stage)
  return (
    <div className="brief">
      <div className="handle" />
      <div className="row">
        <div className="lockBadge">
          <LockKeyhole />
        </div>
        <div>
          <h2>
            ด่านที่ {index + 1}: {stage.title}
            {stage.id === 'interview' && 'ฝึกงาน'}
          </h2>
          <span className="pill peach">
            {stage.level} ({index === 5 ? 'Hard' : 'Medium'})
          </span>
        </div>
      </div>
      <div className="row wrap">
        <span className="pill">
          <UserRound />
          บทบาท: {stage.role}
        </span>
        <span className="pill">
          <Clock />
          เวลา: {stage.seconds} วินาที{index === 3 && ' (2 ช่วง)'}
        </span>
        <span className="pill">
          <UsersRound />
          ผู้ฟัง: {stage.listener}
        </span>
      </div>
      <div className="panel unlockCost">
        <h2>ใช้ {stage.cost} EXP เพื่อปลดล็อกด่านนี้</h2>
        <p>EXP คงเหลือของคุณ: {progress.available} EXP</p>
        <p>
          {missing
            ? `ต้องการอีก ${missing} EXP เพื่อปลดล็อก`
            : 'ปลดล็อกแล้ว EXP รวมและเลเวลจะไม่ลดลง'}
        </p>
      </div>
      <button className="accentAction" disabled={!!missing} onClick={confirm}>
        <LockKeyhole /> ยืนยันปลดล็อกด้วย {stage.cost} EXP
      </button>
      <button className="cancelUnlock" onClick={close}>
        ยกเลิก
      </button>
    </div>
  )
}
function MapView({ progress: p, enter, labels, toggle, persist, saved }) {
  const modal = useRef(null)
  const [selected, select] = useState(null)
  const [highlight, setHighlight] = useState(null)
  const open = (id) => {
    setHighlight(typeof id === 'number' ? id : null)
    select(id)
  }
  const close = () => modal.current?.close()
  useEffect(() => {
    if (selected !== null) modal.current.showModal()
  }, [selected])
  const s = stages[selected],
    lock = s && access(p, s).locked
  const world = selected === 'โลกพรีเซนต์จริง'
  const name = buildings[selected] || selected
  return (
    <main className="campus" aria-label="แผนที่ภารกิจ">
      <div className="terrain">
        {buildings.map((title, i) => {
          const { locked, missing } = access(p, stages[i])
          const status = missing ? `ขาด ${missing} EXP` : 'พร้อมปลดล็อก'
          return (
            <button
              key={title}
              className={
                'building ' + (i % 2 ? 'east' : 'west') + (highlight === i ? ' chosen' : '')
              }
              style={{ top: positions[i] + '%' }}
              onClick={() => open(i)}
              aria-label={locked ? title + ' ' + status : title}
            >
              <svg
                className="buildingGlow"
                aria-hidden="true"
                viewBox={`${i % 2 ? 212 : 40} ${positions[i] * 9 - 61.2} 148 122.4`}
                preserveAspectRatio="none"
              >
                <defs>
                  <filter
                    id={`halo-${i}`}
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                    colorInterpolationFilters="sRGB"
                  >
                    <feGaussianBlur stdDeviation="8" />
                    <feComponentTransfer>
                      <feFuncA type="linear" slope="1.65" />
                    </feComponentTransfer>
                    <feComposite in2="SourceAlpha" operator="out" />
                  </filter>
                </defs>
                <path d={outlines[i]} filter={`url(#halo-${i})`} />
              </svg>
              {labels && (
                <span className="tag">
                  <b>
                    {locked ? <LockKeyhole /> : <i className={i >= 2 ? 'medium' : ''} />}
                    {title}
                  </b>
                  {locked ? (
                    <span className={missing ? 'pill gold' : 'pill green'}>{status}</span>
                  ) : (
                    <span className="row">
                      <span className={'pill ' + (i >= 2 ? 'peach' : 'green')}>
                        {stages[i].level}
                      </span>
                      <Stars n={p.stars[i]} />
                    </span>
                  )}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <header className="hud">
        <div className="profile">
          <img src="/practice/avatar.png" alt="" />
          <div>
            <div className="row">
              <b>Arm0217</b>
              <span className="pill gold">Lv.{level(p.total)}</span>
              <span className="pill peach">🔥 3</span>
            </div>
            <progress value={p.total % 300} max="300" />
            <div>
              {p.total % 300}/300 EXP • Available {p.available}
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
      {!saved && (
        <span className="saveWarning" role="alert">
          บันทึกไม่ได้ ข้อมูลจะหายเมื่อรีโหลด
        </span>
      )}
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
          <WorldSheet close={close} present={() => enter('presentation')} />
        ) : (
          <>
            <button className="close" aria-label="ปิด" onClick={close}>
              <X />
            </button>
            {lock ? (
              <UnlockSheet
                stage={s}
                index={selected}
                progress={p}
                close={close}
                confirm={() => persist(unlock(p, s))}
              />
            ) : s ? (
              <Brief
                stage={s}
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
                {selected === 'สถิติ' ? (
                  <>
                    <p>
                      Lv.{level(p.total)} · {p.total % 300}/300 EXP · ฝึกต่อเนื่อง 3 วัน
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
  const persist = (next) => {
    setProgress(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }
  const save = (reward, id) => persist(credit(progress, index, reward, id))
  if (index === 'presentation') return <Presentation onExit={() => enter(null)} />
  return index === null ? (
    <MapView {...{ progress, enter, labels, toggle, persist, saved }} />
  ) : (
    <Practice {...{ progress, index, save, saved }} onMap={() => enter(null)} />
  )
}
createRoot(document.getElementById('root')).render(<App />)
