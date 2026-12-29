import React, { useRef, useEffect } from 'react'
import { ArrowLeft, Leaf, UserRound } from 'lucide-react'

export function Heading({ title, step, back, paused, demo, complete, stepLabel }) {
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
          ขั้นที่ {step}/3
          {step === 1
            ? ': เนื้อเรื่องและภารกิจ'
            : step === 3
              ? complete
                ? ': สำเร็จ!'
                : ': จบการฝึก'
              : title
                ? stepLabel || ': ตรวจบทพูด'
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
export function Scene({ s, end = false, mini = false }) {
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
export function Script({ s }) {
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
export function Preview({ stream }) {
  const ref = useRef()
  useEffect(() => {
    ref.current.srcObject = stream
  }, [stream])
  return (
    <video className="preview" muted playsInline autoPlay ref={ref} aria-label="ภาพกล้องตัวอย่าง" />
  )
}
export function Switch({ active, onClick, children }) {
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
    </>
  )
}
