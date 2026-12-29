import React from 'react'
import { Clock, LockKeyhole, UserRound, UsersRound } from 'lucide-react'
import { access } from '../practice/progress.js'

export default function UnlockSheet({ stage, index, progress, confirm, close }) {
  const { missing } = access(progress, stage)
  return (
    <div className="brief">
      <div className="handle" />
      <div className="row">
        <div className="lockBadge">
          <LockKeyhole />
        </div>
        <div>
          <h2>
            ด่านที่ {index + 1}: {stage.title}
            {stage.id === 'interview' && 'ฝึกงาน'}
          </h2>
          <span className="pill peach">
            {stage.level} ({index === 5 ? 'Hard' : 'Medium'})
          </span>
        </div>
      </div>
      <div className="row wrap">
        <span className="pill">
          <UserRound />
          บทบาท: {stage.role}
        </span>
        <span className="pill">
          <Clock />
          เวลา: {stage.seconds} วินาที{index === 3 && ' (2 ช่วง)'}
        </span>
        <span className="pill">
          <UsersRound />
          ผู้ฟัง: {stage.listener}
        </span>
      </div>
      <div className="panel unlockCost">
        <h2>ใช้ {stage.cost} EXP เพื่อปลดล็อกด่านนี้</h2>
        <p>EXP คงเหลือของคุณ: {progress.available} EXP</p>
        <p>
          {missing
            ? `ต้องการอีก ${missing} EXP เพื่อปลดล็อก`
            : 'ปลดล็อกแล้ว EXP รวมและเลเวลจะไม่ลดลง'}
        </p>
      </div>
      <button className="accentAction" disabled={!!missing} onClick={confirm}>
        <LockKeyhole /> ยืนยันปลดล็อกด้วย {stage.cost} EXP
      </button>
      <button className="cancelUnlock" onClick={close}>
        ยกเลิก
      </button>
    </div>
  )
}
