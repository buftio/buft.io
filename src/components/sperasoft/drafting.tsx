import { memo } from 'react'
import { MAIN_TRACK, WORLD_TOP, WORLD_HEIGHT, type Point } from './types'
import { supply } from './track'

const points = (track: Point[]) =>
  track.map(({ x, y }) => x + ',' + y).join(' ')
const ties = points(MAIN_TRACK)
const spare = points(supply)
const pivots = [...MAIN_TRACK.slice(1, 5), supply[2]]

export const Drafting = memo(function Drafting() {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 ${WORLD_TOP} 100 ${WORLD_HEIGHT}`}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id="draft-print" x2=".29" y2="1">
          <stop stopColor="#31617a" />
          <stop offset=".49" stopColor="#235675" />
          <stop offset="1" stopColor="#223351" />
        </linearGradient>
        <linearGradient id="draft-pin" x2=".43" y2="1">
          <stop stopColor="#fff8bb" />
          <stop offset=".48" stopColor="#eeac42" />
          <stop offset=".71" stopColor="#9c4927" />
          <stop offset="1" stopColor="#ffe28a" />
        </linearGradient>
        <pattern
          id="draft-grid"
          patternUnits="userSpaceOnUse"
          width="2"
          height="2"
        >
          <path
            d="M2 0H0V2"
            stroke="#97edeb"
            fill="none"
            strokeWidth=".104"
            opacity=".38"
          />
        </pattern>
        <radialGradient id="draft-light">
          <stop stopColor="#fffbcd" stopOpacity=".98" />
          <stop offset=".51" stopColor="#ffe49e" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffc947" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="draft-shadow">
          <stop stopColor="#381333" stopOpacity=".76" />
          <stop offset=".6" stopColor="#732234" stopOpacity=".35" />
          <stop offset="1" stopColor="#992534" stopOpacity="0" />
        </radialGradient>
        <g id="draft-anchor">
          <circle r="3.12" cy=".38" fill="#4f1e29" />
          <circle r="3.12" fill="#945038" stroke="#f7bf76" strokeWidth=".15" />
          <circle
            r="2.55"
            fill="#3b273b"
            stroke="url(#draft-pin)"
            strokeWidth=".41"
          />
          <circle r="2" fill="#6d3434" />
        </g>
        <g id="draft-pinhead">
          <circle r=".64" cy=".2" fill="#111a28" />
          <circle r=".61" fill="url(#draft-pin)" />
          <circle r=".15" cx="-.12" cy="-.15" fill="#fff" />
        </g>
      </defs>
      <ellipse cx="49" cy="107.8" rx="25" ry="20" fill="url(#draft-light)" />
      <ellipse
        cx="50.2"
        cy="116.43"
        rx="11.5"
        ry="3.8"
        fill="url(#draft-shadow)"
      />
      <g transform="translate(20 109) rotate(-4)">
        <path
          d="M-9.9-11H11V10L8 13H-10Z"
          fill="#863931"
          opacity=".28"
          transform="translate(.42 .6)"
        />
        <path d="M-10-11H11V10L8 13H-10Z" fill="#f3d7ae" />
        <path
          d="M-10.4-11.8H10.4V9.6L7.5 12.4H-10.4Z"
          fill="url(#draft-print)"
        />
        <path d="M-10-11H10V9L7 12H-10Z" fill="url(#draft-grid)" />
        <g fill="none" stroke="#b8eee2">
          <path
            d="M-9.5-10.8H9.5V9.1L7 11.5H-9.5Z"
            strokeWidth=".105"
            opacity=".75"
          />
          <path
            d="M-9 0H9M0-10V11"
            strokeWidth=".09"
            strokeDasharray=".58 .35"
            opacity=".64"
          />
          <path d="M-9 9h6m-6 1h4M6-9.4h2v2" strokeWidth=".2" opacity=".72" />
        </g>
        <path d="M7.5 12.4V9.6H10.4Z" fill="#9dcac5" />
        <use href="#draft-pinhead" x="-8.7" y="-10" />
        <use href="#draft-pinhead" x="8.8" y="-10" />
      </g>
      <g transform="translate(5.9 113) rotate(-12)">
        <path
          d="M-.7-6.5H.7V6L0 8-.7 6Z"
          fill="#934131"
          opacity=".38"
          transform="translate(.4 .42)"
        />
        <rect
          x="-.68"
          y="-6.5"
          rx=".3"
          width="1.36"
          height="12.5"
          fill="#944331"
        />
        <path d="M-.4-5H.31V6H-.4Z" fill="#ffaf43" />
        <path d="M-.7 6H.7L0 8Z" fill="#fff0b9" />
        <path d="M-.3 7.12H.3L0 8Z" fill="#392544" />
        <path d="M-.7-5.6H.7V-4.6H-.7Z" fill="url(#draft-pin)" />
      </g>
      <g
        fill="none"
        stroke="#6e3025"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g transform="translate(.54 .89)" strokeWidth="5.5" opacity=".17">
          <polyline points={ties} />
          <polyline points={spare} />
        </g>
        <g transform="translate(.21 .51)" strokeWidth="4.54" opacity=".21">
          <polyline points={ties} />
          <polyline points={spare} />
        </g>
      </g>
      {pivots.map(({ x, y }) => (
        <use href="#draft-anchor" key={y} x={x} y={y} />
      ))}
    </svg>
  )
})
