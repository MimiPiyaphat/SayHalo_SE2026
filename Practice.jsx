import React, { useState, useEffect, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Mic,
  Video,
  VideoOff,
  Flag,
  BookOpen,
  MessageSquare,
  UserRound,
  CircleCheck,
  Circle,
  Pause,
  Play,
  Square,
  RotateCw,
  ListChecks,
  Leaf,
  Star,
  ChevronDown,
} from 'lucide-react'
import { stages, level, clock } from './stages'
import { openMic, stopTracks } from './audio'

import { assess, words, demoAt, soundMeter, MIN_WORDS, MIN_SECONDS } from './assessment'

function Heading({ title, step, back, paused, demo, complete, outline }) {
  const phase = step === 3 ? 6 : step === 2 ? (title ? 5 : 4) : outline ? 3 : 2
  const captions = [
    '',
    'เลือกภารกิจ',
    'เตรียมตัว',
    'วางโครงเรื่อง',
    'ฝึกพูด',
    'ตรวจบทพูด',
    complete ? 'สำเร็จ!' : 'สรุปผล',
  ]
  return (
    <div className="heading">
      {step === 2 && !title ? (
        <div className="row spread">
          <span className="pill green">
            <Leaf />
            โหมดฝึกฝน • พักเสียงได้
          </span>
          <span className="pill live">{paused ? 'พักเสียง' : demo ? '● DEMO' : '● REC'}</span>
        </div>
      ) : (
        <h1>
          {back && (
            <button className="back" aria-label="ย้อนกลับ" onClick={back}>
              <ArrowLeft />
            </button>
          )}
          {title}
        </h1>
      )}
      <div className="step row spread">
        <span>
          ขั้นที่ {phase}/6 • {captions[phase]}
        </span>
        <span className="dots">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <i key={i} className={i === phase ? 'now' : i < phase ? 'past' : ''} />
          ))}
        </span>
      </div>
    </div>
  )
}
function Scene({ s, end = false, mini = false }) {
  return (
    <div
      role="img"
      aria-label={s.person + ' • ' + s.title}
      className={'scene ' + s.id + (end ? ' ending' : '') + (mini ? ' mini' : '')}
    >
      {!end && !mini && (
        <span className="pill">
          <UserRound />
          {s.person} • {s.about}
        </span>
      )}
    </div>
  )
}
function Script({ s }) {
  const block = useRef()
  useEffect(() => {
    block.current.closest('.modes')?.scrollIntoView?.({ block: 'center' })
  }, [])
  return (
    <div className="script" ref={block} lang="en">
      {s.script.map((line, i) => (
        <p key={i}>
          <b>{i + 1}.</b> {line}
        </p>
      ))}
    </div>
  )
}
function Switch({ active, onClick, children }) {
  return (
    <button className="toggle" role="switch" aria-checked={active} onClick={onClick}>
      {children}
      <i />
    </button>
  )
}
export function Goals({ s }) {
  return (
    <>
      {s.goals.map((goal, i) => (
        <div className="goal" key={i}>
          <b>{i + 1}</b>
          {goal}
        </div>
      ))}

      <small>พูดภาษาอังกฤษอย่างน้อย {MIN_WORDS} คำ</small>
    </>
  )
}
export function Choices({ s, mode, compact = false, waiting = false }) {
  const { guided, seen, choose } = mode
  if (compact)
    return (
      <div className="modes compact">
        <Switch active={guided} onClick={() => choose(!guided)}>
          <BookOpen />
          ดูสคริปต์ตัวอย่าง
        </Switch>
        <small>{seen ? 'เปิดดูแล้ว • รอบนี้ได้สูงสุด 50 EXP' : 'พูดเองโดยไม่เปิดสคริปต์ • รับได้ 75 EXP'}</small>
        {guided && <Script s={s} />}
      </div>
    )
  return (
    <div className="panel modes">
      <h2>เลือกรูปแบบการฝึกพูด</h2>
      <button
        disabled={waiting}
        className="option"
        aria-pressed={!guided}
        onClick={() => choose(false)}
      >
        <Mic />
        <b>พูดเอง (Free Speech)</b>
        <span className="pill">{seen ? 'ปกติ (50 EXP)' : '+50% EXP (75 EXP)'}</span>
      </button>
      <button
        disabled={waiting}
        className="option"
        aria-pressed={guided}
        aria-expanded={guided}
        onClick={() => {
          choose(!guided)
        }}
      >
        <BookOpen />
        <b>ดูสคริปต์ตัวอย่าง (Guided)</b>
        <span className="pill">EXP ปกติ (50 EXP)</span>
        <small>{seen ? 'เปิดสคริปต์แล้ว รอบนี้รับสูงสุด 50 EXP' : 'เปิดดูสคริปต์จะได้รับ EXP ปกติ'}</small>
      </button>
      {guided && <Script s={s} />}
    </div>
  )
}
function Outline({ s, setOutline, keywords, setKeywords }) {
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
    <details className="outline" onToggle={(e) => setOutline(e.currentTarget.open)}>
      <summary>
        วางโครงเรื่องและเพิ่มคำช่วยจำ <ChevronDown />
      </summary>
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
function MicCheck() {
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  async function testMic() {
    setPending(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stopTracks(stream)
      setStatus('ไมค์พร้อมใช้งาน')
    } catch {
      setStatus('เปิดไมค์ไม่ได้ • กดไอคอนข้างที่อยู่เว็บ แล้วอนุญาตไมโครโฟน')
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="micCheck">
      <button className="link" disabled={pending} onClick={testMic}>
        {pending ? 'กำลังรอสิทธิ์…' : 'ตรวจสิทธิ์ไมค์ก่อนเริ่ม'}
      </button>
      <small role="status">{status}</small>
    </div>
  )
}
function Intro({ s, index, back, begin, video, toggleVideo, waiting, error, cancel, mode }) {
  const [outline, setOutline] = useState(false)
  const [keywords, setKeywords] = useState([])
  const [mic, setMic] = useState(false)
  const [consent, setConsent] = useState(false)
  const { guided, seen } = mode
  return (
    <>
      <Heading
        title={'ด่านที่ ' + (index + 1) + ': ' + s.title}
        step={1}
        back={back}
        outline={outline}
      />
      <div className="content">
        <div className="panel story">
          <Scene s={s} />
          <div className="quote soft">
            <MessageSquare />
            <span lang="en">“{s.question}”</span>
          </div>
        </div>
        <div className="panel">
          <h2>
            <Flag />
            ภารกิจของคุณ • บทบาท: {s.role} • {s.seconds} วินาที
          </h2>

          <Goals s={s} />
          <Outline {...{ s, setOutline, keywords, setKeywords }} />
        </div>
        <Choices {...{ s, mode, waiting }} />
        <div className="panel devices">
          <Switch active={!!video} onClick={toggleVideo}>
            {video ? <Video /> : <VideoOff />}เปิดกล้องฝึกท่าทาง
          </Switch>
          {video && <Preview stream={video} />}
          <Switch
            active={mic}
            onClick={() => {
              if (!waiting) {
                setMic(!mic)
                setConsent(false)
              }
            }}
          >
            <Mic />
            อัดเสียงจริง
          </Switch>
          <small>
            {mic
              ? 'ฟังแล้วกรอกบทพูดเอง • ไม่มีการอัปโหลด • โปรดหลีกเลี่ยงการใส่ชื่อหรือข้อมูลระบุตัวตนของบุคคลอื่น'
              : 'เดโม • จำลองคลื่นเสียงและข้อความตามเวลาโดยไม่ใช้ไมค์'}
          </small>
          <small>กล้องใช้ดูท่าทางเท่านั้น • การวิเคราะห์ AI เป็นแบบจำลอง</small>
          {mic && (
            <label className="consent">
              <input
                type="checkbox"
                checked={consent}
                disabled={waiting}
                onChange={(e) => setConsent(e.target.checked)}
              />
              ยินยอมให้อัดเสียงชั่วคราวในเครื่องจนออกจากผลรอบนี้
            </label>
          )}
          {mic && consent && !waiting && <MicCheck />}
        </div>
      </div>
      <div className="actions">
        {error && <p role="alert">{error}</p>}
        {waiting ? (
          <button onClick={cancel}>กำลังรอสิทธิ์อุปกรณ์ • ยกเลิก</button>
        ) : (
          <button
            className="primary"
            disabled={mic && !consent}
            onClick={() => begin({ guided, seen, mic, keywords })}
          >
            เริ่มภารกิจฝึกพูด <ArrowRight />
          </button>
        )}
      </div>
    </>
  )
}
function Preview({ stream }) {
  const ref = useRef()
  useEffect(() => {
    ref.current.srcObject = stream
  }, [stream])
  return (
    <video className="preview" muted playsInline autoPlay ref={ref} aria-label="ภาพกล้องตัวอย่าง" />
  )
}

function Speaking({ s, round, video, finish, restart, toggleVideo, waiting, error, cancel }) {
  const { mic, device, guided } = round
  const [paused, setPaused] = useState(false),
    [elapsed, time] = useState(0)
  const [checked, check] = useState([false, false, false]),
    [wave, draw] = useState(Array(15).fill(0))
  const state = useRef({
    from: performance.now(),
    previous: 0,
    meter: soundMeter(),
    done: false,
    paused: false,
  })

  const timer = state.current
  function elapsedMs() {
    return timer.previous + (timer.paused ? 0 : performance.now() - timer.from)
  }
  function end() {
    if (timer.done) return
    timer.done = true
    finish({
      ...(mic ? timer.meter.report() : { signal: true, gaps: [] }),
      interrupted: !!device?.ended,
      elapsed: Math.min(s.seconds, Math.floor(elapsedMs() / 10) / 100),
    })
  }
  function pause() {
    if (timer.paused) {
      device?.resume()
      timer.from = performance.now()
    } else {
      timer.meter.break()
      device?.pause()
      timer.previous = elapsedMs()
    }
    timer.paused = !timer.paused
    setPaused(timer.paused)
  }
  useEffect(() => {
    const id = setInterval(() => {
      if (timer.paused || timer.done) return
      const seconds = elapsedMs() / 1000
      if (seconds >= s.seconds) {
        end()
        return
      }
      time(Math.floor(seconds))
      if (device?.ended) {
        end()
        return
      }
      const amount = mic
        ? device.read()
        : 0.35 + 0.32 * Math.sin(seconds * 9) + 0.23 * Math.sin(seconds * 17)
      if (mic) timer.meter.sample(amount, seconds)
      draw((prev) => [...prev.slice(1), mic ? Math.min(1, amount * 11) : Math.abs(amount)])
    }, 80)
    return () => clearInterval(id)
  }, [])
  return (
    <>
      <Heading step={2} paused={paused} demo={!mic} />
      <div className="content playing">
        <div className="panel row partner">
          <Scene s={s} mini />
          <div className="soft">
            <b>{s.person}</b>
            <br />“{s.short}”
          </div>
        </div>
        {video && <Preview stream={video} />}
        <div className="activeGroup">
          <div className="panel timer">
            <div className="digits">
              {clock(elapsed)} <b>/ {clock(s.seconds)}</b>
            </div>
            <progress value={elapsed} max={s.seconds} aria-label="เวลาฝึก" />
            <div className="wave" aria-hidden="true">
              {wave.map((n, i) => (
                <i key={i} style={{ height: paused ? 5 : 5 + 36 * n }} />
              ))}
            </div>
            <div className="row">
              <button
                className="pill"
                aria-pressed={!!video}
                onClick={waiting ? cancel : toggleVideo}
              >
                {video ? <Video /> : <VideoOff />}
                {waiting ? 'ยกเลิกขอกล้อง' : video ? 'ปิดกล้อง' : 'เปิดกล้อง'}
              </button>
              <span className="pill green">
                <Mic />
                {paused ? 'พักเสียงแล้ว' : !mic ? 'เสียงจำลอง' : 'ไมค์กำลังบันทึก'}
              </span>
            </div>
            {error && <small role="alert">{error}</small>}
            <small className="meter">
              {mic ? 'กรอกบทพูดหลังจบ' : 'เดโม • ' + words(demoAt(s, elapsed).raw).length + ' คำ'} •
              ขั้นต่ำ {MIN_WORDS} คำ
            </small>
            <small className={s.seconds - elapsed <= 10 ? 'deadline' : ''}>
              {s.seconds - elapsed <= 10 ? 'เหลือ ' + (s.seconds - elapsed) + ' วินาที • ' : ''}
              จบอัตโนมัติเมื่อครบเวลา
            </small>
          </div>
          <div className="panel checklist">
            {round.keywords.length > 0 && (
              <div className="row wrap">
                {round.keywords.map((k) => (
                  <span className="pill green" key={k}>
                    {k}
                  </span>
                ))}
              </div>
            )}
            <h2>
              <ListChecks />
              เช็กประเด็นระหว่างพูด
            </h2>
            <small>ติ๊กไว้ช่วยจำได้ • ระบบจำลองตรวจจากบทพูดหลังจบ</small>
            {s.goals.map((g, i) => (
              <button
                key={g}
                aria-pressed={checked[i]}
                className={checked.indexOf(false) === i ? 'nextGoal' : ''}
                onClick={() => check((old) => old.map((x, j) => (j === i ? !x : x)))}
              >
                {checked[i] ? <CircleCheck /> : <Circle />}
                {i + 1}. {g}
              </button>
            ))}
          </div>
          {guided && (
            <div className="panel">
              <h2>
                <BookOpen />
                สคริปต์ตัวอย่าง
              </h2>
              <Script s={s} />
            </div>
          )}
        </div>
      </div>
      <div className="actions">
        <div className="row">
          <button onClick={pause}>
            {paused ? <Play /> : <Pause />}
            {paused ? 'พูดต่อ' : 'พักเสียง (Pause)'}
          </button>
          <button className="primary" onClick={end}>
            <Square />
            จบภารกิจ →
          </button>
        </div>
        <button className="link" onClick={restart}>
          เริ่มด่านใหม่
        </button>
      </div>
    </>
  )
}

function Review({ s, attempt, audio, submit, restart, onMap }) {
  const { elapsed, signal, mic } = attempt
  const invalid = attempt.interrupted || elapsed < MIN_SECONDS || !signal
  const [raw, setRaw] = useState(attempt.raw)
  const [draft, setDraft] = useState(attempt.raw ?? '')
  const manual = raw === undefined && !invalid
  const count = words(raw ?? draft).length
  const error = attempt.interrupted
    ? 'การบันทึกถูกขัดจังหวะ'
    : invalid
      ? assess(s, { ...attempt, raw: '' }).reason
      : ''
  return (
    <>
      <Heading title="ตรวจบทพูดก่อนส่ง" step={2} />
      <div className="content review">
        {attempt.interrupted && (
          <p className="soft" role="alert">
            ไมค์หยุดทำงานก่อนจบ ลองตรวจอุปกรณ์แล้วอัดใหม่
          </p>
        )}
        <div className="panel row partner">
          <Scene s={s} mini />
          <div>
            <h2>{error || 'พูดจบแล้ว เก่งมาก!'}</h2>
            <small>
              {s.title} • {clock(Math.floor(elapsed))} / {clock(s.seconds)}
            </small>
          </div>
        </div>
        <div className="panel">
          {mic ? (
            <>
              <h2>ฟังเสียงที่อัดไว้</h2>
              {audio ? (
                <audio controls src={audio} aria-label="ฟังเสียงที่อัดไว้" />
              ) : (
                <small>ยังไม่มีเสียงให้เล่น</small>
              )}
            </>
          ) : (
            <span className="pill green">เดโม • ข้อความจำลองตามเวลาฝึก</span>
          )}
          {invalid ? (
            <p role="alert">รอบนี้ 0 ดาว • 0 EXP ลองฝึกอีกครั้ง</p>
          ) : (
            <>
              <label htmlFor="transcript">
                {manual ? 'พิมพ์ตามเสียงที่อัด รวมคำแทรกด้วย' : 'ตรวจแก้คำที่คลาดเคลื่อนหรือชื่อเฉพาะ'}
              </label>
              <textarea
                id="transcript"
                lang="en"
                rows="8"
                placeholder="Type what you said…"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <small>
                {manual
                  ? 'ยังไม่มี AI ถอดเสียงจริง • ยืนยันเพื่อใช้เป็นต้นฉบับ'
                  : 'การแก้ไขมีผลต่อการตรวจประเด็นเท่านั้น'}
              </small>
              {!draft.trim() && <small role="alert">กรุณาคงข้อความไว้ก่อนส่งวิเคราะห์</small>}
              <p>
                ต้นฉบับ {count} คำ • ขั้นต่ำ {MIN_WORDS} คำ
              </p>
              {count < MIN_WORDS && (
                <small className="deadline">
                  ขาดอีก {MIN_WORDS - count} คำ • รอบนี้ยังไม่ได้ดาวและ EXP
                </small>
              )}
              {raw !== undefined && draft !== raw && (
                <button className="link" onClick={() => setDraft(raw)}>
                  คืนข้อความต้นฉบับ
                </button>
              )}
            </>
          )}
        </div>
        {!invalid && (
          <div className="panel">
            <h2>
              <Flag />
              {s.topic}
            </h2>
            <Goals s={s} />
          </div>
        )}
        <small>AI จำลอง • ใช้คำสำคัญตรวจประเด็น และใช้ต้นฉบับคำนวณความเร็วกับคำแทรก</small>
      </div>
      <div className="actions">
        {invalid ? (
          <button className="primary" onClick={restart}>
            ลองอีกครั้ง
          </button>
        ) : (
          <>
            <button
              className="primary"
              disabled={!draft.trim()}
              onClick={() => (manual ? setRaw(draft) : submit(raw, draft))}
            >
              {manual ? 'ยืนยันข้อความต้นฉบับ' : 'ส่งวิเคราะห์ (AI จำลอง)'}
              <ArrowRight />
            </button>
            {!manual && (
              <button className="link skip" onClick={() => submit(raw, raw)}>
                ข้ามการแก้ไข • ใช้ต้นฉบับ
              </button>
            )}
          </>
        )}
        <div className="row secondary">
          {!invalid && <button onClick={restart}>เริ่มอัดใหม่</button>}
          <button onClick={onMap}>กลับแผนที่</button>
        </div>
      </div>
    </>
  )
}
function Details({ s, r }) {
  const groups = new Map()
  for (const { term, at } of r.hits) {
    if (!groups.has(term)) groups.set(term, [])
    groups.get(term).push(clock(Math.floor(at)))
  }
  const stamp = (t) => clock(Math.floor(t)) + '.' + String(Math.floor(t * 10) % 10)
  return (
    <>
      <h2>สิ่งที่ทำได้ดี</h2>
      <p>
        {r.covered ? 'สื่อสารได้ ' + r.covered + ' จาก 3 ประเด็น' : 'คุณฝึกจนจบรอบแล้ว'}
        {r.pace === 'เหมาะสม' ? ' • ความเร็วพอดี' : ''}
      </p>
      {!r.hits.length && r.count > 0 && <p>เยี่ยมมาก ไม่พบคำฟุ่มเฟือย</p>}
      <h2>จุดที่พัฒนาได้</h2>
      <p>
        {r.reason ||
          (r.covered < 3
            ? 'ลองเพิ่มประเด็นที่ยังขาด'
            : r.wpm < 120
              ? 'ลองเชื่อมประโยคให้ต่อเนื่องขึ้น'
              : r.wpm > 150
                ? 'ลดความเร็วและเว้นจังหวะระหว่างประโยค'
                : 'ลองใช้คำใหม่เพื่อสื่อความหมายเดิม')}
      </p>
      <p lang="en">{s.hint}</p>
      <details>
        <summary>
          วิเคราะห์เนื้อหา • AI จำลอง <ChevronDown />
        </summary>
        {!r.short && (
          <p>
            {['เปิดเรื่อง', 'เนื้อหา', 'สรุป']
              .map((label, i) => label + (r.matched[i] ? ' ✓' : ' –'))
              .join(' • ')}{' '}
            ลองตัดรายละเอียดรองให้เหลือหนึ่งตัวอย่าง
          </p>
        )}
        <p>
          ความชัดเจน (Clarity) •{' '}
          {r.short
            ? 'มีน้อยกว่า 20 คำ ยังประเมินโครงเรื่องไม่ได้'
            : r.matched.every(Boolean)
              ? 'มีทั้งช่วงเปิด เนื้อหา และสรุป'
              : 'ลองเรียงประเด็นตามโครงเรื่องให้ครบ'}
        </p>
        <p>
          ความตรงประเด็น (Relevance) • พบคำสำคัญใน {r.covered}/3 ข้อของหัวข้อ “{s.topic}”
        </p>
        <p>ตัวอย่างปรับประโยค</p>
        <p lang="en">{s.revision}</p>
      </details>
      <details>
        <summary>
          ความเร็ว คำแทรก และช่วงหยุด <ChevronDown />
        </summary>
        <p>
          ความเร็ว • {r.count} คำ ÷ {r.elapsed.toFixed(2)} วินาที × 60{' '}
          {r.wpm !== null ? '≈ ' + r.wpm + ' WPM' : ''} (แนะนำ 120–150 WPM)
        </p>
        <p>คำแทรก • ตรวจ um, uh, like, you know จากต้นฉบับ เวลาโดยประมาณตามตำแหน่งคำ</p>
        {[...groups].map(([k, t]) => (
          <p key={k}>
            {k} × {t.length} • {t.join(', ')}
          </p>
        ))}
        <p>
          ช่วงเงียบเกิน 2 วินาที • {r.pauses.length} ครั้ง {r.mic ? 'โดยประมาณจากระดับเสียง' : 'จากเดโม'}
        </p>
        {r.pauses.map(([a, b]) => (
          <p key={a}>
            {stamp(a)} – {stamp(b)} ({(b - a).toFixed(2)} วินาที)
          </p>
        ))}
      </details>
    </>
  )
}
function Summary({ s, result: r, progress: p, saved, restart, onMap, audio }) {
  const { stars, xp, matched } = r
  return (
    <>
      <Heading title={'สรุปผลภารกิจ: ' + s.title} step={3} complete={stars === 3} />
      <div className="content result">
        <div className="panel story">
          <Scene s={s} end={stars === 3} />
          <h2>{r.reason || (stars === 3 ? s.success : 'ดีมาก! ลองเก็บประเด็นที่เหลืออีกครั้ง')}</h2>
        </div>
        <div className="panel reward">
          <div className="row" aria-label={stars + ' ดาว'}>
            {[1, 2, 3].map((i) => (
              <Star
                key={i}
                fill={i <= stars ? '#ffb626' : 'none'}
                className={i > stars ? 'empty' : ''}
              />
            ))}
          </div>
          <b className="amount">+{xp} EXP</b>
          <div>
            {xp === 75
              ? '50 พื้นฐาน + 25 โบนัสพูดเอง'
              : xp === 50
                ? '50 พื้นฐาน • เปิดสคริปต์แล้ว'
                : 'ลองฝึกอีกครั้งเพื่อรับรางวัล'}
          </div>
          <progress value={p.total_exp % 300} max="300" />
          <div>
            Level {level(p.total_exp)} • {p.total_exp % 300} / 300 EXP (Available {p.available_exp}{' '}
            EXP)
          </div>
          {!saved && <small>เบราว์เซอร์ไม่อนุญาตให้บันทึกความคืบหน้า</small>}
        </div>
        <div>
          <small className="demoLabel">
            {r.mic ? 'ข้อมูลจากข้อความที่กรอกและระดับเสียง' : 'ข้อมูลจากบทพูดจำลอง'} • AI จำลอง
          </small>
          <div className="stats">
            <div className="panel">
              <b>{r.wpm ?? '—'} WPM</b>
              <span className="pill green">{r.pace || 'ไม่มีข้อมูล'}</span>
            </div>
            <div className="panel">
              คำฟุ่มเฟือย<b>{r.hits.length} ครั้ง</b>
            </div>
            <div className="panel">
              ช่วงหยุด &gt;2 วิ<b>{r.pauses.length} ครั้ง</b>
            </div>
          </div>
        </div>
        <div className="panel recap">
          <h2>
            <CircleCheck />
            พบ {r.covered}/3 ประเด็น • {r.count} คำ • {clock(Math.floor(r.elapsed))}
          </h2>
          {s.goals.map((g, i) => (
            <p key={g} className={matched[i] ? 'hit' : ''}>
              {matched[i] ? '✓ พบ' : 'ฝึกเพิ่ม'} • {g}
            </p>
          ))}
          {audio && <audio controls src={audio} aria-label="ฟังเสียงที่อัดไว้" />}
          {r.uncertain && (
            <p className="soft" role="alert">
              พบคำไทยปนอยู่ บางช่วงอาจคลาดเคลื่อน โปรดเทียบกับบทพูดจริง
            </p>
          )}
          <Details s={s} r={r} />
          <details className="soft">
            <summary>
              <BookOpen />
              ตัวอย่างบทพูดแนะนำ (Sample Answer) <ChevronDown />
            </summary>
            <p lang="en">“{s.script.join(' ')}”</p>
          </details>
          <details>
            <summary>
              ดาวและ EXP คิดอย่างไร?
              <ChevronDown />
            </summary>
            <p>
              ฝึกอย่างน้อย {MIN_SECONDS} วินาที มีคำอังกฤษต้นฉบับอย่างน้อย {MIN_WORDS} คำ และพบอย่างน้อย 1 ประเด็น
              จึงได้ดาวข้อละ 1 ดวงตามคำสำคัญในข้อความที่ส่ง เช็กลิสต์ไม่มีผลต่อคะแนน
            </p>
            <p>เมื่อผ่านจะได้ 75 EXP ถ้าเคยเปิดสคริปต์ในรอบนี้จะได้ 50 EXP แม้ปิดไปแล้ว จำนวนดาวไม่เปลี่ยน EXP</p>
            <p>แผนที่เก็บดาวสูงสุด เพิ่ม EXP ทั้งยอดสะสมและยอดใช้ได้ครั้งเดียวต่อรอบ ทุก 300 EXP ขึ้น 1 เลเวล</p>
            <p>เวลาฝึกไม่นับช่วงกดพัก สถิติใช้ต้นฉบับก่อนแก้ไข ไมค์ตรวจระดับเสียงเบื้องต้น แยกเสียงรบกวนจากคำพูดไม่ได้</p>
          </details>
        </div>
      </div>
      <div className="actions">
        <div className="row">
          <button onClick={restart}>
            <RotateCw />
            ฝึกอีกครั้ง
          </button>
          <button className="primary" onClick={onMap}>
            กลับหน้าแผนที่ →
          </button>
        </div>
      </div>
    </>
  )
}

export default function Practice({ index, onMap, save, progress, saved, mode }) {
  const s = stages[index]
  const [round, setRound] = useState(null),
    [result, setResult] = useState(null),
    [video, setVideo] = useState(null),
    [audio, setAudio] = useState(null)
  const [error, fail] = useState(''),
    [waiting, wait] = useState(false)
  const resources = useRef({ token: 0 }).current
  const [attempt, setAttempt] = useState(null)
  const step = result ? 3 : attempt ? 'Review' : round ? 2 : 1
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [step])
  function release() {
    resources.token++
    stopTracks(resources.video)
    resources.video = null
    resources.device?.stop()
    resources.device = null
    if (resources.url) {
      URL.revokeObjectURL(resources.url)
      resources.url = null
    }
  }
  useEffect(() => {
    const hide = () => {
      release()
      setVideo(null)
      setAudio(null)
      setAttempt(null)
      setRound(null)
      setResult(null)
      wait(false)
    }
    window.addEventListener('pagehide', hide)
    return () => {
      window.removeEventListener('pagehide', hide)
      release()
    }
  }, [])
  function cancel() {
    resources.token++
    wait(false)
    fail('')
  }
  async function toggleVideo() {
    if (waiting) return
    if (video) {
      stopTracks(video)
      resources.video = null
      setVideo(null)
      return
    }
    const t = ++resources.token
    wait(true)
    fail('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      if (t !== resources.token) {
        stopTracks(stream)
        return
      }
      resources.video = stream
      setVideo(stream)
    } catch {
      if (t === resources.token) fail('เปิดกล้องไม่ได้ ฝึกแบบเสียงล้วนได้ และเปิดสิทธิ์กล้องภายหลังได้')
    } finally {
      if (t === resources.token) wait(false)
    }
  }
  async function begin(options) {
    const id = crypto.randomUUID?.() ?? String(Date.now())
    const t = ++resources.token
    fail('')
    if (options.mic) {
      wait(true)
      try {
        const device = await openMic()
        if (t !== resources.token) {
          device.stop()
          return
        }
        resources.device = device
        device.start()
      } catch {
        if (t === resources.token) {
          resources.device?.stop()
          resources.device = null
          fail('ใช้งานไมค์ไม่ได้ กดไอคอนข้างที่อยู่เว็บ แล้วอนุญาตไมโครโฟน หรือปิด “อัดเสียงจริง” เพื่อใช้เดโม')
        }
        return
      } finally {
        if (t === resources.token) wait(false)
      }
    }
    setRound({ ...options, id, device: resources.device })
  }
  function finish(data) {
    const t = ++resources.token
    const recording = round.device?.stop()
    resources.device = null
    stopTracks(resources.video)
    resources.video = null
    setVideo(null)
    recording?.then((blob) => {
      if (blob && resources.token === t) {
        resources.url = URL.createObjectURL(blob)
        setAudio(resources.url)
      }
    })
    wait(false)
    fail('')
    setAttempt({
      ...data,
      ...(!round.mic && demoAt(s, data.elapsed)),
      mic: round.mic,
      seen: round.seen,
    })
  }
  function submit(raw, corrected) {
    if (resources.submitted === round.id) return
    resources.submitted = round.id
    const reward = assess(s, { ...attempt, raw, corrected })
    save(reward, round.id)
    setResult({ ...reward, mic: round.mic })
  }
  function restart(leave = false) {
    if (!result && round && !window.confirm('ทิ้งรอบนี้และลบเสียงกับข้อความที่มีอยู่หรือไม่?')) return
    if (leave === true) {
      onMap()
      return
    }
    setAttempt(null)
    release()
    setVideo(null)
    setAudio(null)
    setResult(null)
    setRound(null)
    fail('')
  }
  return (
    <main className={'practice step' + step}>
      {result ? (
        <Summary {...{ s, result, progress, saved, restart, onMap, audio }} />
      ) : attempt ? (
        <Review {...{ s, attempt, audio, submit, restart }} onMap={() => restart(true)} />
      ) : round ? (
        <Speaking {...{ s, round, video, finish, restart, toggleVideo, waiting, error, cancel }} />
      ) : (
        <Intro
          {...{ s, index, mode, begin, video, toggleVideo, waiting, error, cancel }}
          back={onMap}
        />
      )}
    </main>
  )
}
