import { useLayoutEffect, useRef } from 'react'
import type { Props } from './game'
import Image from 'next/image'
import { rememberTitle } from './save'

// Four arcs through the upper and lower lid of the trailer's eye at 0.6s.
function lid(open: number) {
  const y = (low: number, high: number) => Math.round(low + (high - low) * open)
  return `M0 ${y(403, 453)}
    Q200 ${y(497, 314)} 400 ${y(573, 225)}
    Q600 ${y(657, 95)} 800 ${y(650, 130)}
    Q1000 ${y(637, 123)} 1200 ${y(612, 229)}
    Q1400 ${y(578, 330)} 1600 ${y(455, 498)} V-10 H0Z`
}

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

const first = 0.21
const peek = 0.45
const drift = 1.6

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
    const elapsed = path.ownerSVGElement?.getCurrentTime() ?? 0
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
      <div className="mv-closeup">
        <Image
          unoptimized
          loading="eager"
          src="/stills/multiverse/wake.avif"
          width="1440"
          height="810"
          fetchPriority="high"
          alt=""
        />
        <svg className="mv-lid" viewBox="0 0 1600 900">
          <defs>
            <radialGradient id="mv-skin" cx=".48" cy=".88" r=".55">
              <stop stopColor="#492923" />
              <stop offset=".43" stopColor="#22171c" />
              <stop offset=".86" stopColor="#07060a" />
              <stop offset="1" stopColor="#020103" />
            </radialGradient>
            <linearGradient id="mv-kohl">
              <stop stopColor="#010104" />
              <stop offset=".38" stopColor="#ad6c36" />
              <stop offset=".67" stopColor="#805642" />
              <stop offset="1" stopColor="#010104" />
            </linearGradient>
          </defs>
          <defs>
            <path ref={blade} id="mv-brow" d={lid(first)}>
              {!load && (
                <animate
                  attributeName="d"
                  from={lid(first)}
                  to={lid(peek)}
                  dur={drift + 's'}
                  fill="freeze"
                />
              )}
            </path>
          </defs>
          <use
            href="#mv-brow"
            fill="url(#mv-skin)"
            stroke="#0e0c0e"
            strokeWidth="13"
          />
          <use
            href="#mv-brow"
            y="-7"
            fill="none"
            stroke="url(#mv-kohl)"
            strokeWidth="5"
          />
          <use
            href="#mv-brow"
            y="-14"
            fill="none"
            stroke="#080607"
            strokeOpacity=".61"
            strokeWidth="22"
            strokeDasharray="1 8 2 3 1 5 2 1 1 8"
          />
          <use
            href="#mv-brow"
            y="-68"
            fill="none"
            stroke="#080607"
            strokeOpacity=".43"
            strokeWidth="5"
          />
        </svg>
      </div>
      <Fires />
    </div>
  )
}
