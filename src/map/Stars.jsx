import React from 'react'
import { Star } from 'lucide-react'

export default function Stars({ n }) {
  return (
    <span className="stars" aria-label={n + ' จาก 3 ดาว'}>
      {[1, 2, 3].map((i) => (
        <Star key={i} fill={i <= n ? 'currentColor' : 'none'} className={i > n ? 'empty' : ''} />
      ))}
    </span>
  )
}
