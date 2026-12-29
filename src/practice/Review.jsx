import React, { useState } from 'react'
import { Flag, ArrowRight } from 'lucide-react'
import { Heading, Scene, Goals } from './PracticeParts.jsx'
import { clock } from '../shared/clock.js'
import { MIN_SECONDS, MIN_WORDS, words, assess } from './assessment.js'

export default function Review({ s, attempt, audio, submit, restart, onMap }) {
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
