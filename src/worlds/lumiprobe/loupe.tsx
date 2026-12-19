import { memo, useId } from 'react'
import { Miniature } from '../../cameos/microscope/miniature'
import { Eyepiece } from '../../cameos/microscope/eyepiece'
import { Observer } from '../../cameos/microscope/observer'
import { Passage } from '../../components/paths/passage'
import { useMemory } from '../../components/paths/memory'

function RestingPig() {
  return (
    <svg className="lumi-nap" viewBox="0 0 84 48" aria-hidden="true">
      <ellipse cx="42" cy="41" rx="38" ry="6" fill="#231027" opacity=".67" />
      <g className="lumi-breath">
        <Miniature name="pig" x={6} y={-22} size={76} />
      </g>
    </svg>
  )
}

function Juggler({ progress }: { progress: number }) {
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
          <Miniature name="bead" x={-10} y={-10} size={20} />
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
      carry="lens"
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
