import React from 'react'
import {
  ArrowRight,
  BookOpen,
  Clock,
  Coffee,
  Info,
  Mic,
  Star,
  UserRound,
  UsersRound,
} from 'lucide-react'
import Stars from './Stars.jsx'

export function Brief({ stage: s, index, stars, start }) {
  const Icon = [Coffee, Info, BookOpen, UserRound, UsersRound, Mic][index]
  return (
    <div className="brief">
      <div className="handle" />
      <div className="row">
        <div className={'badgePic ' + s.id} />
        <div>
          <h2>
            ด่านที่ {index + 1}: {s.title}
          </h2>
          <div className="row">
            <span className="pill green">
              {s.level} ({index < 2 ? 'Easy' : index === 5 ? 'Hard' : 'Medium'})
            </span>
            <span className="pill gold">
              <Stars n={stars} /> {stars}/3
            </span>
          </div>
        </div>
      </div>
      <div className="row wrap">
        <span className="pill">
          <Icon />
          บทบาท: {s.role}
        </span>
        <span className="pill">
          <Clock />
          เวลา: {s.seconds} วินาที
        </span>
      </div>
      <div className="panel soft">
        <p>
          <UserRound />
          ผู้ฟัง: {s.person} ({s.listener})
        </p>
        <p>
          <UsersRound />
          ทักษะที่ฝึก: {s.skill}
        </p>
        <p>
          <Star />
          รางวัล: 50 EXP (พูดเองไม่ดูสคริปต์รับ +50% = 75 EXP)
        </p>
      </div>
      <button className="primary" onClick={start}>
        เข้าสู่เนื้อเรื่องด่าน <ArrowRight />
      </button>
    </div>
  )
}
