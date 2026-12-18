import { useEffect, useRef, useState } from 'react'

export function Moth({ className = 'lumi-moth' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="-30 -22 60 48">
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path
            d="M1 -7 Q3 -15 9 -17 Q5 -10 1 -7"
            fill="#603043"
            stroke="#ffe5aa"
            strokeWidth=".8"
          />
          <g className="lumi-wing" stroke="#342138" strokeWidth="1.3">
            <path
              d="M1 0 C14 -6 21 2 16 10 Q9 18 16 23 C7 22 2 14 1 0Z"
              fill="#69bdab"
            />
            <path
              d="M1 -5 Q14 -19 28 -16 Q27 -1 19 7 Q10 5 1 1Z"
              fill="#c5fbd2"
            />
            <path
              d="M3 -6 Q14 -19 28 -16 L27 -12 Q19 -15 3 -6"
              fill="#5e3458"
              stroke="none"
            />
            <path
              d="M23 -13 Q25 -5 17 5 M6 10 Q11 12 15 8"
              fill="none"
              stroke="#fff7bd"
              strokeWidth="2"
            />
            <circle cx="15" cy="-5" r="3.6" fill="#513555" stroke="#ffdc83" />
            <circle cx="14" cy="-6" r="1.3" fill="#fff8cc" stroke="none" />
          </g>
        </g>
      ))}
      <ellipse cy="2" rx="2.4" ry="10" fill="#452339" />
      <ellipse
        cy="-4"
        rx="3"
        ry="5"
        fill="#ffda8c"
        stroke="#452339"
        strokeWidth="1.6"
      />
    </svg>
  )
}

// The path is relative to the shade so it scales with the window and its light.
function flight(fromRight: boolean, compact: boolean) {
  const direction = fromRight ? -1 : 1
  return Array.from({ length: 61 }, (_, frame) => {
    const t = (frame / 60) * Math.PI
    const arc = Math.sin(t)
    const loop = 4 * t + (fromRight ? 1.7 : 0)
    const sweep = 21 * Math.sin(loop - 2) - 8 * Math.sin(8 * t)
    const dip = 85 - 32 * Math.cos(loop) + 10 * Math.sin(8 * t)
    const x = direction * (-38 * Math.cos(t) + arc * sweep)
    const y = 18 + arc * dip * (compact ? 0.5 : 1)
    const bank =
      direction * (-26 * Math.cos(t) + arc * (34 + 26 * Math.cos(loop - 2)))
    return {
      transform: `translate(${x}%, ${y}%) rotate(${bank}deg) scale(${1 + 0.22 * arc})`,
    }
  })
}

export function Pendant({ reduced }: { reduced: boolean }) {
  const perch = useRef<HTMLSpanElement>(null)
  const trip = useRef<Animation | null>(null)
  const [right, setRight] = useState(false)

  useEffect(() => () => trip.current?.cancel(), [reduced])

  const disturb = () => {
    setRight(!right)
    if (reduced) return
    const moth = perch.current!
    if (trip.current?.playState === 'running') {
      trip.current.reverse()
      return
    }
    const animation = moth.animate(
      flight(right, matchMedia('(max-width: 800px)').matches),
      { duration: 1840, easing: 'cubic-bezier(.34,.08,.62,1)' },
    )
    trip.current = animation
    moth.dataset.flying = ''
    animation.oncancel = animation.onfinish = () => {
      delete moth.dataset.flying
    }
  }

  return (
    <button
      className="lumi-pendant"
      type="button"
      aria-label="Disturb the moth on the lamp"
      onClick={disturb}
    >
      <i aria-hidden="true" />
      <span
        ref={perch}
        className="lumi-perch"
        data-side={right ? 'right' : 'left'}
      >
        <Moth />
      </span>
    </button>
  )
}
