import React, { useState, useRef } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { worlds } from './worlds.js'

export default function WorldSheet({ close, present }) {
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
