import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Combine } from 'lucide-react'
import { COLS } from '@/carpet/design'
import { has, number } from '../story/types'
import {
  charges,
  duplicate,
  holds,
  invoiced,
  price,
  seam,
  woven,
} from '../story/mill'
import type { Props } from '../game'

import { Weft } from './mill/weft'
import './mill/threads.css'

function Passage({ paid }: { paid: boolean }) {
  return (
    <svg viewBox="0 0 148 34" className="mv-boat-seats" aria-hidden="true">
      {Array.from({ length: price.freight }, (_, i) => (
        <g key={i} transform={'translate(' + (18 + i * 16) + ' 12)'}>
          <g
            className="mv-passenger"
            style={{ animationDelay: i * 75 + 'ms' }}
            fill={paid ? '#ffda86' : 'none'}
            stroke="currentColor"
            strokeWidth="1.3"
          >
            <circle r="3.9" cy="-4" />
            <path d="M-6 7Q-6 1 0 1T6 7Z" />
          </g>
        </g>
      ))}
      <path d="M2 16Q74 25 146 16L136 27Q74 33 12 27Z" fill="currentColor" />
      <path
        d="M24 23Q74 29 124 23"
        fill="none"
        stroke={paid ? '#27514e' : '#913938'}
        strokeWidth="1.6"
        strokeDasharray="4 4"
      />
    </svg>
  )
}

const fmt = (v: number) => v.toFixed(2)
function Invoice({ run }: Props) {
  const [pair, select] = useState<number[]>([])
  const [notice, say] = useState('')
  const [merged, sign] = useState(false)
  const total = invoiced - (merged ? charges[pair[1]].sum : 0)
  return (
    <>
      <div className="mv-label">Two hands · One order</div>
      <h3>Price the net</h3>
      <p>
        Mill fund <b>{fmt(price.total)}</b> credits. Select any two entries to
        see the stamps on the back.
      </p>
      <div className="mv-accounts" data-mismatch={!!notice && !merged}>
        {charges.map((row, i) => (
          <button
            key={row.hand}
            aria-label={row.name + ' · ' + row.hand}
            data-picked={pair.includes(i)}
            aria-pressed={pair.includes(i)}
            aria-describedby={pair.includes(i) ? 'mv-stamp-' + i : undefined}
            data-merged={merged && pair.includes(i)}
            disabled={merged}
            onClick={() => {
              run.music.rustle(1390, 0.21, 0.18)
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
              {pair.includes(i) && (
                <small id={'mv-stamp-' + i}>{row.job}</small>
              )}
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
          <Passage paid={merged} />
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
                'Boat 09 made one trip. We paid twice. All eight seats are back.',
              )
              run.music.bell(5, 2.16)
            } else {
              run.music.tone(116, 0.11, 0.33, 0, 'triangle')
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

function Pattern({ run }: Props) {
  const s = run.view.save
  const top = number(s, 'top', 2),
    bottom = number(s, 'bottom', 6)
  const [edge, show] = useState('')
  const [slide, setSlide] = useState<{ part: string; step: number }>()
  const move = (part: string, v: number, step: number) => {
    run.music.rustle(771, 0.26, 0.33, 0, step * 0.4)
    setSlide({ part, step })
    run.apply({ work: { [part]: (v + step + COLS) % COLS } })
    show('')
  }
  return (
    <>
      <div className="mv-label">The loom · Repeat</div>
      <h3>Two unbroken diamonds</h3>
      <div className="mv-rollers">
        <Weft top={top} bottom={bottom} move={slide} miss={edge} />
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
        {edge
          ? 'A gold thread breaks at the ' +
            edge +
            ' seam. Follow the diagonal to the next row.'
          : 'Slide the two loose strips along the dotted seams. The middle strip is pinned.'}
      </p>
      <button
        className="mv-ink"
        onClick={() => {
          const broken = seam(woven(top, bottom))
          if (broken) {
            show(broken)
            run.music.tone(123, 0.12, 0.38, 0, 'triangle')
          } else {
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
    run.music.rustle(941, 0.31, 0.22)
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
        <Weft hole={pass} hook={choice} slipped={!!notice} />
        <div>
          {knots.map((name, i) => (
            <button
              key={name}
              onClick={() => {
                run.music.rustle(1520, 0.18, 0.19, 0, (i - 1) * 0.38)
                pick(i)
                say('')
              }}
              data-picked={choice === i}
              aria-pressed={choice === i}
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
