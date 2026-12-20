import { useState, type KeyboardEvent } from 'react'
import { RotateCcw, RotateCw } from 'lucide-react'
import { candidates } from '@/lib/fragments'
import { examine, trays } from '../story/ward'
import { has, number } from '../story/types'
import type { Props } from '../game'
import { Dial, Sample } from './ward/dial'
import './ward/dial.css'

export function Docking({ run }: Props) {
  const s = run.view.save,
    n = number(s, 'fit'),
    aiko = has(s, 'aiko')
  const [id, select] = useState(-1)
  const [turns, turn] = useState(0)
  const [reply, say] = useState('')
  const [good, set] = useState(false)
  const move = (by: number) => {
    run.music.tone(by < 0 ? 686 : 839, 0.052, 0.09)
    turn((t) => t + by)
    say('')
  }
  const test = () => {
    const result = examine(n, id, turns, aiko)
    say(result || 'Every edge holds. The gold disappears under the shadow.')
    set(!result)
    if (result) run.music.rustle(537)
    else run.music.bell(n + 4)
  }
  const record = () => {
    run.music.tone(784, 0.072, 0.64)
    run.music.tone(1174, 0.052, 0.63, 0.08)
    run.apply({ work: { fit: n + 1 }, flag: n === 2 ? 'patient' : undefined })
    if (n === 1) {
      turn(0)
      say('')
      set(false)
      select(-1)
      return
    }
    run.close()
    run.notice(
      n === 0
        ? 'There is another way to test. Look at the sleeping pig.'
        : 'The last piece settles. A lotus folds on the far bank.',
    )
  }
  const rotate = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (good || id < 0 || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      move(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }
  return (
    <div className="mv-dock">
      <div className="mv-label">
        Shadow {n + 1} of 3 · {aiko ? 'Aiko assisting' : 'Docking'}
      </div>
      <h3>Fill the outline</h3>
      <p>
        Pick a piece. Turn it around the gold pin with the arrows, then test the
        fit.
      </p>
      <div className="mv-boxlight">
        <Dial id={id} n={n} turns={turns} good={good} miss={!!reply && !good} />
        <button
          disabled={id < 0 || good}
          onKeyDown={rotate}
          aria-label="Turn left"
          onClick={() => move(-1)}
        >
          <RotateCcw />
        </button>
        <button
          disabled={id < 0 || good}
          onKeyDown={rotate}
          aria-label="Turn right"
          onClick={() => move(1)}
        >
          <RotateCw />
        </button>
      </div>
      <div className="mv-tray">
        {trays[n].map((i) => (
          <button
            key={i}
            disabled={good}
            onKeyDown={rotate}
            aria-label={'Pick ' + candidates[i].name}
            data-picked={id === i}
            aria-pressed={id === i}
            onClick={() => {
              run.music.tone(394 + i * 48, 0.073, 0.22)
              select(i)
              turn(0)
              say('')
            }}
          >
            <Sample id={i} />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mv-verdict">
        {reply ||
          (aiko
            ? 'Aiko will tell you how far to turn a matching piece.'
            : 'The small circle marks the pivot.')}
      </p>
      {good ? (
        <button className="mv-ink" onClick={record}>
          Bind the piece
        </button>
      ) : (
        <button
          className="mv-ink"
          onKeyDown={rotate}
          disabled={id < 0}
          onClick={test}
        >
          Test the fit
        </button>
      )}
    </div>
  )
}
