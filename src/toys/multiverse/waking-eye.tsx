import { useLayoutEffect, useRef } from 'react'
import type { Props } from './game'
import EyePlate from '@/cameos/eye/plate'
import { first, peek, drift, lid } from '@/cameos/eye/lid'
import { rememberTitle } from './save'

function Fires() {
  return (
    <svg className="mv-omen" viewBox="-80 -80 160 160" fill="none">
      <circle
        r="55"
        stroke="#fcb665"
        strokeOpacity=".46"
        strokeDasharray="1 4.08"
      />
      <circle r="43" stroke="#fcb665" strokeOpacity=".36" strokeWidth=".7" />
      <path d="M-19 0Q0-17 19 0Q0 14-19 0Z M0-9V9" stroke="#ffc782" />
      {Array.from({ length: 9 }, (_, i) => (
        <g
          key={i}
          transform={`rotate(${i * 40}) translate(0 -55) rotate(${-i * 40})`}
        >
          <path
            d="M-.2 6C-10 2 2-6 0-11 7-5 1-3 5-2 7 4 2 6-.2 6Z"
            fill={i ? '#ffe2a1' : '#040716'}
            stroke={i ? '#ffb04b' : '#84c6eb'}
            strokeWidth={i ? 0.7 : 1.3}
          />
        </g>
      ))}
    </svg>
  )
}

export function WakingEye({ run }: Props) {
  const { load, ready, settings, returning: brief, mode } = run.view
  const closing = mode === 'intro'
  const blade = useRef<SVGPathElement>(null)
  const lift = useRef(0)

  useLayoutEffect(() => {
    const path = blade.current
    if (!path || !load) return
    if (ready && !closing) rememberTitle()
    if (
      settings.reduced ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const cover = path.ownerSVGElement
    const elapsed = cover?.getCurrentTime() ?? 0
    const from =
      lift.current || first + (peek - first) * Math.min(1, elapsed / drift)
    const to = ready ? 1 : load === 'game' ? 0.7 : 0.93
    const duration = brief
      ? 105
      : ready
        ? 195
        : Math.min(1900, 510 + elapsed * 705)
    const start = performance.now()
    let id = 0
    const frame = (now: number) => {
      const ms = Math.max(0, now - start)
      const t = Math.min(1, ms / duration)
      const rise = from + (to - from) * (1 - (1 - t) ** 2)
      const fall = Math.min(1, ms / 255)
      lift.current = closing ? from * (1 - fall * fall) : rise
      path.setAttribute('d', lid(lift.current))
      if (cover)
        cover.style.opacity = String(Math.min(1, (1 - lift.current) * 11))
      if (closing ? fall < 1 : t < 1) id = requestAnimationFrame(frame)
    }
    frame(start)
    return () => cancelAnimationFrame(id)
  }, [load, ready, settings.reduced, brief, closing])

  return (
    <div
      className="mv-wake"
      data-live={(load === 'live' && !run.map) || undefined}
      data-closing={closing || undefined}
      aria-hidden
    >
      <EyePlate blade={blade} stir={!load} />
      <Fires />
    </div>
  )
}
