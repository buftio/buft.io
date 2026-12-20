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
  return (
    <g transform={'translate(' + x(p) + ' ' + y(p) + ')'} fill="#361733">
      <circle r={name === 'Maw' ? 33 : 24} fill="#e0567b" opacity=".21" />
      {Array.from({ length: 32 }, (_, i) => {
        const d = (name === 'Maw' ? 26 : 18) * Math.sqrt(i / 32)
        return (
          <circle
            key={i}
            cx={Math.cos(i * 7.83) * d}
            cy={Math.sin(i * 7.83) * d}
            r={3 + (i % 8)}
            fill={i % 3 ? '#4d1c37' : '#953553'}
            stroke="#e15079"
            strokeWidth=".71"
          />
        )
      })}
      {examined && (
        <g transform="translate(-20 -32)">
          <Eye size={40} color="#fff4ba" strokeWidth="1.3" />
        </g>
      )}
      <text
        y={examined ? 17 : 4}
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
export function War({ run }: Props) {
  const s = run.view.save
  const history = String(s.work.posts ?? '')
  const { active, oil, complete, cost, sweep } = useMemo(
    () => campaign(history),
    [history],
  )
  const watching = has(s, 'watching')
  const [note, say] = useState('')
  const change = (posts: string) => {
    say('')
    run.apply({ work: { posts } })
  }
  const build = (i: number) => {
    const move = campaign(history).place(i)
    if (move === 'dark')
      return say(
        'The crown can’t reach that far. Follow a dotted line from the light.',
      )
    if (move === 'poor')
      return say('Too little oil. Undo a turn and leave the side paths dark.')
    if (move !== 'post' && move !== 'mine') return
    run.music.bell(2 + i, 1.32)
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
          <path
            d="M26 41q66 13 96-11T245 49T378 42Q481-49 472 121L431 211Q420 290 379 291T192 286T81 228Q-19 178 26 41Z"
            fill="#5d7970"
            opacity=".36"
            stroke="#ffdd916c"
            strokeWidth="3"
          />
          <path
            d="M180 0Q190 65 277 67Q357 99 320 119Q182 280 201 355"
            stroke="#9188a5"
            strokeWidth="9"
            fill="none"
            opacity=".28"
          />
          {Array.from({ length: 47 }, (_, i) => (
            <path
              key={i}
              d="M-10 0l6-7 3 4 6-9L16 0"
              fill="none"
              transform={
                'translate(' +
                (41 + ((i * 1037) % 399)) +
                ' ' +
                (29 + ((i * 911) % 265)) +
                ')'
              }
              stroke="#dec68f"
              opacity=".18"
            />
          ))}
          {routes.map(([a, b], i) => (
            <line
              key={i}
              x1={x(a)}
              y1={y(a)}
              x2={x(b)}
              y2={y(b)}
              stroke={lit(a) && lit(b) ? '#ffdd7e' : '#f8e4c2aa'}
              strokeWidth="2.6"
              strokeDasharray={lit(a) && lit(b) ? undefined : '4 5'}
            />
          ))}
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
            onClick={() => build(i)}
          >
            {i ? <Flame size={18} /> : <Pickaxe size={18} />}
            <span>{p.label}</span>
          </button>
        ))}
      </div>
      <p className="mv-oil">
        <strong>{oil - (watching ? sweep : 0)} oil</strong> · {cost} a post ·{' '}
        {sweep} a scan ·{' '}
        {Array.from(active).filter((i) => i > 0 && i <= 5).length}/5 lights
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
          onClick={() => change(history.slice(0, -1))}
        >
          <Undo2 size={16} />
          Undo a turn
        </button>
      )}
    </>
  )
}
