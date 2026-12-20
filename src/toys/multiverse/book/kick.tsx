import { useState } from 'react'
import { Check, Play } from 'lucide-react'
import { trajectory, trials } from '../story/pitch'
import { number } from '../story/types'
import type { Props } from '../game'

function Dial({
  name,
  value,
  set,
  min,
  max,
  step = 1,
  unit = '',
}: {
  name: string
  value: number
  set: (n: number) => void
  min: number
  max: number
  step?: number
  unit?: string
}) {
  return (
    <label className="mv-dial">
      <span>{name}</span>
      <input
        aria-label={name}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(e.target.valueAsNumber)}
      />
      <strong>
        {value}
        {unit}
      </strong>
    </label>
  )
}

export function Kick({ run }: Props) {
  const s = run.view.save,
    n = number(s, 'course')
  const [angle, tilt] = useState(number(s, 'tilt', 26))
  const [speed, power] = useState(number(s, 'power', 8))
  const [last, test] = useState<{ angle: number; speed: number } | null>(null)
  const a = last && trajectory(last.angle, last.speed, n)
  const current = last?.angle === angle && last?.speed === speed
  const { range, height, wall, bar, name } = trials[n]
  const { reduced } = run.view.settings
  const scale = a
    ? Math.min(26, 131 / Math.max(...a.points.map(([, y]) => y)))
    : 26
  const points =
    a?.points.map(([x, y]) => [x * 30, 150 - y * scale].join(',')) ?? []
  const path = points.length ? 'M' + points.join(' L') : ''
  const tryBall = () => {
    test({ angle, speed })
    const hit = trajectory(angle, speed, n).hit
    run.music.rustle(1320, 0.15, reduced ? 0.08 : 0.7)
    const delay = reduced ? 0 : 0.72
    run.music.tone(hit ? 784 : 176, 0.1, hit ? 1 : 0.22, delay)
    if (hit) run.music.tone(n ? 1174 : 988, 0.071, 0.86, delay + 0.078)
  }
  const record = () => {
    run.apply({
      work: { course: n + 1, tilt: angle, power: speed },
      flag: n ? 'editor' : undefined,
    })
    test(null)
    if (n) {
      run.close()
      run.notice('One ball. One chance. Find the white spot.')
    } else run.music.bell(6, 1.7)
  }
  return (
    <>
      <div className="mv-label">Ghost ball · {n + 1} of 2</div>
      <h3>{name}</h3>
      <p>
        Clear the {bar} m wall. {n ? 'Ring the bell' : 'Thread the hoop'} at{' '}
        {range} m. A ghost costs nothing.
      </p>
      <svg
        key={last ? last.angle + '-' + last.speed : 'ready'}
        className="mv-diagram"
        viewBox="-12 -4 400 175"
        role="img"
        aria-label={'Course profile. Target ' + height + ' metres high.'}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g stroke="#98633f" fill="none">
          <path d="M0 150H375M0 10V150" />
          {[1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={'translate(0 ' + (150 - i * scale) + ')'}>
              <path d="M0 0h375" strokeDasharray="2 5" opacity=".36" />
              <path d="M-3 0h6" />
            </g>
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={'M' + (i + 1) * 30 + ' 150v5'} />
          ))}
        </g>
        <g
          transform={'translate(' + wall * 30 + ' ' + (150 - bar * scale) + ')'}
        >
          <rect
            x="-9"
            width="18"
            height={bar * scale}
            rx="2"
            fill="#924539"
            stroke="#6f352c"
            strokeWidth="2"
          />
          <path d="M-9 8h18M-9 12h18" stroke="#f9d695" strokeWidth="2" />
          <path
            d="M0 16l2 5h5l-4 3 1 5-4-3-4 3 1-5-4-3h5Z"
            fill="#fac16f"
            transform={'translate(0 ' + (bar * scale - 34) + ')'}
          />
        </g>
        <g
          transform={
            'translate(' + range * 30 + ' ' + (150 - height * scale) + ')'
          }
          stroke="#80402b"
          fill="#e9a536"
          strokeWidth="1.7"
        >
          <path
            d={'M0 0v' + height * scale + 'm-9 0h18'}
            strokeDasharray="2 4"
            opacity=".54"
          />
          {n ? (
            <>
              <path d="M0 -19v-7m-17 0h34M-17 10C-7 1 -16 -17 0 -19C16 -17 7 1 17 10Z" />
              <path d="M-5 12Q0 23 5 12M-16 10h32q5 0 2 4h-36q-3-4 2-4Z" />
              <path
                d="M-11 -4h22M-13 4h26M-10 0l3-3 3 3-3 3ZM-3 0l3-3 3 3-3 3ZM4 0l3-3 3 3-3 3Z"
                fill="#437768"
                strokeWidth="1"
              />
            </>
          ) : (
            <>
              <circle r="18" fill="none" strokeWidth="7" />
              <circle r="18" fill="none" stroke="#edab39" strokeWidth="4" />
              <path d="M-11 -13Q-4 -19 6 -16" stroke="#fff5b0" fill="none" />
              <path d="M-6 0h12M0-6V6" opacity=".62" />
            </>
          )}
          {current && a?.hit && (
            <g stroke="#247466" strokeWidth="2.4">
              {!reduced && (
                <animate
                  attributeName="opacity"
                  values="0;0;1"
                  keyTimes="0;0.88;1"
                  dur=".8s"
                />
              )}
              <path d="M-24 -3l-6 -1M-21 -13l-6 -4M-21 10l-6 4M24 -3l6 -1M21 -13l6 -4M21 10l6 4" />
            </g>
          )}
        </g>
        <g
          transform={
            'translate(0 ' + (150 - 0.22 * scale) + ') rotate(-' + angle + ')'
          }
          fill="#226659"
        >
          <path d={'M0 0h' + speed * 3.4} stroke="#226659" strokeWidth="3" />
          <path d={'M' + speed * 3.4 + ' 0l-8 -5v10Z'} />
          <circle r="6" fill="#5a3429" />
        </g>
        {a && path && (
          <g opacity={current ? 1 : 0.35}>
            <path
              d={path}
              className="mv-ghost"
              style={{ animationTimingFunction: 'linear' }}
              stroke={a.hit ? '#226656' : '#a13a2a'}
              strokeWidth="3"
              fill="none"
              pathLength={1}
            />
            <path
              d={path}
              stroke="#f9e9bd"
              strokeDasharray="0.2 18"
              strokeWidth="1.9"
              fill="none"
            />
            <g
              transform={
                reduced ? 'translate(' + points.at(-1) + ')' : undefined
              }
            >
              {!reduced && (
                <animateMotion path={path} dur=".72s" fill="freeze" />
              )}
              <circle
                r="7.3"
                fill="#fff8df"
                stroke="#472e2c"
                strokeWidth="1.5"
              />
              <path
                d="M0 -3l3 2-1 4h-4l-1-4ZM-5 -5l4-2-2 3ZM5 -5l-1 3-1-4ZM6 4l-4 2 1-3ZM-6 4l4 2-1-3Z"
                fill="#472e2c"
              />
            </g>
          </g>
        )}
      </svg>
      <Dial name="Angle" value={angle} set={tilt} min={18} max={70} unit="°" />
      <Dial
        name="Speed"
        value={speed}
        set={power}
        min={7}
        max={16}
        step={0.5}
        unit=" m/s"
      />
      <p className="mv-verdict" aria-live="polite">
        {a && !current
          ? 'The faded arc is your last test. Try the new settings.'
          : (a?.readout ?? 'Set both levers. Test the arc in chalk.')}
      </p>
      {current && a?.hit ? (
        <button className="mv-ink" onClick={record}>
          <Check size={16} />
          {n ? 'Keep this kick' : 'Raise the wall'}
        </button>
      ) : (
        <button className="mv-ink" disabled={current} onClick={tryBall}>
          <Play size={16} />
          Run ghost
        </button>
      )}
    </>
  )
}
