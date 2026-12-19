import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { logs, clock } from '../story/port'
import { has } from '../story/types'
import type { Props } from '../game'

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
    } else
      say(
        count +
          ' of 3 aligned. Slide the whistle marks to noon. The fault moves with each mark.',
      )
  }
  return (
    <>
      <div className="mv-label">Job 09 · Audit</div>
      <h3>One noon whistle</h3>
      <p>
        Each log starts with the same blast. Line up all three whistles at 12:00
        to find the true fault times.
      </p>
      <div className="mv-logs">
        {logs.map((l, i) => {
          const fault = l.stamp + shifts[i],
            noon = l.offset + shifts[i]
          return (
            <div key={l.id}>
              <div className="mv-line">
                <b>{l.system}</b>
                <span>Whistle {clock(noon)}</span>
                <strong>Fault {clock(fault)}</strong>
              </div>
              <svg
                viewBox="0 0 360 23"
                height="25"
                width="100%"
                aria-hidden
                preserveAspectRatio="none"
              >
                <path stroke="#875637" d="M0 13H360" strokeDasharray="2 3" />
                <path stroke="#893b29" strokeDasharray="2 1" d="M160 0V23" />
                <path
                  stroke="#99602e"
                  strokeWidth="2"
                  d={'M' + (160 + noon * 8) + ' 12h' + (fault - noon) * 8}
                />
                <circle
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
                type="range"
                min="-10"
                max="10"
                value={shifts[i]}
                disabled={ok}
                onChange={(e) => {
                  set(
                    shifts.map((v, k) =>
                      k === i ? e.target.valueAsNumber : v,
                    ),
                  )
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
    else miss(true)
  }
  return (
    <>
      <span className="mv-label">Light on plaster</span>
      <h3>Watch the moth</h3>
      <p>
        Pip can shut the beam on our side. What happens to the light where the
        moth sits?
      </p>
      <div className="mv-stripes" data-beam={lit}>
        <div>
          <svg
            viewBox="0 0 90 60"
            width="78"
            fill="#351c2b"
            stroke="#351c2b"
            strokeWidth="2"
          >
            <path d="M45 32C10-4 -5 2 15 26Q-2 60 45 38Q92 60 75 26C95 2 80-4 45 32Z" />
            <path d="M35 16L45 29 56 16" fill="none" />
            <ellipse cx="45" cy="33" rx="4" ry="11" />
            <path d="M10 10L35 29M80 10L55 29" stroke="#e3a961" />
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
