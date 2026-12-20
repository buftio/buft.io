import { useState } from 'react'
import { ArrowRight, Flame, Sword } from 'lucide-react'
import type { Props } from '../game'
import { ciphers, testMark } from '../campaign'
import { lamps } from '../story/lens'
import { has, number } from '../story/types'
import { SmallBoard } from './lens'
import { War } from './war'

function Compare({ run }: Props) {
  const [edge, set] = useState(9)
  const [reply, say] = useState('')
  const revealed = edge >= 69
  return (
    <>
      <div className="mv-label">II · A second hand</div>
      <h3>Compare slide</h3>
      <div className="mv-compare">
        <svg
          viewBox="0 0 378 280"
          aria-label="The same kingdom seen with two eyes"
        >
          <defs>
            <image
              id="mv-slide"
              width="378"
              height="339"
              y="-35"
              href="/slides/tumor_091/v3/0/0_0.webp"
            />
            <clipPath id="mv-window">
              <rect width={3.78 * edge} height="280" />
            </clipPath>
          </defs>
          <use
            href="#mv-slide"
            style={{
              filter:
                'sepia(1) hue-rotate(87deg) contrast(1.54) brightness(.76)',
            }}
          />
          <path
            d="M119 113Q138 56 226 131T314 219Q221 244 196 202T119 113Z"
            fill="none"
            stroke="#105152"
            strokeWidth="7"
            opacity=".55"
          />
          {[
            [118, 108],
            [102, 195],
            [224, 88],
            [190, 160],
            [310, 113],
          ].map(([x, y], i) => (
            <g
              key={i}
              transform={'translate(' + x + ' ' + y + ') scale(.7)'}
              stroke="#492d32"
              strokeWidth="2"
              fill="#ffd47e"
            >
              <path d="M-20 -18h11v7h5v-7H4v7H9v-7h11v10l-4 5V12H-16V-3l-4-5Z" />
              <path d="M-5 12V4Q0-6 5 4V12Z" fill="#532d39" />
            </g>
          ))}
          <g clipPath="url(#mv-window)">
            <use href="#mv-slide" />
            <g transform="translate(222 166)">
              <circle
                r="15"
                stroke="#9f1a45"
                fill="none"
                strokeWidth="2.2"
                strokeDasharray="5 3"
              />
              <circle r="5" fill="#802356" />
              <path
                d="M0 18v15h-24"
                stroke="#67173f"
                fill="none"
                strokeWidth="1.7"
              />
              <text
                x="-25"
                y="37"
                fontSize="14"
                textAnchor="end"
                fill="#65153c"
                stroke="#f5deb9"
                strokeWidth="3"
                paintOrder="stroke"
              >
                Blight
              </text>
            </g>
          </g>
          <path
            d={'M' + 3.78 * edge + ' 0v280'}
            stroke="#fff2c3"
            strokeWidth="4"
          />
          <g transform={'translate(' + (49 + edge * 2.77) + ' 138)'}>
            <path
              d="M11-23V6m-3-23 3-12 3 12Z"
              stroke="#321d2e"
              fill="#ffd477"
              strokeWidth="2"
            />
            <path d="M-9 7Q-8-17 3-15L9 7Z" fill="#183656" stroke="#351d28" />
            <circle
              cy="-13"
              r="7"
              fill="#fce0ae"
              stroke="#391827"
              strokeWidth="1.6"
            />
            <path
              d="M-8-12Q0-32 8-13L0-17V-8Z"
              fill="#db8532"
              stroke="#391827"
            />
          </g>
        </svg>
      </div>
      <label className="mv-slide">
        <span>Slide</span>
        <input
          aria-label="Compare slide"
          type="range"
          min="0"
          max="100"
          value={edge}
          onChange={(e) => {
            set(Number(e.target.value))
            say('')
          }}
        />
        <span>Kingdom</span>
      </label>
      <p aria-live="polite">
        {reply ||
          (revealed
            ? 'The Crown Guard walked straight past it. Why?'
            : 'Drag the brass catch to the right. Follow the guard past the pink ring.')}
      </p>
      {revealed && (
        <div className="mv-picks">
          <button
            onClick={() =>
              say(
                'He never lifted his spear. Remember the child who turned his back.',
              )
            }
          >
            It’s too strong
          </button>
          <button
            onClick={() =>
              run.act({
                label: '',
                flag: 'compared',
                line: 'The bare patch on the costume. Give the guards a mark they can read.',
              })
            }
          >
            It hides its marks
          </button>
        </div>
      )}
    </>
  )
}

function Test({ run }: Props) {
  const [choices, set] = useState([-1, -1, -1, -1])
  const [reply, say] = useState('')
  const [beat, win] = useState(false)
  const tryIt = () => {
    const why = testMark(choices)
    if (why) {
      run.music.tone(86, 0.42, 0.55)
      say(why)
      return
    }
    run.music.bell(7, 3)
    win(true)
    say('The Eye is closed. The guard sees the Tick all the same.')
  }
  return (
    <>
      <div className="mv-label">III · The Academy</div>
      <h3>{beat ? 'A hit in the dark' : 'Make the Mark'}</h3>
      <div className="mv-specimen" data-hit={beat}>
        <Sword size={34} />
        <svg
          viewBox="-60 -40 120 80"
          width="156"
          height="92"
          aria-hidden="true"
        >
          {Array.from({ length: 17 }, (_, i) => (
            <circle
              key={i}
              cx={Math.sin(i * 8.3) * i * 1.3}
              cy={Math.cos(i * 8.3) * i * 1.2}
              r={8 + (i % 5)}
              fill={i % 4 ? '#7e223b' : '#de5578'}
              stroke="#422138"
              strokeWidth="1.6"
            />
          ))}
          {choices.map((c, i) =>
            c < 0 ? null : (
              <path
                key={i}
                fill="none"
                transform={'rotate(' + i * 90 + ')'}
                d={
                  c === ciphers[i].right
                    ? 'M-23-23L0-33L23-23'
                    : 'M-23-25Q0 4 23-25'
                }
                stroke="#ffd77a"
                strokeWidth="3"
              />
            ),
          )}
        </svg>
      </div>
      {ciphers.map((row, i) => (
        <div className="mv-picks mv-cipher" key={row.field}>
          <strong>{row.field}</strong>
          {row.choices.map((v, j) => (
            <button
              key={v}
              disabled={beat}
              data-picked={choices[i] === j}
              onClick={() => {
                set(choices.map((n, k) => (i === k ? j : n)))
                say('')
              }}
            >
              {v}
            </button>
          ))}
        </div>
      ))}
      <p aria-live="polite">
        {reply ||
          'Four findings. Fit one to each edge of a mark every guard can read.'}
      </p>
      {beat ? (
        <button
          className="mv-ink"
          onClick={() =>
            run.act({
              label: '',
              flag: 'tick',
              line: 'Now let him help. His board has five places for lights.',
            })
          }
        >
          Take it to the ring <ArrowRight size={16} />
        </button>
      ) : (
        <button
          className="mv-ink"
          disabled={choices.includes(-1)}
          onClick={tryIt}
        >
          <Sword size={15} />
          Test on the Tick
        </button>
      )}
    </>
  )
}
function Share({ run }: Props) {
  const breach = number(run.view.save, 'breach')
  const [lit, light] = useState<number[]>([])
  const [done, end] = useState(false)
  const [note, say] = useState('')
  const send = (i: number) => {
    const next = lit.includes(i) ? lit.filter((p) => p !== i) : [...lit, i]
    light(next)
    say('')
    run.music.bell(i + 3, 1.32)
  }
  const call = () => {
    if (lit.includes(breach)) {
      run.music.tone(92, 0.27, 0.42)
      say(
        'Two flames in the same place. Look at his warning again. Leave him the pink ring.',
      )
      return
    }
    end(true)
    run.music.bell(8, 4.2)
    run.music.tone(987, 0.112, 1.87, 0.27)
    say('His lamp. The guard at the last post raises her spear.')
  }
  return (
    <>
      <div className="mv-label">The far side of the glass</div>
      <h3>{done ? 'Five lights' : 'Leave room for him'}</h3>
      <div
        className="mv-reply"
        data-answered={done}
        data-miss={!!note && !done}
      >
        <SmallBoard
          lit={done ? [...lit, breach] : lit}
          mark={done ? undefined : breach}
          traveller={breach}
        />
      </div>
      <p aria-live="polite">
        {note ||
          'Light four posts. Leave the place he marked at the glasshouse to him.'}
      </p>
      {!done && (
        <div className="mv-picks mv-signals">
          {lamps.map((l, i) => (
            <button
              key={l}
              data-picked={lit.includes(i)}
              aria-pressed={lit.includes(i)}
              disabled={lit.length === 4 && !lit.includes(i)}
              onClick={() => send(i)}
            >
              <Flame size={14} />
              {l}
            </button>
          ))}
        </div>
      )}
      {done ? (
        <button
          className="mv-ink"
          onClick={() =>
            run.act({
              label: '',
              flag: 'mark',
              take: 'The Mark',
              use: 'Marked slide',
              beat: 'ring',
            })
          }
        >
          Copy the Mark
        </button>
      ) : (
        <button className="mv-ink" disabled={lit.length !== 4} onClick={call}>
          Call across the glass
        </button>
      )}
    </>
  )
}

export function Dawnhold({ run }: Props) {
  const s = run.view.save
  if (!has(s, 'swept')) return <War run={run} />
  if (!has(s, 'compared')) return <Compare run={run} />
  if (!has(s, 'tick')) return <Test run={run} />
  return <Share run={run} />
}
