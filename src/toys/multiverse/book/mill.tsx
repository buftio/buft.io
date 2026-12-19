import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Combine } from 'lucide-react'
import { COLS, ROWS, colorsFor } from '@/carpet/design'
import { has, number } from '../story/types'
import {
  charges,
  duplicate,
  holds,
  net,
  price,
  seam,
  shuttle,
  woven,
} from '../story/mill'
import type { Props } from '../game'

const pigments = colorsFor(net)
const fmt = (v: number) => v.toFixed(2)
function Invoice({ run }: Props) {
  const [pair, select] = useState<number[]>([])
  const [notice, say] = useState('')
  const [merged, sign] = useState(false)
  const total =
    charges.reduce((sum, row) => sum + row.sum, 0) -
    (merged ? charges[pair[1]].sum : 0)
  return (
    <>
      <div className="mv-label">Two hands · One order</div>
      <h3>Price the net</h3>
      <p>
        Mill fund <b>{fmt(price.total)}</b> credits. Select any two entries to
        see the stamps on the back.
      </p>
      <div className="mv-accounts">
        {charges.map((row, i) => (
          <button
            key={row.hand}
            aria-label={row.name + ' · ' + row.hand}
            data-picked={pair.includes(i)}
            data-merged={merged && pair.includes(i)}
            disabled={merged}
            onClick={() => {
              say('')
              select(
                pair.includes(i)
                  ? pair.filter((j) => j !== i)
                  : [...pair.slice(-1), i],
              )
            }}
          >
            <span>
              {row.name}
              {pair.includes(i) && <small>{row.job}</small>}
            </span>
            <i>{row.hand}</i>
            <b>{fmt(row.sum)}</b>
          </button>
        ))}
        <div>
          <span>Net</span>
          <b>{fmt(total)}</b>
        </div>
        <div data-lost={!merged}>
          <span>Villagers lost</span>
          <strong>{Math.round(total - price.total)}</strong>
        </div>
      </div>
      <p aria-live="polite">
        {notice || 'Each missing credit costs a seat on the boat.'}
      </p>
      {merged ? (
        <button
          className="mv-ink"
          onClick={() =>
            run.act({
              label: '',
              flag: 'paid',
              use: 'Double receipt',
              take: 'Paid invoice',
              line: 'Two signatures. One passage.',
            })
          }
        >
          <Check size={17} />
          Sign together
        </button>
      ) : (
        <button
          className="mv-ink"
          disabled={pair.length !== 2}
          onClick={() => {
            if (duplicate(pair)) {
              sign(true)
              say(
                'Job 09. Two copies of the same receipt. There is room for everyone.',
              )
              run.music.bell(5, 2.16)
            } else {
              const [a, b] = pair.map((i) => charges[i])
              say(
                a.sum === b.sum
                  ? 'The price agrees, but the two stamps tell different stories.'
                  : 'Different work, different pay. Both of these debts are real.',
              )
            }
          }}
        >
          <Combine size={17} />
          Merge charges
        </button>
      )}
    </>
  )
}

function Weft({
  top = 0,
  bottom = 0,
  hole = -1,
  hook = -1,
}: {
  top?: number
  bottom?: number
  hole?: number
  hook?: number
}) {
  const design = woven(top, bottom)
  return (
    <svg
      className="mv-weft"
      viewBox={'-6 -7 ' + (COLS * 14 + 12) + ' ' + (ROWS * 14 + 14)}
      role="img"
      aria-label={
        hole < 0
          ? 'A double diamond in gold, blue and cream'
          : 'A loose strand of gold reaches the gap from the ' +
            (shuttle[hole].left ? 'left' : 'right')
      }
    >
      <rect
        x="-6"
        y="-7"
        width={COLS * 14 + 12}
        height={ROWS * 14 + 14}
        fill="#6e2939"
        rx="5"
      />
      {design.pixels.map((v, i) => {
        const x = (i % COLS) * 14,
          y = Math.floor(i / COLS) * 14
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width="13.5"
              height="13.5"
              rx="2"
              fill={pigments[v]}
            />
            <path
              d={'M' + (x + 2) + ' ' + (y + 10) + 'l8-8m-4 10 6-6'}
              fill="none"
              stroke="#ffedc83b"
              strokeWidth="1.7"
            />
          </g>
        )
      })}
      {[56, 126].map((y) => (
        <path
          key={y}
          d={'M-5 ' + y + 'h136'}
          stroke="#ffedc9"
          strokeWidth="1.5"
          strokeDasharray="2 2"
        />
      ))}
      {hole > 0 &&
        shuttle
          .slice(0, hole)
          .map(({ row, left }) => (
            <path
              key={row}
              transform={
                'translate(63 ' +
                (row * 14 + 7) +
                ') scale(' +
                (left ? 1 : -1) +
                ' 1)'
              }
              d="M2 -10V3A5 5 0 1 1 -8 3V-2"
              fill="none"
              stroke="#fae59c"
              strokeLinecap="round"
              strokeWidth="3"
            />
          ))}
      {hole >= 0 && (
        <g transform={'translate(63 ' + (shuttle[hole].row * 14 + 7) + ')'}>
          <circle r="12" fill="#492332" stroke="#ffd184" strokeWidth="2" />
          <path
            d={shuttle[hole].left ? 'M-32 0Q-18 -9 -7 2' : 'M32 0Q18 -9 7 2'}
            stroke="#ffe07a"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          {hook >= 0 && (
            <path
              d={hook === 1 ? 'M0 -15V13' : 'M1 -15V4A5 5 0 1 1 -9 4V-3'}
              transform={hook === 2 ? 'scale(-1 1)' : undefined}
              stroke="#ff87c4"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </g>
      )}
    </svg>
  )
}

function Pattern({ run }: Props) {
  const s = run.view.save
  const top = number(s, 'top', 2),
    bottom = number(s, 'bottom', 6)
  const [note, say] = useState('')
  const move = (part: string, v: number, step: number) => {
    run.music.rustle(771, 0.26, 0.33)
    run.apply({ work: { [part]: (v + step + COLS) % COLS } })
    say('')
  }
  return (
    <>
      <div className="mv-label">The loom · Repeat</div>
      <h3>Two unbroken diamonds</h3>
      <div className="mv-rollers">
        <Weft top={top} bottom={bottom} />
        {['top', 'bottom'].map((key, i) =>
          [-1, 1].map((d) => (
            <button
              className="mv-roll"
              key={key + d}
              data-part={key}
              data-step={d}
              aria-label={'Slide ' + key + (d > 0 ? ' right' : ' left')}
              onClick={() => move(key, i ? bottom : top, d)}
            >
              {d > 0 ? <ArrowRight size={19} /> : <ArrowLeft size={19} />}
            </button>
          )),
        )}
      </div>
      <p aria-live="polite">
        {note ||
          'Slide the two loose strips along the dotted seams. The middle strip is pinned.'}
      </p>
      <button
        className="mv-ink"
        onClick={() => {
          const edge = seam(woven(top, bottom))
          if (edge)
            say(
              'A gold thread breaks at the ' +
                edge +
                ' seam. Follow the diagonal to the next row.',
            )
          else {
            run.apply({ flag: 'aligned' })
            run.music.bell(5)
          }
        }}
      >
        Test the repeat
      </button>
    </>
  )
}

const knots = ['Hook left', 'Straight', 'Hook right']
function Copies({ run }: Props) {
  const [choice, pick] = useState(-1)
  const [notice, say] = useState('')
  const pass = number(run.view.save, 'pass')
  const tug = () => {
    if (!holds(pass, choice)) {
      say(
        choice === 1
          ? 'One tug and it slides out. Bend the end towards the gold thread.'
          : 'The thread slips off the back of the hook. Turn it round.',
      )
      run.music.tone(94, 0.17, 0.69)
      return
    }
    if (pass === 2) {
      run.act({
        label: '',
        flag: 'woven',
        take: 'Woven net',
        use: 'Magenta thread',
        beat: 'loom',
      })
      return
    }
    run.apply({ work: { pass: pass + 1 } })
    run.music.bell(4 + pass, 1.42)
    say('')
    pick(-1)
  }
  return (
    <>
      <div className="mv-label">Shuttle · Pass {pass + 1} of 3</div>
      <h3>One slipped loop</h3>
      <div className="mv-splice">
        <Weft hole={pass} hook={choice} />
        <div>
          {knots.map((name, i) => (
            <button
              key={name}
              onClick={() => {
                pick(i)
                say('')
              }}
              data-picked={choice === i}
            >
              <svg
                viewBox="0 0 58 42"
                width="54"
                height="37"
                aria-hidden="true"
              >
                <path
                  d={i === 1 ? 'M29 3V39' : 'M29 3V27A11 11 0 1 1 9 19'}
                  transform={
                    i === 2 ? 'translate(58 0) scale(-1 1)' : undefined
                  }
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              {name}
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite">
        {notice ||
          'Gold is the loose thread. Try a stitch in pink, then give it a tug.'}
      </p>
      <button className="mv-ink" disabled={choice < 0} onClick={tug}>
        Tug the thread
      </button>
    </>
  )
}
export function MillBook({ run }: Props) {
  const s = run.view.save
  if (!has(s, 'paid')) return <Invoice run={run} />
  if (!has(s, 'aligned')) return <Pattern run={run} />
  return <Copies run={run} />
}
