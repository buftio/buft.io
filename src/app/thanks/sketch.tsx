import type { ReactNode } from 'react'
import type { ProjectId } from '@/lib/projects'

const sketches = {
  kontur: (
    <>
      <rect x="6" y="39" width="80" height="11" rx="5.5" />
      <path strokeDasharray="3 5" d="M12 44.5h68" opacity=".7" />
      <path d="M18 50v5m56-5v5M11 55h15m40 0h14" />
      <g>
        <path fill="#c94537" d="M18 20c-14-5-15 19 0 19s15-24 0-19Z" />
        <path stroke="#b4ce87" d="m12 22 6-2 5 3m-5-3q1-6 4-6" />
        <path d="M11.5 28q0-2 1.5-3" />
      </g>
    </>
  ),
  yandex: (
    <>
      <path d="M21 36h47l12 17H12l9-17Z" fill="#633c32" />
      <path
        pathLength="1"
        stroke="#fcd384"
        strokeWidth="3"
        d="m37 44 7 4 11-8"
      />
      <g>
        <path
          fill="#432632"
          d="M31 31h30c0-8-11-4-11-12 0-5 4-5 4-10 0-8-16-8-16 0 0 5 4 5 4 10 0 8-11 4-11 12Z"
        />
        <path d="M32 33h28M42 16h8M42 8q1-2 3-2" />
      </g>
    </>
  ),
  quantori: (
    <>
      <ellipse
        cx="46"
        cy="30"
        rx="34"
        ry="12"
        transform="rotate(-28 46 30)"
        strokeDasharray="2 4"
      />
      <g>
        <path d="m28 23 17 9 18-18M45 32l6 15" />
        <circle cx="28" cy="23" r="6" fill="#bf6940" />
        <circle cx="45" cy="32" r="8" fill="#643e67" />
        <circle cx="63" cy="14" r="7" fill="#643e67" />
        <circle cx="51" cy="47" r="5" fill="#bf6940" />
      </g>
    </>
  ),
  sperasoft: (
    <>
      <path d="M5 48Q26 49 42 33v16H27m36-5h23l-7 7H67Z" />
      <path d="m36 39-7 8m12-5-5 6M43 24q19-17 30 6" strokeDasharray="1 5" />
      <circle cx="11" cy="41" r="6.3" fill="#e9a23f" stroke="#ffe7aa" />
    </>
  ),
  epam: (
    <>
      <rect
        x="10"
        y="17"
        width="72"
        height="28"
        rx="3"
        transform="rotate(-10 46 31)"
      />
      <path d="M23 21l5 27m-11-8 1 5m-3-17 1 8" />
      <g>
        <path
          fill="#814161"
          d="M38 40q-10-10 2-13 12 0 12-5 10-8 15 3t-13 10q-10 7-16 5Z"
        />
        <path
          stroke="#ffbfd9"
          strokeWidth="3"
          strokeDasharray=".5 6"
          d="m39 34 14-3 4-6 6 2"
        />
      </g>
    </>
  ),
  glite: (
    <>
      <path d="M9 45h74l-10 5H19ZM20 40V19l50 5v16ZM20 19l19-5 31 10M20 29l50 4" />
      <g>
        <circle cx="36" cy="13" r="6" fill="#bd3b47" />
        <path d="M36 9q1-7 6-7M34 11h-.3" />
      </g>
    </>
  ),
} satisfies Partial<Record<ProjectId, ReactNode>>

export type SketchId = keyof typeof sketches
export function Sketch({ id }: { id: SketchId }) {
  return (
    <svg
      data-sketch={id}
      viewBox="0 0 92 60"
      width="92"
      height="60"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {sketches[id]}
    </svg>
  )
}
