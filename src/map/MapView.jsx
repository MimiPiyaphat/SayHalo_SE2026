import React, { useState, useRef, useEffect } from 'react'
import { ChartNoAxesColumn, Headphones, Settings, Trophy, X, Zap } from 'lucide-react'
import { stages } from '../practice/stages.js'
import { access, unlock, level } from '../practice/progress.js'
import { worlds } from './worlds.js'
import WorldSheet from './WorldSheet.jsx'
import CampusBuildings, { buildings } from './CampusBuildings.jsx'
import { Brief } from './StageBrief.jsx'
import Stars from './Stars.jsx'
import { usePermissions } from '../shared/Permissions.jsx'
import UnlockSheet from './UnlockSheet.jsx'

export default function MapView({ showWorld, progress: p, enter, labels, toggle, persist, saved }) {
  const { manage } = usePermissions()
  const modal = useRef(null)
  const [selected, select] = useState(showWorld ? worlds[1].title : null)
  const [highlight, setHighlight] = useState(null)
  const open = (id) => {
    setHighlight(typeof id === 'number' ? id : null)
    select(id)
  }
  const close = () => modal.current?.close()
  useEffect(() => {
    if (selected !== null) modal.current.showModal()
  }, [selected])
  const s = stages[selected],
    lock = s && access(p, s).locked
  const world = selected === 'โลกพรีเซนต์จริง'
  const name = buildings[selected] || selected
  return (
    <main className="campus" aria-label="แผนที่ภารกิจ">
      <CampusBuildings progress={p} {...{ labels, highlight, open }} />
      <header className="hud">
        <div className="profile">
          <img src="/practice/avatar.png" alt="" />
          <div>
            <div className="row">
              <b>Arm0217</b>
              <span className="pill gold">Lv.{level(p.total)}</span>
              <span className="pill peach">🔥 3</span>
            </div>
            <progress value={p.total % 300} max="300" />
            <div>
              {p.total % 300}/300 EXP • Available {p.available}
            </div>
          </div>
        </div>
        <button aria-label="สถิติ" onClick={() => open('สถิติ')}>
          <ChartNoAxesColumn />
        </button>
        <button aria-label="ตั้งค่า" onClick={() => open('ตั้งค่า')}>
          <Settings />
        </button>
      </header>
      <button className="event" onClick={() => open('Event x1.2')}>
        <Trophy /> Event x1.2
      </button>
      {!saved && (
        <span className="saveWarning" role="alert">
          บันทึกไม่ได้ ข้อมูลจะหายเมื่อรีโหลด
        </span>
      )}
      <footer className="mapNav">
        <button onClick={() => open('ฝึกอิสระ')}>
          <Zap color="#cd5500" /> ฝึกอิสระ
        </button>
        <button className="world" onClick={() => open('โลกพรีเซนต์จริง')}>
          <img src={worlds[1].image} alt={worlds[1].title} draggable={false} />
          <span className="worldHint" aria-hidden="true">
            {worlds[1].title}
          </span>
        </button>
      </footer>
      <dialog
        ref={modal}
        className={world ? 'worldDialog' : s || lock ? 'bottomSheet' : ''}
        aria-label={world ? 'เลือกโลก' : name || undefined}
        onClose={() => select(null)}
        onClick={(e) => {
          if (e.target === modal.current) close()
        }}
      >
        {world ? (
          <WorldSheet close={close} present={() => enter('presentation')} />
        ) : (
          <>
            <button className="close" aria-label="ปิด" onClick={close}>
              <X />
            </button>
            {lock ? (
              <UnlockSheet
                stage={s}
                index={selected}
                progress={p}
                close={close}
                confirm={() => persist(unlock(p, s))}
              />
            ) : s ? (
              <Brief
                stage={s}
                index={selected}
                stars={p.stars[selected]}
                start={() => {
                  close()
                  enter(selected)
                }}
              />
            ) : (
              <article>
                <h2>{name}</h2>
                {selected === 'สถิติ' ? (
                  <>
                    <p>
                      Lv.{level(p.total)} · {p.total % 300}/300 EXP · ฝึกต่อเนื่อง 3 วัน
                    </p>
                    {stages.map((stage, i) => (
                      <p key={stage.id}>
                        {stage.title} <Stars n={p.stars[i]} />
                      </p>
                    ))}
                  </>
                ) : selected === 'ตั้งค่า' ? (
                  <>
                  <label>
                    <input type="checkbox" checked={labels} onChange={() => toggle(!labels)} />{' '}
                    แสดงป้ายชื่อตึก
                  </label>
                  <button onClick={() => { close(); manage() }}>จัดการสิทธิ์ไมค์และกล้อง</button>
                  </>
                ) : selected === 'Event x1.2' ? (
                  <p>
                    กิจกรรมยังไม่เปิดในเดโมนี้
                    <br />
                    รับ EXP ตามรูปแบบการฝึกที่เลือก
                  </p>
                ) : (
                  <>
                    <p>ลองพูดประโยคนี้</p>
                    <h3 lang="en">How was your day?</h3>
                    {'speechSynthesis' in window && (
                      <button
                        onClick={() => {
                          speechSynthesis.cancel()
                          const voice = new SpeechSynthesisUtterance('How was your day?')
                          voice.lang = 'en-US'
                          speechSynthesis.speak(voice)
                        }}
                      >
                        <Headphones /> ฟังตัวอย่าง
                      </button>
                    )}
                  </>
                )}
              </article>
            )}
          </>
        )}
      </dialog>
    </main>
  )
}
