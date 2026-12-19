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
  const tryBall = () => {
    test({ angle, speed })
    const hit = trajectory(angle, speed, n).hit
    run.music.tone(hit ? 784 : 176, 0.08, hit ? 1 : 0.18)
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
        Clear the {bar} m wall. Hit the gold at {range} m. A ghost costs
        nothing.
      </p>
      <svg
        className="mv-diagram"
        viewBox="-12 -4 400 175"
        role="img"
        aria-label={'Course profile. Target ' + height + ' metres high.'}
      >
        <path d="M0 150H375M0 10V150" stroke="#936542" fill="none" />
        {[1, 2, 3, 4, 5].map((y) => (
          <path
            key={y}
            d={'M0 ' + (150 - y * 26) + 'H375'}
            stroke="#906941"
            opacity=".25"
            strokeDasharray="3 4"
          />
        ))}
        <path
          d={'M' + wall * 30 + ' 150v-' + bar * 26}
          stroke="#7c4340"
          strokeWidth="14"
        />
        <circle
          cx={range * 30}
          cy={150 - height * 26}
          r="17"
          stroke="#ae6123"
          fill="#eeb44799"
          strokeWidth="4"
        />
        <circle cx={range * 30} cy={150 - height * 26} r="4" fill="#82352d" />
        <path
          d="M0 144h39"
          stroke="#2c5d58"
          strokeWidth="3"
          transform={'rotate(-' + angle + ' 0 144)'}
        />
        <circle cy="144" r="6" fill="#52322a" />
        {a && (
          <g key={last!.angle + '-' + last!.speed} opacity={current ? 1 : 0.38}>
            <polyline
              className="mv-ghost"
              points={a.points
                .map(([x, y]) => [x * 30, 150 - y * 26].join(','))
                .join(' ')}
              stroke={a.hit ? '#226656' : '#a13a2a'}
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              pathLength={1}
            />
            {a.points
              .filter((_, i) => i % 6 === 0)
              .map(([x, y]) => (
                <circle
                  key={x}
                  cx={x * 30}
                  cy={150 - y * 26}
                  r="4"
                  fill="#f6e6bc"
                  stroke="#64432f"
                />
              ))}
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
        {a?.readout ?? 'Set both levers. Test the arc in chalk.'}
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
