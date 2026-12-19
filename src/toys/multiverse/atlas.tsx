import { useEffect, useRef } from 'react'
import { ChevronRight } from 'lucide-react'
import type { Props } from './game'
import type { Point } from './story/types'

export function Atlas({ run }: Props) {
  const { bounds, spots, task } = run.area
  const pawn = useRef<SVGGElement>(null)
  const path = useRef<SVGPolylineElement>(null)
  const { settings } = run.view
  useEffect(() => {
    const toMap = ([x, z]: Point) => [
      252 + (221 * x) / bounds[0],
      174 + (142 * z) / bounds[1],
    ]
    let next = 0
    const follow = () => {
      const now = toMap(run.hero.at)
      pawn.current?.setAttribute(
        'transform',
        'translate(' + now.join(' ') + ')',
      )
      path.current?.setAttribute(
        'points',
        [now, ...run.hero.route.map(toMap)].map((p) => p.join(',')).join(' '),
      )
      next = requestAnimationFrame(follow)
    }
    follow()
    return () => cancelAnimationFrame(next)
  }, [run, bounds])
  const list = spots.filter((o) => !o.hidden)
  return (
    <div className="mv-atlas">
      <svg viewBox="0 0 504 348" aria-label="Map of this shore">
        <path
          fill="#edd9aa2b"
          stroke="#ba9362"
          d="M20 135L51 61L138 31L222 13L306 28L421 11L479 52L493 136L468 234L433 301L334 329L235 304L143 337L71 311L16 273L32 223Z"
        />
        {[0, 1, 2].map((i) => (
          <ellipse
            key={i}
            cx="252"
            cy="174"
            rx={222 - i * 33}
            ry={143 - i * 29}
            fill="none"
            stroke="#ffdd9961"
            strokeDasharray="2 5"
          />
        ))}
        <polyline
          ref={path}
          stroke="#ffc472"
          strokeWidth="2"
          strokeDasharray="3 6"
          fill="none"
        />
        {list.map(({ at, id }, i) => (
          <g
            key={id}
            transform={
              'translate(' +
              (252 + (221 * at[0]) / bounds[0]) +
              ' ' +
              (174 + (142 * at[1]) / bounds[1]) +
              ')'
            }
          >
            <circle
              r="13"
              fill={task.targets.includes(id) ? '#ffca77' : '#251923'}
              stroke="#efbf75"
            />
            <text
              y="5"
              fontSize="14"
              textAnchor="middle"
              fill={task.targets.includes(id) ? '#271921' : '#f5e6c6'}
            >
              {i + 1}
            </text>
          </g>
        ))}
        <g ref={pawn}>
          <path
            d="M0 8L-7 0L0 -16L7 0Z"
            fill="#acfafa"
            stroke="#1d2934"
            strokeWidth="1.8"
          />
        </g>
      </svg>
      <div className="mv-roster">
        {list.map((o, i) => (
          <button
            key={o.id}
            id={'mv-' + o.id}
            className="mv-action"
            aria-label={o.label}
            data-active={task.targets.includes(o.id)}
            onClick={() => run.seek(o.id)}
          >
            <b>{i + 1}</b>
            {o.label}
            <ChevronRight size={15} />
          </button>
        ))}
        {!settings.reduced && (
          <div className="mv-fine">Select a landmark to walk there.</div>
        )}
      </div>
    </div>
  )
}
