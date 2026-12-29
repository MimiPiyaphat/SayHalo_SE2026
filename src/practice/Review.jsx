import React from 'react'
import { ArrowRight } from 'lucide-react'
import { clock } from '../shared/clock.js'
import { MIN_SECONDS, MIN_WORDS, words } from './assessment.js'
import { Heading, Scene } from './PracticeParts.jsx'

export default function Review({ s, attempt, audio, submit, restart, onMap }) {
  const { pending, elapsed, mic, interrupted, recordingFailed, signal, raw } = attempt
  const error = interrupted
    ? 'ไมค์หยุดทำงานระหว่างอัด'
    : recordingFailed
      ? 'ไม่สามารถบันทึกไฟล์เสียงได้'
      : elapsed < MIN_SECONDS
        ? 'เสียงสั้นเกินกว่าจะวิเคราะห์ได้ (ขั้นต่ำ 5 วินาที)'
        : !signal
          ? 'ไม่พบสัญญาณเสียงเพียงพอ'
          : ''
  const count = words(raw ?? '').length
  return (
    <>
      <Heading title="ตรวจบทพูดก่อนส่ง" step={2} />
      <div className="content review">
        {pending ? (
          <p role="status">กำลังเตรียมผลถอดเสียง…</p>
        ) : (
          <>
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
              {mic && audio && <audio controls src={audio} aria-label="ฟังเสียงที่อัดไว้" />}
              {error ? (
                <p role="alert">รอบนี้ 0 ดาว • 0 EXP ลองฝึกอีกครั้ง</p>
              ) : (
                <>
                  <span className="pill green">ผลถอดเสียงจำลอง • Mockup</span>
                  <h2>ข้อความบทพูด</h2>
                  <p className="soft" lang="en">
                    {raw}
                  </p>
                  <p>
                    {count} คำ • ขั้นต่ำ {MIN_WORDS} คำ
                  </p>
                  {count < MIN_WORDS && (
                    <small className="deadline">
                      ขาดอีก {MIN_WORDS - count} คำ • รอบนี้ยังไม่ได้ดาวและ EXP
                    </small>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
      <div className="actions">
        {!pending &&
          (error ? (
            <button className="primary" onClick={restart}>
              ลองอีกครั้ง
            </button>
          ) : (
            <button className="primary" onClick={submit}>
              ดูผลวิเคราะห์ <ArrowRight />
            </button>
          ))}
        <div className="row secondary">
          {!pending && !error && <button onClick={restart}>เริ่มอัดใหม่</button>}
          <button onClick={onMap}>กลับแผนที่</button>
        </div>
      </div>
    </>
  )
}
