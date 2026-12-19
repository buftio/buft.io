import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ChevronRight } from 'lucide-react'
import type { Props } from './game'
import { Drawing } from './atlas-drawing'
import { has, type Point } from './story/types'

function toMap([x, z]: Point, [w, h]: Point) {
  return [252 + (221 * x) / w, 174 + (142 * z) / h]
}
export function Atlas({ run }: Props) {
  const { bounds, spots, task } = run.area
  const pawn = useRef<SVGGElement>(null)
  const path = useRef<SVGPolylineElement>(null)
  const { save, panel } = run.view
  const [hover, focus] = useState('')
  useEffect(() => {
    let next = 0
    const follow = () => {
      const now = toMap(run.hero.at, bounds)
      pawn.current?.setAttribute(
        'transform',
        'translate(' + now.join(' ') + ')',
      )
      path.current?.setAttribute(
        'points',
        [now, ...run.hero.route.map((p) => toMap(p, bounds))]
          .map((p) => p.join(','))
          .join(' '),
      )
      if (!panel) next = requestAnimationFrame(follow)
    }
    follow()
    return () => cancelAnimationFrame(next)
  }, [run, bounds, panel])
  const list = spots.filter((o) => !o.hidden)
  const walk = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    if (!event.detail) return run.seek(task.targets[0])
    const element = event.target as Element
    const mark = element.closest('[data-site]')?.getAttribute('data-site')
    if (mark) return run.seek(mark)
    const m = event.currentTarget.querySelector('svg')?.getScreenCTM()
    if (!m) return
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      m.inverse(),
    )
    if (panel) run.close()
    run.hero.go([((x - 252) * bounds[0]) / 221, ((y - 174) * bounds[1]) / 142])
  }
  const state = (id: string) =>
    task.targets.includes(id)
      ? 'next'
      : hover === id
        ? 'focus'
        : id.startsWith('print-')
          ? 'ink'
          : has(save, 'seen-' + id)
            ? 'read'
            : 'other'
  return (
    <div className={panel ? 'mv-chart' : 'mv-atlas'}>
      <button
        className="mv-terrain"
        onClick={walk}
        aria-label={'Map of ' + run.area.place + ' · walk to the first lead'}
      >
        <svg viewBox="0 0 504 348">
          <Drawing chapter={save.chapter} />
          <polyline
            ref={path}
            stroke="#ffcf7b"
            strokeWidth="2.6"
            strokeDasharray="2 6"
            strokeLinecap="round"
            fill="none"
          />
          {list.map(({ at, id, label }, i) => (
            <g
              key={id}
              transform={'translate(' + toMap(at, bounds).join(' ') + ')'}
              data-site={id}
              data-pin={state(id)}
              onPointerEnter={() => focus(id)}
              onPointerLeave={() => focus('')}
            >
              <title>{label}</title>
              <circle r="21" fill="transparent" />
              <circle r="15" className="mv-pin" />
              {state(id) === 'next' && (
                <path
                  d="M0 -23L23 0L0 23L-23 0Z"
                  fill="none"
                  stroke="#ffeab4"
                  strokeWidth="1.4"
                />
              )}
              <text
                y="5.25"
                fontSize="16"
                fontWeight="600"
                textAnchor="middle"
                fill="currentColor"
              >
                {i + 1}
              </text>
            </g>
          ))}
          <g ref={pawn} pointerEvents="none">
            <path
              d="M0 9L-8 0L0 -17L8 0Z"
              fill="#a2fffa"
              stroke="#1e2434"
              strokeWidth="1.9"
            />
            <path d="M0 -12V5L-4 0Z" fill="#3fa89d" />
          </g>
        </svg>
      </button>
      <div className="mv-roster">
        {list.map((o, i) => (
          <button
            key={o.id}
            id={'mv-' + o.id}
            data-target={o.id}
            className="mv-action"
            aria-label={o.label}
            data-active={task.targets.includes(o.id)}
            data-pin={state(o.id)}
            onClick={() => run.seek(o.id)}
            onPointerEnter={() => focus(o.id)}
            onPointerLeave={() => focus('')}
            onFocus={() => focus(o.id)}
            onBlur={() => focus('')}
          >
            <b>{i + 1}</b>
            {o.label}
            <ChevronRight size={15} />
          </button>
        ))}
      </div>
    </div>
  )
}
