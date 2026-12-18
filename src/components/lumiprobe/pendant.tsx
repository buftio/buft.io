import { useEffect, useRef, useState } from 'react'

import './silkmoth.css'

export function Moth({ className = 'lumi-moth' }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <span className="lumi-wing" />
    </span>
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
