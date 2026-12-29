import React, { useState, useRef, useEffect } from 'react'
import { stages } from './stages.js'
import { award } from './progress.js'
import { openMic, stopTracks } from '../shared/audio.js'
import Intro from './Intro.jsx'
import Speaking from './Speaking.jsx'
import Summary from './Summary.jsx'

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
