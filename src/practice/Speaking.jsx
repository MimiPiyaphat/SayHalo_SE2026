import React, { useState, useRef, useEffect } from 'react'
import {
  BookOpen,
  Circle,
  CircleCheck,
  ListChecks,
  Mic,
  Pause,
  Play,
  Square,
  Video,
  VideoOff,
} from 'lucide-react'
import { Heading, Scene, Script, Preview } from './PracticeParts.jsx'
import { clock } from '../shared/clock.js'

import { demoAt, words, MIN_WORDS } from './assessment.js'
export default function Speaking({
  s,
  round,
  video,
  finish,
  restart,
  toggleVideo,
}) {
  const starter = s.reviewSpeech
  const { guided } = round
  const [paused, setPaused] = useState(false),
    [elapsed, time] = useState(0)
  const [checked, check] = useState([false, false, false]),
    [wave, draw] = useState(Array(15).fill(0))
  const state = useRef({
    from: performance.now(),
    previous: 0,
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
    finish({ elapsed: Math.min(s.seconds, Math.floor(elapsedMs() / 10) / 100) })
  }
  function pause() {
    if (timer.paused) {
      timer.from = performance.now()
    } else {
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
      const amount = 0.35 + 0.32 * Math.sin(seconds * 9) + 0.23 * Math.sin(seconds * 17)
      draw((prev) => [...prev.slice(1), Math.abs(amount)])
    }, 80)
    return () => clearInterval(id)
  }, [checked])
  return (
    <>
      <Heading step={2} paused={paused} demo />
      <div className="content playing">
        <div className="panel row partner">
          <Scene s={s} mini />
          <div className="soft">
            <b>{s.person}</b>
            <br />“{s.short}”
          </div>
        </div>
        {video && <Preview />}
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
              {starter ? (
                <button
                  className="pill"
                  aria-pressed={!!video}
                  onClick={toggleVideo}
                >
                  {video ? <Video /> : <VideoOff />}
                  {video ? 'ปิดกล้องจำลอง' : 'เปิดกล้องจำลอง'}
                </button>
              ) : (
                <span className="pill">
                  {video ? <Video /> : <VideoOff />}
                  {video ? 'พรีวิวกล้อง' : 'โหมดเสียงล้วน'}
                </span>
              )}
              <span className="pill green">
                <Mic />
                {paused ? 'พักเสียงแล้ว' : round.mockMic ? 'ไมค์จำลอง' : 'เสียงจำลอง'}
              </span>
            </div>
            {starter && (
              <>
                <small className="meter">
                  เดโม • {words(demoAt(s, elapsed).raw).length} คำ • ขั้นต่ำ {MIN_WORDS} คำ
                </small>
                <small className={s.seconds - elapsed <= 10 ? 'deadline' : ''}>
                  {s.seconds - elapsed <= 10 ? 'เหลือ ' + (s.seconds - elapsed) + ' วินาที • ' : ''}
                  จบอัตโนมัติเมื่อครบเวลา
                </small>
              </>
            )}
          </div>
          {starter && round.keywords?.length > 0 && (
            <div className="panel row wrap">
              {round.keywords.map((k) => (
                <span className="pill green" key={k}>
                  {k}
                </span>
              ))}
            </div>
          )}
          {!starter && (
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
          )}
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
