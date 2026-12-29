import React, { useState, useRef, useEffect } from 'react'
import { usePermissions } from '../shared/Permissions.jsx'
import { stages } from './stages.js'
import { assess, demoAt } from './assessment.js'
import { useScriptFlag } from './useScriptFlag.js'
import Intro from './Intro.jsx'
import Speaking from './Speaking.jsx'
import PracticeReport from './PracticeReport.jsx'
import Review from './Review.jsx'
import RecordingReady from './RecordingReady.jsx'

export default function Practice({ index, onMap, save, progress, saved }) {
  const s = stages[index]
  const { allowed, request } = usePermissions()
  const { usedScript, markScript, clearScript } = useScriptFlag(s)
  const [video, setVideo] = useState(allowed.camera)
  const [ready, setReady] = useState(null)
  const [round, setRound] = useState(null)
  const [attempt, setAttempt] = useState(null)
  const [result, setResult] = useState(null)
  const submitted = useRef(null)
  const step = result ? 3 : attempt ? 'Review' : round || ready ? 2 : 1

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [step])

  function toggleVideo() {
    if (video) setVideo(false)
    else request('camera', () => setVideo(true))
  }

  function begin({ mic, ...options }) {
    const id = crypto.randomUUID?.() ?? String(Date.now())
    setReady(null)
    setRound({ ...options, id, mockMic: mic && allowed.mic })
  }

  function finish({ elapsed }) {
    setVideo(false)
    setAttempt({ ...demoAt(s, elapsed), elapsed, signal: true, seen: round.seen })
  }

  function submit() {
    if (submitted.current === round.id) return
    submitted.current = round.id
    const reward = assess(s, attempt)
    clearScript()
    if (reward.xp) save(reward, round.id)
    setResult(reward)
  }

  function restart(leave = false) {
    if (!result && round && !window.confirm('ทิ้งรอบนี้และลบข้อความจำลองหรือไม่?')) return
    if (leave === true) return onMap()
    setAttempt(null)
    setReady(null)
    setVideo(false)
    setResult(null)
    setRound(null)
  }

  return (
    <main className={'practice step' + step + ' starter'}>
      {result ? (
        <PracticeReport {...{ s, result, progress, saved, restart, onMap }} />
      ) : attempt ? (
        <Review {...{ s, attempt, submit, restart }} onMap={() => restart(true)} />
      ) : round ? (
        <Speaking {...{ s, round, video, finish, restart, toggleVideo }} />
      ) : ready ? (
        <RecordingReady {...{ s, ready, video }} start={begin} back={() => restart()} />
      ) : (
        <Intro {...{ s, index, usedScript, markScript, video, toggleVideo }} begin={setReady} back={onMap} />
      )}
    </main>
  )
}
