import { memo, useId } from 'react'
import { Eyepiece } from '../epam/eyepiece'
import { Observer } from '../epam/observer'
import { Passage } from '../paths/passage'
import { useMemory } from '../paths/memory'

function RestingPig() {
  const pink = useId()
  return (
    <svg className="lumi-nap" viewBox="0 0 84 48" aria-hidden="true">
      <defs>
        <radialGradient id={pink} cx=".27" cy=".19" r=".88">
          <stop stopColor="#ffdfbd" />
          <stop offset=".53" stopColor="#f19ca2" />
          <stop offset="1" stopColor="#b4567b" />
        </radialGradient>
      </defs>
      <ellipse cx="42" cy="41" rx="38" ry="6" fill="#231027" opacity=".67" />
      <path
        d="M65 23q16-8 14 0t-6 0q0-4 8-7"
        stroke="#dd8598"
        fill="none"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <g fill={`url(#${pink})`} stroke="#823454" strokeWidth="1">
        <ellipse className="lumi-breath" cx="46" cy="25" rx="27" ry="17" />
        <ellipse cx="55" cy="39" rx="8" ry="4" />
        <ellipse cx="36" cy="40" rx="8" ry="4" />
        <circle cx="24" cy="25" r="17" />
        <path d="M12 14Q4 2 8 2t12 8M28 11Q38-3 39 4t-4 13" />
        <ellipse cx="13" cy="32" rx="10" ry="7" />
      </g>
      <path
        d="M9 31v2m7-2v2m5-9q4 5 9 0M9 23q1 3 3 2"
        stroke="#4a213c"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M40 24c-10-8-1-13 0-7 3-6 11-1 0 7"
        fill="#ffe788"
        stroke="#a34f43"
      />
    </svg>
  )
}

function Juggler({ progress }: { progress: number }) {
  const red = useId()
  const hand = 1 - 2 * progress
  const toss = 1 - hand * hand
  return (
    <div className="lumi-juggler">
      <div
        className="lumi-watcher"
        style={{ transform: `rotate(${hand * 7}deg)` }}
      >
        <Observer />
      </div>
      <svg viewBox="-50 -50 100 100" fill="none">
        <defs>
          <radialGradient id={red} cx=".32" cy=".23" r=".82">
            <stop stopColor="#ffdbb1" />
            <stop offset=".36" stopColor="#ff6a39" />
            <stop offset=".8" stopColor="#d1231b" />
            <stop offset="1" stopColor="#781c46" />
          </radialGradient>
        </defs>
        {[-1, 1].map((s) => (
          <g
            key={s}
            transform={`scale(${s} 1) rotate(${-24 * hand * s} 20 12)`}
          >
            <path
              d="M21 14Q31 16 34 9"
              stroke="#492977"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <ellipse
              cx="34"
              cy="9"
              rx="5.5"
              ry="4.4"
              fill="#9872d4"
              stroke="#462568"
            />
            <path
              d="M30 7q2-2 5-1"
              stroke="#ffe0d3"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        ))}
        <g transform={`translate(${31 * hand} ${-9 - 33 * toss})`}>
          <circle r="8.2" fill={`url(#${red})`} stroke="#8e2539" />
          <circle cx="-2.3" cy="-3.8" r="1.4" fill="white" />
        </g>
      </svg>
    </div>
  )
}

export const Loupe = memo(function Loupe({
  progress,
  reduced,
}: {
  progress: number
  reduced: boolean
}) {
  const saved = useMemory('night-watch')
  const brass = useId()
  return (
    <Passage
      className="lumi-loupe"
      to="epam"
      label="Follow the tiny bead juggler into EPAM’s microscope"
    >
      <div aria-hidden="true" className="lumi-optics">
        <svg className="lumi-cradle" viewBox="-50 -50 100 100">
          <defs>
            <linearGradient id={brass}>
              <stop stopColor="#70383f" />
              <stop offset=".16" stopColor="#ffc473" />
              <stop offset=".29" stopColor="#a45838" />
              <stop offset=".66" stopColor="#612438" />
              <stop offset=".91" stopColor="#ba6a45" />
              <stop offset="1" stopColor="#522039" />
            </linearGradient>
          </defs>
          <ellipse cy="64" rx="63" ry="8" fill="#251420" opacity=".76" />
          <path
            fill={`url(#${brass})`}
            stroke="#311c2c"
            strokeWidth="2"
            d="M-42-8Q-54-8-55-1V6Q-55 34-23 45V54L-41 57Q-46 59-44 65Q0 72 44 65Q46 59 41 57L23 54V45Q55 34 55 6V-1Q54-8 42-8Z"
          />
          <path
            d="M-41 60Q0 65 41 60"
            fill="none"
            stroke="#ffd68b"
            strokeWidth="1.6"
          />
        </svg>
        <div className="lumi-aperture">
          <Juggler progress={progress} />
        </div>
        <Eyepiece active={!reduced} />
        {saved && <RestingPig />}
      </div>
    </Passage>
  )
})
