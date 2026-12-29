import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Mic, ShieldCheck, Video, UserRound } from 'lucide-react'

const devices = {
  mic: { title: 'ไมโครโฟน', detail: 'แสดงคลื่นเสียงและบทพูดตัวอย่าง', Icon: Mic },
  camera: { title: 'กล้อง', detail: 'แสดงภาพตัวอย่างสำหรับฝึกจัดท่าทาง', Icon: Video },
}
const none = { mic: false, camera: false }
const PermissionContext = createContext({ allowed: none })
export const usePermissions = () => useContext(PermissionContext)

export function PermissionProvider({ children }) {
  const [allowed, setAllowed] = useState(none)
  const [prompt, setPrompt] = useState({ initial: true })

  function request(device, onAllow) {
    if (allowed[device]) onAllow()
    else setPrompt({ device, onAllow })
  }

  function apply(next) {
    setAllowed(next)
    setPrompt(null)
    if (prompt.device && next[prompt.device]) prompt.onAllow()
  }

  return (
    <PermissionContext.Provider value={{ allowed, request, manage: () => setPrompt({}) }}>
      {children}
      {prompt && (
        <PermissionDialog
          allowed={allowed}
          device={prompt.device}
          initial={prompt.initial}
          apply={apply}
          cancel={() => setPrompt(null)}
        />
      )}
    </PermissionContext.Provider>
  )
}

function PermissionDialog({ allowed, device, initial, apply, cancel }) {
  const dialog = useRef(null)
  const [draft, setDraft] = useState(allowed)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])
  const single = devices[device]
  return (
    <dialog ref={dialog} className="permissions" aria-labelledby="permissionTitle"
      aria-describedby="permissionInfo" onCancel={cancel}>
      <div className="permissionBody">
        <span className="pill green"><ShieldCheck /> PDPA • โหมดจำลอง</span>
        <h1 id="permissionTitle">{single ? 'อนุญาตให้ใช้' + single.title + 'จำลอง?' : 'ความเป็นส่วนตัวและสิทธิ์การใช้งาน'}</h1>
        <p id="permissionInfo">SayHalo ใช้ข้อมูลตัวอย่างในการฝึก ไม่มีการเปิดไมค์หรือกล้องจริง และไม่มีการบันทึกหรือส่งภาพและเสียงของคุณ</p>
        {single ? <b>{single.detail}</b> : (
          <div className="permissionList">
            {Object.entries(devices).map(([id, { title, detail, Icon }]) => (
              <label key={id}>
                <Icon />
                <span><b>{title}</b><small>{detail}</small></span>
                <input type="checkbox" checked={draft[id]} aria-label={title}
                  onChange={e => setDraft({ ...draft, [id]: e.target.checked })} />
              </label>
            ))}
          </div>
        )}
        <small>ฝึกได้แม้ไม่อนุญาต เปลี่ยนสิทธิ์ได้ที่ตั้งค่าบนแผนที่ สิทธิ์จะรีเซ็ตเมื่อโหลดหน้าใหม่ ส่วนดาวและ EXP ยังเก็บไว้ในเบราว์เซอร์</small>
        <button className="primary" disabled={initial && !draft.mic && !draft.camera}
          onClick={() => apply(single ? { ...allowed, [device]: true } : draft)}>
          {single ? 'อนุญาต' : initial ? 'อนุญาตตามที่เลือก' : 'บันทึกสิทธิ์'}
        </button>
        <button onClick={cancel}>{single ? 'ไม่อนุญาต' : initial ? 'ข้ามและฝึกโดยไม่ให้สิทธิ์' : 'ยกเลิก'}</button>
      </div>
    </dialog>
  )
}

export function CameraPreview() {
  return (
    <div className="mockCamera" role="img" aria-label="ภาพกล้องจำลอง">
      <UserRound aria-hidden="true" />
      <span>ภาพจำลอง • ไม่ได้เปิดกล้องจริง</span>
    </div>
  )
}
