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
import { stages, level, clock, award } from './stages'
import { openMic, stopTracks } from './audio'

function Heading({ title, step, back, paused, demo, complete }) {
  return (
    <div className="heading">
      {step === 2 ? (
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
          ขั้นที่ {step}/3
          {step === 1
            ? ': เนื้อเรื่องและภารกิจ'
            : step === 3
              ? complete
                ? ': สำเร็จ!'
                : ': จบการฝึก'
              : ''}
        </span>
        <span className="dots">
          {[1, 2, 3].map((i) => (
            <i key={i} className={i === step ? 'now' : i < step ? 'past' : ''} />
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
function Intro({ s, index, back, begin, video, toggleVideo, waiting, error, cancel }) {
  const [guided, setGuided] = useState(false),
    [seen, setSeen] = useState(false),
    [mic, setMic] = useState(false)
  return (
    <>
      <Heading title={'ด่านที่ ' + (index + 1) + ': ' + s.title} step={1} back={back} />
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
          {s.goals.map((goal, i) => (
            <div className="goal" key={i}>
              <b>{i + 1}</b>
              {goal}
            </div>
          ))}
        </div>
        <div className="panel modes">
          <h2>เลือกรูปแบบการฝึกพูด</h2>
          <button className="option" aria-pressed={!guided} onClick={() => setGuided(false)}>
            <Mic />
            <b>พูดเอง (Free Speech)</b>
            <span className="pill">{seen ? 'ปกติ (50 EXP)' : '+50% EXP (75 EXP)'}</span>
          </button>
          <button
            className="option"
            aria-pressed={guided}
            aria-expanded={guided}
            onClick={() => {
              setGuided(!guided)
              setSeen(true)
            }}
          >
            <BookOpen />
            <b>ดูสคริปต์ตัวอย่าง (Guided)</b>
            <span className="pill">EXP ปกติ (50 EXP)</span>
            <small>{seen ? 'เปิดสคริปต์แล้ว รอบนี้รับสูงสุด 50 EXP' : 'เปิดดูสคริปต์จะได้รับ EXP ปกติ'}</small>
          </button>
          {guided && <Script s={s} />}
        </div>
        <div className="panel devices">
          <Switch active={!!video} onClick={toggleVideo}>
            {video ? <Video /> : <VideoOff />}เปิดกล้องฝึกท่าทาง
          </Switch>
          {video && <Preview stream={video} />}
          <Switch active={mic} onClick={() => setMic(!mic)}>
            <Mic />
            อัดเสียงจริง
          </Switch>
          <small>
            {mic
              ? 'เสียงอยู่ในเครื่องจนออกจากหน้าสรุป • กล้องแสดงภาพเท่านั้น'
              : 'โหมดเดโม • จำลองการพูดโดยไม่ใช้ไมค์'}
          </small>
        </div>
      </div>
      <div className="actions">
        {error && <p role="alert">{error}</p>}
        {waiting ? (
          <button onClick={cancel}>กำลังรอสิทธิ์อุปกรณ์ • ยกเลิก</button>
        ) : (
          <button className="primary" onClick={() => begin({ guided, seen, mic })}>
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

function Speaking({ s, round, video, finish, restart }) {
  const { mic, device, guided } = round
  const [paused, setPaused] = useState(false),
    [elapsed, time] = useState(0)
  const [checked, check] = useState([false, false, false]),
    [wave, draw] = useState(Array(15).fill(0))
  const state = useRef({
    from: performance.now(),
    previous: 0,
    sound: 0,
    done: false,
    paused: false,
  })
  const [warning, warn] = useState(false)
  const timer = state.current
  function elapsedMs() {
    return timer.previous + (timer.paused ? 0 : performance.now() - timer.from)
  }
  function end() {
    if (timer.done) return
    timer.done = true
    finish({
      checked,
      eligible: !mic || timer.sound >= 5,
      elapsed: Math.min(s.seconds, Math.floor(elapsedMs() / 1000)),
    })
  }
  function pause() {
    if (timer.paused) {
      device?.resume()
      timer.from = performance.now()
    } else {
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
        warn(true)
        return
      }
      const amount = mic
        ? device.read()
        : 0.35 + 0.32 * Math.sin(seconds * 9) + 0.23 * Math.sin(seconds * 17)
      if (mic && amount > 0.012) timer.sound++
      draw((prev) => [...prev.slice(1), mic ? Math.min(1, amount * 11) : Math.abs(amount)])
    }, 80)
    return () => clearInterval(id)
  }, [checked])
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
              <span className="pill">
                {video ? <Video /> : <VideoOff />}
                {video ? 'พรีวิวกล้อง' : 'โหมดเสียงล้วน'}
              </span>
              <span className="pill green">
                <Mic />
                {paused
                  ? 'พักเสียงแล้ว'
                  : !mic
                    ? 'เสียงจำลอง'
                    : warning
                      ? 'ไมค์หยุดทำงาน'
                      : 'ไมค์กำลังบันทึก'}
              </span>
            </div>
          </div>
          <div className="panel checklist">
            <h2>
              <ListChecks />
              เช็กประเด็นระหว่างพูด
            </h2>
            <small>แตะข้อที่พูดแล้วเพื่อรับดาวและ EXP</small>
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
function Summary({ s, result: r, progress: p, saved, restart, onMap, audio }) {
  const { stars, xp, base, bonus, eligible, checked } = r
  return (
    <>
      <Heading title={'สรุปผลภารกิจ: ' + s.title} step={3} complete={stars === 3} />
      <div className="content result">
        <div className="panel story">
          <Scene s={s} end={stars === 3} />
          <h2>
            {!eligible
              ? 'ตรวจไม่พบเสียงเพียงพอ ลองเช็กไมค์แล้วฝึกอีกครั้ง'
              : stars === 3
                ? s.success
                : stars
                  ? 'อีกนิดเดียว! ลองฝึกประเด็นที่เหลืออีกครั้ง'
                  : 'ยังไม่ได้เช็กประเด็น ลองฝึกใหม่แล้วแตะข้อที่พูดแล้ว'}
          </h2>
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
            ({base} พื้นฐาน{bonus ? ' + ' + bonus + ' โบนัสพูดเอง' : r.seen ? ' • เปิดสคริปต์แล้ว' : ''})
          </div>
          <progress value={p.total % 300} max="300" />
          <div>
            Level {level(p.total)} • {p.total % 300} / 300 EXP (Available {p.total} EXP)
          </div>
          {!saved && <small>เบราว์เซอร์ไม่อนุญาตให้บันทึกความคืบหน้า</small>}
        </div>
        <div>
          <small className="demoLabel">สถิติตัวอย่างจากเดโม • ไม่ได้วิเคราะห์เสียงจริง</small>
          <div className="stats">
            <div className="panel">
              <b>{s.example[0]} WPM</b>
              <span className="pill green">เหมาะสม</span>
            </div>
            <div className="panel">
              คำฟุ่มเฟือย<b>{s.example[1]} ครั้ง</b>
            </div>
            <div className="panel">
              ช่วงหยุด &gt;2 วิ<b>{s.example[2]} ครั้ง</b>
            </div>
          </div>
        </div>
        <div className="panel recap">
          <h2>
            <CircleCheck />
            ผ่าน {stars}/3 ประเด็นภารกิจ • {clock(r.elapsed)}
          </h2>
          {s.goals.map((g, i) => (!checked[i] || !eligible ? <p key={g}>ฝึกเพิ่ม • {g}</p> : null))}
          {audio && <audio controls src={audio} aria-label="ฟังเสียงที่อัดไว้" />}
          <details className="soft" open>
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
              ใช้รายการที่คุณเช็กเอง ข้อละ 1 ดาว{' '}
              {r.mic
                ? 'ต้องตรวจพบระดับเสียงรวมอย่างน้อย 0.4 วินาที ระบบยังแยกเสียงพูดจากเสียงรบกวนไม่ได้'
                : 'โหมดเดโมไม่ใช้ไมโครโฟน'}
            </p>
            <p>
              พูดเองได้ 25 EXP ต่อข้อ เปิดสคริปต์แล้วได้ 50 × จำนวนดาว ÷ 3 ปัดเป็นจำนวนเต็ม แม้ปิดสคริปต์ภายหลังก็ตาม
            </p>
            <p>แผนที่แสดงดาวสูงสุด รับ EXP หนึ่งครั้งต่อรอบที่จบ ทุก 300 EXP ขึ้น 1 เลเวล</p>
            <p>
              เวลามาจากตัวจับเวลาที่ไม่นับตอนพัก ส่วนความเร็วเป็นคำต่อนาที (WPM) จำนวนคำฟุ่มเฟือย และช่วงเงียบเกิน 2
              วินาที เป็นค่าตัวอย่างตามด่าน ไม่มีผลต่อดาวหรือ EXP
            </p>
          </details>
        </div>
      </div>
      <div className="actions">
        <button disabled className="link">
          ดูรายงานวิเคราะห์ละเอียด (เร็ว ๆ นี้)
        </button>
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

export default function Practice({ index, onMap, save, progress, saved }) {
  const s = stages[index]
  const [round, setRound] = useState(null),
    [result, setResult] = useState(null),
    [video, setVideo] = useState(null),
    [audio, setAudio] = useState(null)
  const [error, fail] = useState(''),
    [waiting, wait] = useState(false)
  const resources = useRef({ token: 0 }).current
  const step = result ? 3 : round ? 2 : 1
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
      if (t === resources.token) fail('เปิดกล้องไม่ได้ ยังฝึกโดยไม่ใช้กล้องได้')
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
          fail('ใช้งานไมค์ไม่ได้ กรุณาตรวจสิทธิ์ หรือปิด “อัดเสียงจริง” เพื่อใช้เดโม')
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
    const reward = award(data.checked, round.seen, data.eligible)
    save(reward, round.id)
    setResult({ ...data, ...reward, mic: round.mic, seen: round.seen })
  }
  function restart() {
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
      ) : round ? (
        <Speaking {...{ s, round, video, finish, restart }} />
      ) : (
        <Intro {...{ s, index, begin, video, toggleVideo, waiting, error, cancel }} back={onMap} />
      )}
    </main>
  )
}
