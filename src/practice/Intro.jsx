import React, { useState } from 'react'
import { ArrowRight, BookOpen, Flag, MessageSquare, Mic, Video, VideoOff } from 'lucide-react'
import { Heading, Scene, Script, Preview, Goals, Switch } from './PracticeParts.jsx'

import { usePermissions } from '../shared/Permissions.jsx'
import { PracticeOptions } from './PracticeOptions.jsx'
export default function Intro({
  s,
  index,
  back,
  begin,
  video,
  toggleVideo,
  usedScript = false,
  markScript,
}) {
  const { allowed, request } = usePermissions()
  const [guided, setGuided] = useState(false),
    [seen, setSeen] = useState(usedScript),
    [mic, setMic] = useState(allowed.mic)
  const [keywords, setKeywords] = useState([])
  const starter = s.reviewSpeech
  const mode = { keywords, setKeywords }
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
            <PracticeOptions {...{ s, mode }} />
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
            aria-pressed={!guided}
            onClick={() => setGuided(false)}
          >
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
          <Switch active={mic} onClick={() => mic ? setMic(false) : request('mic', () => setMic(true))}>
            <Mic /> ใช้ไมโครโฟนจำลอง
          </Switch>
          <Switch active={!!video} onClick={toggleVideo}>
            {video ? <Video /> : <VideoOff />}เปิดกล้องจำลองฝึกท่าทาง
          </Switch>
          {video && <Preview />}
        </div>
      </div>
      <div className="actions">
        <button className="primary" onClick={() => begin({ guided, seen, mic, keywords })}>
          เริ่มภารกิจฝึกพูด <ArrowRight />
        </button>
      </div>
    </>
  )
}
