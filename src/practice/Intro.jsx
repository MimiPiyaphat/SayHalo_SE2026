import React, { useState } from 'react'
import { ArrowRight, BookOpen, Flag, MessageSquare, Mic, Video, VideoOff } from 'lucide-react'
import { Heading, Scene, Script, Preview, Goals, Switch } from './PracticeParts.jsx'

import { PracticeOptions, MicCheck } from './PracticeOptions.jsx'
export default function Intro({
  s,
  index,
  back,
  begin,
  video,
  toggleVideo,
  waiting,
  error,
  cancel,
  usedScript = false,
  markScript,
}) {
  const [guided, setGuided] = useState(false),
    [seen, setSeen] = useState(usedScript),
    [mic, setMic] = useState(false)
  const [keywords, setKeywords] = useState([])
  const [consent, setConsent] = useState(false)
  const starter = s.reviewSpeech
  const mode = {
    keywords,
    setKeywords,
    mic,
    setMic: (next) => {
      setConsent(false)
      setMic(next)
    },
  }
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
          {starter ? (
            <PracticeOptions {...{ s, mode, waiting }} />
          ) : (
            <h2>
              <Flag />
              ภารกิจของคุณ • บทบาท: {s.role} • {s.seconds} วินาที
            </h2>
          )}
          <Goals s={s} />
        </div>
        <div className="panel modes">
          <h2>เลือกรูปแบบการฝึกพูด</h2>
          <button
            className="option"
            disabled={!!starter && waiting}
            aria-pressed={!guided}
            onClick={() => setGuided(false)}
          >
            <Mic />
            <b>พูดเอง (Free Speech)</b>
            <span className="pill">{seen ? 'ปกติ (50 EXP)' : '+50% EXP (75 EXP)'}</span>
          </button>
          <button
            className="option"
            disabled={!!starter && waiting}
            aria-pressed={guided}
            aria-expanded={guided}
            onClick={() => {
              setGuided(!guided)
              setSeen(true)
              if (starter) markScript()
            }}
          >
            <BookOpen />
            <b>ดูสคริปต์ตัวอย่าง{starter ? <br /> : ' '}(Guided)</b>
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
          {starter ? (
            mic && (
              <>
                <Switch active={mic} onClick={() => !waiting && mode.setMic(false)}>
                  <Mic />
                  อัดเสียงจริง
                </Switch>
                <small>
                  ฟังแล้วกรอกบทพูดเอง • ไม่มีการอัปโหลด • โปรดหลีกเลี่ยงการใส่ชื่อหรือข้อมูลระบุตัวตนของบุคคลอื่น
                </small>
                <small>กล้องใช้ดูท่าทางเท่านั้น • การวิเคราะห์ AI เป็นแบบจำลอง</small>
                <label className="consent">
                  <input
                    type="checkbox"
                    checked={consent}
                    disabled={waiting}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  ยินยอมให้อัดเสียงชั่วคราวในเครื่องจนออกจากผลรอบนี้
                </label>
                {consent && !waiting && <MicCheck />}
              </>
            )
          ) : (
            <>
              <Switch active={mic} onClick={() => setMic(!mic)}>
                <Mic />
                อัดเสียงจริง
              </Switch>
              <small>
                {mic
                  ? 'เสียงอยู่ในเครื่องจนออกจากหน้าสรุป • กล้องแสดงภาพเท่านั้น'
                  : 'โหมดเดโม • จำลองการพูดโดยไม่ใช้ไมค์'}
              </small>
            </>
          )}
        </div>
      </div>
      <div className="actions">
        {error && <p role="alert">{error}</p>}
        {waiting ? (
          <button onClick={cancel}>กำลังรอสิทธิ์อุปกรณ์ • ยกเลิก</button>
        ) : (
          <button
            className="primary"
            disabled={!!starter && mic && !consent}
            onClick={() => begin({ guided, seen, mic, keywords })}
          >
            เริ่มภารกิจฝึกพูด <ArrowRight />
          </button>
        )}
      </div>
    </>
  )
}
