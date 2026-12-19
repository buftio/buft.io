import { useState } from 'react'
import { RotateCcw, RotateCw } from 'lucide-react'
import { candidates } from '@/lib/fragments'
import { examine, sampleAngle, shape, specimen, trays } from '../story/ward'
import { has, number } from '../story/types'
import type { Props } from '../game'

function Piece({ id, angle = 0 }: { id: number; angle?: number }) {
  return (
    <g transform={'rotate(' + angle + ')'}>
      {shape(id, 0).map(([x, z]) => (
        <rect
          key={x + ',' + z}
          x={x - 0.46}
          y={z - 0.46}
          width=".92"
          height=".92"
          rx=".155"
        />
      ))}
      <circle r=".163" fill="#f8d079" stroke="none" />
    </g>
  )
}
export function Docking({ run }: Props) {
  const s = run.view.save,
    n = number(s, 'fit'),
    aiko = has(s, 'aiko')
  const [id, select] = useState(-1)
  const [turns, turn] = useState(0)
  const [reply, say] = useState('')
  const [good, set] = useState(false)
  const target = specimen(n)
  const move = (by: number) => {
    turn(turns + by)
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
  return (
    <>
      <div className="mv-label">
        Shadow {n + 1} of 3 · {aiko ? 'Aiko assisting' : 'Docking'}
      </div>
      <h3>Fill the outline</h3>
      <p>
        Pick a piece, turn it around the gold pin and test the fit. You can turn
        it either way.
      </p>
      <div className="mv-boxlight">
        <svg
          viewBox="-4 -3.26 8 6.52"
          className="mv-shadow"
          aria-label="Gold outline and rotating shadow"
        >
          {[1, 2, 3].map((r) => (
            <circle
              key={r}
              r={r}
              stroke="#e9cb8c"
              opacity=".17"
              strokeWidth=".022"
              fill="none"
            />
          ))}
          <g fill="#f7be3f55" stroke="#ffcc57" strokeWidth=".083">
            <Piece id={candidates.indexOf(target)} />
          </g>
          {id >= 0 && (
            <g
              fill={good ? '#7fffe1' : '#150e20'}
              stroke={candidates[id].color}
              strokeWidth=".051"
              opacity=".94"
            >
              <Piece id={id} angle={sampleAngle(n, turns)} />
            </g>
          )}
        </svg>
        <button
          disabled={id < 0 || good}
          aria-label="Turn left"
          onClick={() => move(-1)}
        >
          <RotateCcw />
        </button>
        <button
          disabled={id < 0 || good}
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
            aria-label={'Pick ' + candidates[i].name}
            data-picked={id === i}
            onClick={() => {
              select(i)
              turn(0)
              say('')
            }}
          >
            <svg
              viewBox="-2.21 -1.88 6.17 5.19"
              stroke="#31162c"
              strokeWidth=".05"
              fill={candidates[i].color}
            >
              <Piece id={i} />
            </svg>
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
        <button className="mv-ink" disabled={id < 0} onClick={test}>
          Test the fit
        </button>
      )}
    </>
  )
}
