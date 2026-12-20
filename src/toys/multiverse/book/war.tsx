import { useState, useMemo } from 'react'
import { Crown, Eye, Flame, Pickaxe, Undo2 } from 'lucide-react'
import { campaign, castle, maw, routes, size, stops, tick } from '../campaign'
import { has } from '../story/types'
import type { Props } from '../game'

function at(p: { x: number; y: number }) {
  return {
    left: (p.x / size.width) * 100 + '%',
    top: (p.y / size.height) * 100 + '%',
  }
}
const x = (p: { x: number }) => p.x * 0.035
const y = (p: { y: number }) => p.y * 0.031

function Ink({
  p,
  name,
  examined = false,
}: {
  p: { x: number; y: number }
  name: string
  examined?: boolean
}) {
  const large = name === 'Maw'
  return (
    <g transform={`translate(${x(p)} ${y(p)})`}>
      <g transform={large ? 'scale(1)' : 'scale(.72)'}>
        <g className="mv-thorns" data-held={examined}>
          <circle r="42" fill="#621934" opacity=".44" />
          {Array.from({ length: 13 }, (_, i) => (
            <g key={i} transform={`rotate(${(i * 360) / 13})`}>
              <path
                d="M-3-17Q-16-30 0-51Q0-37 9-33Q15-24 3-12Z"
                fill={i % 2 ? '#761232' : '#411333'}
                stroke="#ed4469"
                strokeWidth="1.6"
              />
              <circle cy="-36" r="2.3" fill="#ff896a" />
            </g>
          ))}
          <circle r="24" stroke="#f2636a" strokeWidth="2" fill="#571637" />
        </g>
      </g>
      {examined && (
        <g className="mv-scan">
          <circle r="39" fill="#ffdb6133" stroke="#ffe798" strokeWidth="2" />
          <g transform="translate(-18 -31)">
            <Eye size={36} color="#fff4ba" strokeWidth="1.3" />
          </g>
        </g>
      )}
      <text
        y={examined ? 18 : 5}
        textAnchor="middle"
        fill="#fff5dd"
        stroke="#48132b"
        strokeWidth="3"
        paintOrder="stroke"
        fontSize="16"
      >
        {name}
      </text>
    </g>
  )
}

function Coast() {
  return (
    <>
      <defs>
        <linearGradient id="mv-hills" x2="0.4" y2="1">
          <stop stopColor="#43666a" />
          <stop offset="1" stopColor="#24424d" />
        </linearGradient>
        <path
          id="mv-land"
          d="M32 102Q78 83 90 53T165 41L226 65Q250 82 328 42T451 66L450 130L406 187Q399 294 354 281T194 283Q141 291 147 239L132 199Q68 224 24 186Z"
        />
      </defs>
      <use
        href="#mv-land"
        fill="url(#mv-hills)"
        stroke="#559eae44"
        strokeWidth="16"
      />
      <use href="#mv-land" fill="none" stroke="#ffdc9566" strokeWidth="1.6" />
      <path
        d="M188 52Q175 109 241 94T280 154Q166 229 211 282"
        fill="none"
        stroke="#76bdc666"
        strokeWidth="5"
      />
      {Array.from({ length: 27 }, (_, i) => (
        <path
          key={i}
          d="M-8 0l7-10 3 5 4-9L15 0M-4-6l4 2 2-2"
          fill="#122945"
          transform={`translate(${72 + ((i * 137) % 350)} ${86 + ((i * 79) % 128)})`}
          stroke="#f6ca87"
          opacity=".22"
        />
      ))}
      <g fill="none" stroke="#ffda8c" opacity=".6">
        <ellipse cx="135" cy="165" rx="39" ry="25" strokeDasharray="2 4" />
        <ellipse cx="135" cy="165" rx="31" ry="19" />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            transform={`translate(61 ${249 + i * 7})`}
            d="M0 0q6 5 12 0t12 0t12 0t12 0"
          />
        ))}
      </g>
    </>
  )
}
export function War({ run }: Props) {
  const s = run.view.save
  const history = String(s.work.posts ?? '')
  const { active, oil, complete, cost, sweep } = useMemo(
    () => campaign(history),
    [history],
  )
  const lights = Array.from(active).filter((i) => i > 0 && i <= 5).length
  const watching = has(s, 'watching')
  const [note, say] = useState('')
  const [miss, reject] = useState(-1)
  const change = (posts: string) => {
    reject(-1)
    say('')
    run.apply({ work: { posts } })
  }
  const build = (i: number) => {
    const move = campaign(history).place(i)
    if (move === 'dark' || move === 'poor') {
      reject(i)
      run.music.tone(92, 0.25, 0.38)
    }
    if (move === 'dark')
      return say(
        'The crown can’t reach that far. Follow a dotted line from the light.',
      )
    if (move === 'poor')
      return say('Too little oil. Undo a turn and leave the side paths dark.')
    if (move !== 'post' && move !== 'mine') return
    run.music.bell(2 + i, 1.32)
    if (i > 0 && i <= 5 && lights === 4) run.music.tone(880, 0.094, 1.3, 0.16)
    change(history + i)
  }
  const scan = () => {
    const trial = campaign(history)
    if (!trial.scan(maw)) return
    if (!watching) {
      run.music.tone(535, 0.14, 2.4)
      run.apply({ flag: 'watching' })
    } else if (trial.scan(tick)) {
      run.act({
        label: '',
        flag: 'swept',
        flame: true,
        beat: 'maw',
        use: 'Crystal crown',
      })
    }
  }
  const lit = (p: { x: number; y: number }) =>
    p === castle || active.has(stops.findIndex((v) => v === p))
  return (
    <>
      <div className="mv-label">I · The crown’s light</div>
      <h3>{watching ? 'The Maw has stopped' : 'Ring the Maw'}</h3>
      <div className="mv-campaign">
        <svg viewBox="0 0 476 322.4" aria-hidden="true">
          <Coast />
          {routes.map(([a, b], i) => {
            const on = lit(a) && lit(b)
            const reverse = stops[Number(history.at(-1))] === a
            const from = reverse ? b : a
            const to = reverse ? a : b
            return (
              <line
                key={i}
                className={on ? 'mv-link' : undefined}
                x1={x(from)}
                y1={y(from)}
                x2={x(to)}
                y2={y(to)}
                stroke={on ? '#ffe499' : '#f8e4c2ae'}
                strokeWidth={on ? 3.6 : 2.6}
                strokeDasharray={on ? undefined : '4 5'}
              />
            )
          })}
          <Ink p={maw} name="Maw" examined={watching} />
          <Ink p={tick} name="Tick" />
        </svg>
        <div style={at(castle)} className="mv-crown">
          <Crown size={26} />
        </div>
        {stops.map((p, i) => (
          <button
            key={p.label}
            style={at(p)}
            disabled={complete || active.has(i)}
            data-on={active.has(i)}
            data-miss={miss === i || undefined}
            aria-pressed={active.has(i)}
            onClick={() => build(i)}
          >
            {i ? <Flame size={18} /> : <Pickaxe size={18} />}
            <span>{p.label}</span>
          </button>
        ))}
      </div>
      <p className="mv-oil">
        <strong>{oil - (watching ? sweep : 0)} oil</strong> · {cost} a post ·{' '}
        {sweep} a scan · {lights}/5 lights
      </p>
      <p aria-live="polite">
        {note ||
          (watching
            ? 'The Eye can watch one place at a time. The Tick is moving.'
            : complete
              ? 'Five lighthouses. Sweep the ring with the Great Eye.'
              : !history
                ? 'Mine the gold pool beside the crown. Each turn the mine refills the lamps.'
                : oil < cost
                  ? 'One post short. Undo the detour and follow the five lamps around the Maw.'
                  : 'Extend the light along the dotted lines. Only the five places from the little board lie on the ring.')}
      </p>
      {complete ? (
        <button className="mv-ink" onClick={scan}>
          <Eye size={16} />
          {watching ? 'Sweep the Tick' : 'Sweep the Maw'}
        </button>
      ) : (
        <button
          className="mv-ink"
          disabled={!history}
          onClick={() => {
            run.music.rustle(640, 0.15, 0.18)
            change(history.slice(0, -1))
          }}
        >
          <Undo2 size={16} />
          Undo a turn
        </button>
      )}
    </>
  )
}
