import React from 'react'
import { LockKeyhole } from 'lucide-react'
import { stages } from '../practice/stages.js'
import { access } from '../practice/progress.js'
import Stars from './Stars.jsx'

export const buildings = stages.map((s) => (s.cost ? s.title : s.title + ' (' + s.en + ')'))
const positions = [83, 71, 58, 44, 31, 16]
// Silhouettes traced on campus.png in a 400 × 900 coordinate system.
const outlines = [
  'M71 721 L128 679 167 707 167 720 Q177 738 166 742 L167 773 115 814 105 810 104 804 73 783 Z',
  'M248 610 L271 594 288 591 303 615 303 664 281 683 250 665 249 651 252 649 252 633 247 628 Z',
  'M79 497 L134 457 175 485 174 535 163 543 164 562 144 577 137 565 118 585 79 558 Z',
  'M239 360 L273 334 324 367 323 427 296 448 296 463 273 452 268 458 248 447 250 438 239 432 Z',
  'M71 250 L123 213 168 242 168 316 144 336 131 327 137 336 120 347 113 342 105 346 71 318 Z',
  'M241 107 L270 87 Q276 77 287 74 L294 54 302 74 Q328 81 326 114 L348 129 345 158 327 175 327 202 313 213 293 201 273 215 236 190 245 178 Z',
]

export default function CampusBuildings({ progress: p, labels, highlight, open }) {
  return (
    <div className="terrain">
      {buildings.map((title, i) => {
        const { locked, missing } = access(p, stages[i])
        const status = missing ? `ขาด ${missing} EXP` : 'พร้อมปลดล็อก'
        return (
          <button
            key={title}
            className={'building ' + (i % 2 ? 'east' : 'west') + (highlight === i ? ' chosen' : '')}
            style={{ top: positions[i] + '%' }}
            onClick={() => open(i)}
            aria-label={locked ? title + ' ' + status : title}
          >
            <svg
              className="buildingGlow"
              aria-hidden="true"
              viewBox={`${i % 2 ? 212 : 40} ${positions[i] * 9 - 61.2} 148 122.4`}
              preserveAspectRatio="none"
            >
              <defs>
                <filter
                  id={`halo-${i}`}
                  x="-50%"
                  y="-50%"
                  width="200%"
                  height="200%"
                  colorInterpolationFilters="sRGB"
                >
                  <feGaussianBlur stdDeviation="8" />
                  <feComponentTransfer>
                    <feFuncA type="linear" slope="1.65" />
                  </feComponentTransfer>
                  <feComposite in2="SourceAlpha" operator="out" />
                </filter>
              </defs>
              <path d={outlines[i]} filter={`url(#halo-${i})`} />
            </svg>
            {labels && (
              <span className="tag">
                <b>
                  {locked ? <LockKeyhole /> : <i className={i >= 2 ? 'medium' : ''} />}
                  {title}
                </b>
                {locked ? (
                  <span className={missing ? 'pill gold' : 'pill green'}>{status}</span>
                ) : (
                  <span className="row">
                    <span className={'pill ' + (i >= 2 ? 'peach' : 'green')}>
                      {stages[i].level}
                    </span>
                    <Stars n={p.stars[i]} />
                  </span>
                )}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
