import { useEffect, useState } from 'react'
import { ArrowRight, Flame } from 'lucide-react'
import { Visitor } from '@/cameos/microscope/observer'
import { PropSprite } from '@/cameos/microscope/prop-sprite'
import { label, lamps, breakAt } from '../story/lens'
import { has } from '../story/types'
import type { Props } from '../game'
import styles from './lens/optics.module.css'

function clink({ music }: Props['run']) {
  music.tone(329, 0.095, 0.24)
  music.tone(311, 0.09, 0.29, 0.09)
}

function Beads({
  n,
  oh,
  move,
}: {
  n: number
  oh: number
  move?: (index: number) => void
}) {
  return (
    <div className={styles.tray}>
      {Array.from({ length: n }, (_, i) =>
        move ? (
          <button
            key={i}
            aria-label={'Carbon ' + (i + 1)}
            data-oh={i === oh}
            aria-pressed={i === oh}
            onClick={() => move(i)}
          >
            C
          </button>
        ) : (
          <div key={i} data-oh={i === oh}>
            C
          </div>
        ),
      )}
      {oh >= 0 && (
        <span
          className={styles.pendant}
          style={{
            transform:
              'translateX(calc(' + (oh - (n - 1) / 2) + ' * var(--step)))',
          }}
        >
          OH
        </span>
      )}
    </div>
  )
}

function Chain({ run }: Props) {
  const [n, put] = useState(1)
  const [oh, move] = useState(-1)
  const [phase, set] = useState(0)
  const [note, say] = useState('')
  const [attempt, tried] = useState(0)
  const result = label(n, oh),
    target = 'propan-' + (phase + 1) + '-ol'
  const test = () => {
    if (target !== result.name) {
      clink(run)
      tried(attempt + 1)
      say(
        n < 3
          ? 'Three black beads make the chain.'
          : phase
            ? 'You need a 2. Try the socket between the two ends.'
            : 'You need a 1. The two ends share the same name.',
      )
    } else {
      run.music.bell(5, 1.86)
      if (phase === 0) {
        set(1)
        tried(0)
        say('Move only the red bead. Watch the number on the label.')
      } else
        run.act({
          label: '',
          flag: 'isomer',
          line: '“Same formula. The name is where the red bead sits.”',
          speaker: 'Label',
        })
    }
  }
  return (
    <>
      <div className="mv-label">Build {phase + 1} of 2</div>
      <h3>{target}</h3>
      <p>
        {phase
          ? 'Now move OH to the middle carbon. Choose its new socket.'
          : 'String three black carbon beads. Choose a carbon at either end for the red OH bead.'}
      </p>
      <Beads
        n={n}
        oh={oh}
        move={(i) => {
          move(i)
          if (attempt) say('')
          run.music.tone(438 + 64 * i, 0.11, 0.32)
          run.music.tone(876 + 128 * i, 0.043, 0.42, 0.067)
        }}
      />
      <div className="mv-result" aria-live="polite">
        <b key={result.name} className={styles.imprint}>
          {result.name}
        </b>{' '}
        · {result.formula}
      </div>
      <div className="mv-picks">
        {n < 3 ? (
          <button
            onClick={() => {
              put(n + 1)
              say('')
              run.music.tone(504, 0.08, 0.31)
            }}
          >
            Add carbon
          </button>
        ) : (
          <span>Tap a carbon to attach OH.</span>
        )}
      </div>
      <p className="mv-verdict" aria-live="polite">
        <span key={attempt} className={attempt ? styles.fail : undefined}>
          {note}
        </span>
      </p>
      <button className="mv-ink" disabled={oh < 0} onClick={test}>
        Test the name
      </button>
    </>
  )
}
function Relabel({ run }: Props) {
  const [number, pick] = useState(0)
  const [bad, miss] = useState(0)
  return (
    <>
      <div className="mv-label">Proofreading · Ink bottle</div>
      <h3>Replace one label</h3>
      <p>The glassblower has put OH on the middle bead.</p>
      <Beads n={3} oh={1} />
      <div className="mv-picks">
        {[1, 2].map((i) => (
          <button
            key={i}
            aria-pressed={number === i}
            data-picked={number === i}
            onClick={() => {
              pick(i)
              miss(0)
              run.music.tone(382 + i * 64, 0.082, 0.36)
            }}
          >
            propan-{i}-ol
          </button>
        ))}
      </div>
      {bad > 0 && (
        <p aria-live="polite" className={styles.fail} key={bad}>
          That label is already on the bottle. Count in from either end.
        </p>
      )}
      <button
        className="mv-ink"
        disabled={!number}
        onClick={() => {
          if (number !== 2) {
            clink(run)
            miss(bad + 1)
          } else {
            run.music.tone(784, 0.11, 0.58, 0.14)
            run.music.tone(1174, 0.072, 0.91, 0.29)
            run.act({
              label: '',
              flag: 'label',
              use: 'Four beads',
              take: 'Glass pin',
              line: 'A red glint brings the loupe into focus.',
            })
          }
        }}
      >
        Seal the bottle
      </button>
    </>
  )
}
const points = [
  [58, 96],
  [148, 48],
  [242, 96],
  [216, 193],
  [80, 193],
]
export function SmallBoard({
  lit,
  mark,
  traveller = -1,
  chair = false,
  signal,
}: {
  lit: number[]
  mark?: number
  traveller?: number
  chair?: boolean
  signal?: number
}) {
  const [x, y] = points[traveller] ?? [146, 137]
  const [aimX, aimY] = points[signal ?? -1] ?? [199, 129]
  return (
    <svg
      viewBox="0 0 300 246"
      className="mv-smallboard"
      aria-label="The villager’s copy of the game"
    >
      <defs>
        <radialGradient id="mv-depth" cx=".4" cy=".34" r=".66">
          <stop stopColor="#457b82" />
          <stop offset="1" stopColor="#121225" />
        </radialGradient>
        <radialGradient id="mv-light">
          <stop stopColor="#fff9aa" />
          <stop offset=".4" stopColor="#f7ba54" stopOpacity=".69" />
          <stop offset="1" stopColor="#d46f25" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx="150"
        cy="124"
        rx="141"
        ry="117"
        stroke="#965b2f"
        strokeWidth="5"
        fill="url(#mv-depth)"
      />
      <ellipse
        cx="150"
        cy="124"
        rx="134"
        ry="110"
        stroke="#efba70"
        strokeWidth="2"
        fill="none"
      />
      {signal !== undefined && (
        <>
          <ellipse
            cx="150"
            cy="124"
            rx="127"
            ry="103"
            fill="none"
            stroke="#ffcb80"
            strokeDasharray="1 6"
            strokeWidth="3"
            opacity=".57"
          />
          <path
            d="M29 99Q47 41 115 25L55 181Q34 158 29 99M119 25L134 22L69 188L62 186"
            fill="#95ffeb"
            opacity=".084"
          />
        </>
      )}
      <path
        d="M58 96L148 48 242 96 216 193 80 193Z"
        stroke="#f0c773"
        strokeWidth="1.8"
        strokeDasharray="2 4"
        fill="#22112f57"
      />
      <path
        d="M84 123L148 89 215 123 148 163Z"
        fill="#33162d"
        stroke="#ecaa67"
        strokeWidth="4"
      />
      <g transform="translate(150 101)">
        <Visitor blink="mv-visitor-blink" />
      </g>
      {[0, ...(chair ? [1] : [])].map((i) => (
        <g
          key={i}
          transform={'translate(' + (120 + i * 55) + ' 149)'}
          stroke="#f5ba66"
          fill="#9d4836"
          strokeWidth="2"
        >
          <path d="M-9 10V-10H9V10M-9 2H9" />
        </g>
      ))}
      {signal !== undefined && (
        <g
          className={styles.hand}
          style={{
            transform:
              'translate(' +
              (150 + (aimX - 150) * 0.35) +
              'px,' +
              (109 + (aimY - 110) * 0.235) +
              'px)',
          }}
        >
          <path d="M0 8L7 -18" stroke="#ffcc7b" strokeWidth="3" />
          <circle r="7" fill="#ae78ed" stroke="#572757" strokeWidth="1.8" />
          <circle
            cx="7"
            cy="-18"
            r="3.6"
            fill="#ff3873"
            stroke="#ffc487"
            strokeWidth="1.5"
          />
        </g>
      )}
      {points.map(([px, py], i) => (
        <g key={i} transform={'translate(' + px + ' ' + py + ')'}>
          {i === mark && (
            <>
              <path
                className={signal !== undefined ? styles.ink : undefined}
                d="M-10 6Q-33 1 -25-9Q-34-17 -21-23Q-10-39 3-18L12-21 22-4Z"
                fill="#241129"
              />
              <circle
                r="21"
                fill="none"
                stroke="#ff528e"
                strokeWidth="3"
                strokeDasharray="5 3"
                opacity={signal === undefined ? 1 : 0}
              />
            </>
          )}
          {signal !== undefined && i === mark && (
            <path
              d="M-13 16A21 21 0 1 1 13 16"
              pathLength="1"
              stroke="#ff6396"
              strokeLinecap="round"
              strokeWidth="3"
              className={styles.trace}
              fill="none"
            />
          )}
          {signal === i && !lit.includes(i) && mark === undefined && (
            <circle
              r="21"
              fill="none"
              stroke="#ffdc7b"
              strokeWidth="2"
              className={styles.echo}
            />
          )}
          {lit.includes(i) && (
            <circle className="mv-litdot" r="39" fill="url(#mv-light)" />
          )}
          <path
            d="M-6 9L-4-7 0-13 4-7 6 9Z"
            fill={lit.includes(i) ? '#fff6a5' : '#744958'}
            stroke="#ffdb89"
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            y={i > 2 ? 25 : -18}
            fill="#ffebbf"
            fontFamily="Georgia"
            fontSize="13"
          >
            {lamps[i]}
          </text>
        </g>
      ))}
      <g
        className="mv-paperhero"
        style={{ transform: 'translate(' + (x - 15) + 'px,' + (y - 5) + 'px)' }}
      >
        <PropSprite name="bead" x={-8} y={-8} size={18} />
        <path d="M-5-13l-4 9H0Z" fill="#4a2433" stroke="#ffcc8a" />
      </g>
    </svg>
  )
}
function Loupe({ run }: Props) {
  const [ours, light] = useState<number[]>([])
  const [theirs, echo] = useState<number[]>([])
  const [miss, say] = useState('')
  const [record, set] = useState(false)
  const wait = ours.length !== theirs.length
  const done = theirs.length === 2
  const mark = breakAt(ours)
  useEffect(() => {
    if (!wait) return
    const id = window.setTimeout(
      () => {
        echo(ours)
        run.music.bell(ours.at(-1)! + 2, 1.4)
      },
      run.view.settings.reduced ? 70 : 740,
    )
    return () => clearTimeout(id)
  }, [run, wait, ours])
  const send = (i: number) => {
    if (!done) {
      run.music.bell(2 + i, 0.92)
      light([...ours, i])
      return
    }
    if (i === mark) {
      run.music.bell(7, 1.23)
      set(true)
      say(
        'He saw a stain beside the ' +
          lamps[mark] +
          '. A third light, in his hand alone.',
      )
    } else {
      clink(run)
      say('His mark is the broken pink ring. Find the same place on your side.')
    }
  }
  return (
    <>
      <div className="mv-label">Through the loupe</div>
      <h3>{done ? 'He made a third mark' : 'Is he a reflection?'}</h3>
      <SmallBoard
        lit={theirs}
        mark={done ? mark : undefined}
        traveller={theirs.at(-1)}
        signal={done ? mark : (ours.at(-1) ?? -1)}
      />
      <p aria-live="polite">
        {miss ||
          (wait
            ? 'Watch his hand…'
            : done
              ? 'You lit two lamps. He circled a third. Mark that spot on your board.'
              : 'Light two different lamps. Watch his traveller follow your hand.')}
      </p>
      {record ? (
        <button
          className="mv-ink"
          onClick={() =>
            run.act({
              label: '',
              flag: 'loupe',
              take: 'Marked slide',
              use: 'Glass pin',
              work: { breach: mark },
              beat: 'glass',
            })
          }
        >
          Copy the warning <ArrowRight size={15} />
        </button>
      ) : (
        <div className="mv-picks mv-signals">
          {lamps.map((l, i) => (
            <button
              key={l}
              data-picked={ours.includes(i)}
              disabled={wait || ours.includes(i)}
              onClick={() => send(i)}
            >
              <Flame size={14} />
              {l}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
export function Lens({ run }: Props) {
  const s = run.view.save
  return (
    <div className={styles.lab}>
      {has(s, 'label') ? (
        <Loupe run={run} />
      ) : has(s, 'isomer') ? (
        <Relabel run={run} />
      ) : (
        <Chain run={run} />
      )}
    </div>
  )
}
