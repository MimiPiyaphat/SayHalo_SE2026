import React, { useState, useRef, useEffect } from 'react'
import { stages } from './stages.js'
import { award } from './progress.js'
import { openMic, stopTracks } from '../shared/audio.js'
import Intro from './Intro.jsx'
import Speaking from './Speaking.jsx'
import Summary from './Summary.jsx'

import { assess, demoAt } from './assessment.js'
import PracticeReport from './PracticeReport.jsx'
import Review from './Review.jsx'
import { useScriptFlag } from './useScriptFlag.js'
export default function Practice({ index, onMap, save, progress, saved }) {
  const s = stages[index]
  const starter = s.reviewSpeech
  const { usedScript, markScript, clearScript } = useScriptFlag(s)
  const Report = starter ? PracticeReport : Summary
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
      if (t === resources.token)
        fail(
          !starter
            ? 'เปิดกล้องไม่ได้ ยังฝึกโดยไม่ใช้กล้องได้'
            : 'เปิดกล้องไม่ได้ ฝึกแบบเสียงล้วนได้ และเปิดสิทธิ์กล้องภายหลังได้',
        )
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
          fail(
            !starter
              ? 'ใช้งานไมค์ไม่ได้ กรุณาตรวจสิทธิ์ หรือปิด “อัดเสียงจริง” เพื่อใช้เดโม'
              : 'ใช้งานไมค์ไม่ได้ กดไอคอนข้างที่อยู่เว็บ แล้วอนุญาตไมโครโฟน หรือปิด “อัดเสียงจริง” เพื่อใช้เดโม',
          )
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
    if (!starter) {
      const reward = award(data.checked, round.seen, data.eligible)
      save(reward, round.id)
      setResult({ ...data, ...reward, mic: round.mic, seen: round.seen })
      return
    }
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
    clearScript()
    if (reward.xp) save(reward, round.id)
    setResult({ ...reward, mic: round.mic })
  }
  function restart(leave = false) {
    if (starter && !result && round && !window.confirm('ทิ้งรอบนี้และลบเสียงกับข้อความที่มีอยู่หรือไม่?')) return
    if (leave === true) {
      onMap()
      return
    }
    wait(false)
    setAttempt(null)
    release()
    setVideo(null)
    setAudio(null)
    setResult(null)
    setRound(null)
    fail('')
  }
  return (
    <main className={'practice step' + step + (starter ? ' starter' : '')}>
      {result ? (
        <Report {...{ s, result, progress, saved, restart, onMap, audio }} />
      ) : attempt ? (
        <Review {...{ s, attempt, audio, submit, restart }} onMap={() => restart(true)} />
      ) : round ? (
        <Speaking {...{ s, round, video, finish, restart, toggleVideo, waiting, error, cancel }} />
      ) : (
        <Intro
          {...{
            s,
            index,
            usedScript,
            markScript,
            begin,
            video,
            toggleVideo,
            waiting,
            error,
            cancel,
          }}
          back={onMap}
        />
      )}
    </main>
  )
}
