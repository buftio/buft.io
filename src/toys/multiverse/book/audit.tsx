import { useState } from 'react'
import { Moon, Sun, TrainFront, Ship, Zap, Check } from 'lucide-react'
import { logs, clock } from '../story/port'
import { has } from '../story/types'
import type { Props } from '../game'

import './port/audit.css'

const symbols = [TrainFront, Ship, Zap]

function Timeline({ run }: Props) {
  const [shifts, set] = useState([0, 0, 0])
  const [note, say] = useState('')
  const [ok, confirm] = useState(false)
  const fixed = shifts.map((v, i) => v + logs[i].offset === 0)
  const test = () => {
    const count = fixed.filter(Boolean).length
    if (count === 3) {
      confirm(true)
      run.music.bell(5)
      say('One whistle. Three faults. Walk the line from earliest to latest.')
    } else {
      run.music.tone(146, 0.11, 0.41)
      run.music.tone(110, 0.09, 0.37, 0.11)
      say(
        count +
          ' of 3 aligned. Slide the whistle marks to noon. The fault moves with each mark.',
      )
    }
  }
  return (
    <>
      <div className="mv-label">Job 09 · Audit</div>
      <h3>One noon whistle</h3>
      <p>
        Each log starts with the same blast. Line up all three whistles at 12:00
        to find the true fault times.
      </p>
      <div className="mv-logs mv-slips">
        {logs.map((l, i) => {
          const fault = l.stamp + shifts[i],
            noon = l.offset + shifts[i]
          const Icon = symbols[i]
          return (
            <div
              key={l.id}
              data-aligned={fixed[i]}
              data-missed={!!note && !fixed[i]}
            >
              <div className="mv-line">
                <b>
                  <Icon size={16} aria-hidden />
                  {l.system}
                </b>
                <span>
                  {fixed[i] && <Check size={14} aria-hidden />} Whistle{' '}
                  {clock(noon)}
                </span>
                <strong>Fault {clock(fault)}</strong>
              </div>
              <svg
                viewBox="0 0 360 23"
                height="25"
                width="100%"
                aria-hidden
                preserveAspectRatio="none"
              >
                <path stroke="#975725" d="M0 12H360" opacity=".47" />
                <path
                  stroke="#875637"
                  strokeWidth="5"
                  d="M0 12H360"
                  strokeDasharray="1 7"
                />
                <path
                  stroke="#875637"
                  strokeWidth="10"
                  d="M0 12H360"
                  strokeDasharray="1 39"
                />
                <path stroke="#893b29" strokeDasharray="2 1" d="M160 0V23" />
                <path
                  stroke="#99602e"
                  strokeWidth="2"
                  d={'M' + (160 + noon * 8) + ' 12h' + (fault - noon) * 8}
                />
                <circle
                  className={fixed[i] ? 'mv-aligned' : undefined}
                  cx={160 + noon * 8}
                  cy="12"
                  r="7"
                  fill={fixed[i] ? '#26665e' : '#b67830'}
                />
                <path
                  stroke="#903529"
                  strokeWidth="4"
                  d={'M' + (160 + fault * 8) + ' 5v14'}
                />
              </svg>
              <input
                aria-label={l.system + ' correction'}
                aria-valuetext={
                  shifts[i] +
                  ' minutes, whistle ' +
                  clock(noon) +
                  ', fault ' +
                  clock(fault)
                }
                type="range"
                min="-10"
                max="10"
                value={shifts[i]}
                disabled={ok}
                onChange={(e) => {
                  const value = e.target.valueAsNumber
                  if (value + l.offset === 0) run.music.bell(4 + i, 0.61)
                  else run.music.tone(210 + value * 6, 0.049, 0.073)
                  set(shifts.map((v, k) => (k === i ? value : v)))
                  say('')
                }}
              />
            </div>
          )
        })}
      </div>
      <p className="mv-verdict" aria-live="polite">
        {note ||
          'The circle marks the whistle. The red stroke marks the fault.'}
      </p>
      {ok ? (
        <button
          className="mv-ink"
          onClick={() =>
            run.act({
              label: '',
              flag: 'sync',
              line: 'Dock time is now written on every slip.',
            })
          }
        >
          Copy the dock times
        </button>
      ) : (
        <button className="mv-ink" onClick={test}>
          Test the timeline
        </button>
      )}
    </>
  )
}

function Stripes({ run }: Props) {
  const [lit, show] = useState(true)
  const [seen, observe] = useState(false)
  const [guess, pick] = useState('')
  const [bad, miss] = useState(false)
  const sample = (on: boolean) => {
    show(on)
    if (on) run.music.bell(5, 1.04)
    else {
      run.music.rustle(336, 0.33)
      observe(true)
    }
    run.apply({ flame: on })
  }
  const test = () => {
    if (guess === 'Brighter')
      run.act({ label: '', flag: 'stripe', flame: false, beat: 'stripe' })
    else {
      run.music.tone(147, 0.09, 0.41)
      miss(true)
    }
  }
  return (
    <>
      <span className="mv-label">Light on plaster</span>
      <h3>Watch the moth</h3>
      <p>
        Pip can shut the beam on our side. What happens to the light where the
        moth sits?
      </p>
      <div className="mv-stripes mv-silk" data-beam={lit}>
        <div>
          <svg
            viewBox="0 0 120 84"
            stroke="#371e3b"
            strokeWidth="2"
            aria-hidden
          >
            {[-1, 1].map((side) => (
              <g key={side} transform={`translate(60 42) scale(${side} 1)`}>
                <path
                  d="M1 1Q13 1 29 6C42 23 21 42 17 38Q3 29 1 1Z"
                  fill="#257784"
                />
                <path d="M0 0C9-35 70-51 55-27Q43 9 0 4Z" fill="#a6dacc" />
                <path
                  d="M1 1Q12-17 53-31M2 1Q26-3 52-21M3 3L17 33M3 3L27 28"
                  fill="none"
                  opacity=".56"
                  strokeWidth="1"
                />
                <circle cx="30" cy="-15" r="8" fill="#f9be65" />
                <circle cx="30" cy="-15" r="4" fill="#331833" />
                <circle cx="32" cy="-17" r="1.8" fill="#fff6c5" stroke="none" />
                <circle cx="18" cy="14" r="5" fill="#fcaa51" />
                <path d="M0-5Q4-19 14-22" fill="none" />
              </g>
            ))}
            <ellipse cx="60" cy="45" rx="5" ry="13" fill="#a75b38" />
            <circle cx="60" cy="34" r="6" fill="#fff0b4" />
          </svg>
        </div>
      </div>
      <div className="mv-picks">
        <button data-picked={lit} onClick={() => sample(true)}>
          <Sun size={16} /> Both beams
        </button>
        <button data-picked={!lit} onClick={() => sample(false)}>
          <Moon size={16} /> Pip · Snuff ours
        </button>
      </div>
      {seen && (
        <>
          <div className="mv-label">With our beam out, the band is…</div>
          <div className="mv-picks">
            {['Darker', 'Unchanged', 'Brighter'].map((v) => (
              <button
                data-picked={guess === v}
                key={v}
                onClick={() => {
                  pick(v)
                  miss(false)
                }}
              >
                {v}
              </button>
            ))}
          </div>
          {bad && (
            <p>
              Try it again. Can you see the wings more clearly with one beam or
              two?
            </p>
          )}
          <button className="mv-ink" disabled={!guess} onClick={test}>
            Record what changed
          </button>
        </>
      )}
    </>
  )
}
export function Audit({ run }: Props) {
  return has(run.view.save, 'sync') ? (
    <Stripes run={run} />
  ) : (
    <Timeline run={run} />
  )
}
