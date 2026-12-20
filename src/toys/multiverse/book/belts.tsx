import { useEffect, useState } from 'react'
import { Stamp, Undo2 } from 'lucide-react'
import { adjacent, banks, holes, mint, trialLine } from '../story/customs'
import type { Props } from '../game'
import './customs/belts.css'

const arrows: Record<number, string> = { 1: '→', 6: '↓', '-1': '←', '-6': '↑' }
const x = (cell: number) => cell % 6
const y = (cell: number) => Math.floor(cell / 6)

function Track({ cells, step }: { cells: number[]; step: number }) {
  const at = cells[step] ?? (step < 0 ? mint : cells.at(-1)!)
  const path = cells
    .map((c) => x(c) * 60 + 30 + ',' + (y(c) * 50 + 25))
    .join(' ')
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 360 250"
        className="mv-belt-track"
        fill="none"
        strokeLinejoin="round"
      >
        <polyline points={path} stroke="#edb859" strokeWidth="24" />
        <polyline points={path} stroke="#26343b" strokeWidth="20" />
        <polyline
          points={path}
          stroke="#996047"
          strokeWidth="16"
          strokeDasharray="3 2"
        />
      </svg>
      <div
        aria-hidden
        className="mv-tender"
        data-running={step >= 0 && step < cells.length}
        style={{
          transform: 'translate(' + x(at) * 100 + '%,' + y(at) * 100 + '%)',
        }}
      >
        <i />
      </div>
    </>
  )
}

export function Belts({ run }: Props) {
  const [cells, set] = useState([mint])
  const [step, move] = useState(-1)
  const [note, say] = useState('')
  const at = cells.at(-1)!
  const busy = step >= 0 && step < cells.length
  const result = trialLine(cells)
  const complete = step >= 0 && !busy && !result
  const reached = cells
    .slice(0, Math.max(0, step))
    .filter((c) => banks.includes(c))
  const wrong = reached.findIndex((c, i) => c !== banks[i])
  const seals = wrong < 0 ? reached : reached.slice(0, wrong)
  const lay = (cell: number) => {
    if (busy) return
    move(-1)
    say('')
    if (cells.includes(cell)) {
      run.music.rustle(540, 0.18, 0.14)
      set(cells.slice(0, cells.indexOf(cell) + 1))
    } else if (!adjacent(at, cell) || cells.length > 16) {
      run.music.tone(116, 0.095, 0.19)
      say(
        cells.length > 16
          ? 'Out of brass. Tap the last good square to pull back the belt.'
          : 'Build from the striped end. Tap a neighbouring square.',
      )
    } else {
      run.music.rustle(1700, 0.1, 0.07)
      run.music.tone(290 + cells.length * 9, 0.062, 0.105)
      set([...cells, cell])
    }
  }
  useEffect(() => {
    if (!busy) return
    const id = window.setTimeout(() => {
      const bank = banks.indexOf(cells[step])
      if (bank === seals.length && wrong < 0) run.music.bell(3 + bank, 0.64)
      if (step === cells.length - 1 && result) run.music.tone(119, 0.14, 0.4)
      move(step + 1)
    }, 130)
    return () => clearTimeout(id)
  }, [step, busy, cells, run, seals.length, wrong, result])
  return (
    <>
      <div className="mv-label">
        Factory · {17 - cells.length} {cells.length === 16 ? 'link' : 'links'}{' '}
        left
      </div>
      <h3>One continuous belt</h3>
      <p>
        From the coin to A, then B, then C. Tap adjacent tiles to lay a belt.
        Tap a used tile to wind it back.
      </p>
      <div
        className="mv-tiles mv-brass"
        data-failed={!!note || (step >= 0 && !busy && !!result)}
      >
        <Track cells={cells} step={step} />
        {Array.from({ length: 30 }, (_, i) => {
          const bank = banks.indexOf(i),
            pos = cells.indexOf(i)
          const symbol = i === mint ? 'Mint' : bank === -1 ? '' : 'ABC'[bank]
          const next = pos === -1 ? undefined : cells[pos + 1]
          return (
            <button
              key={i}
              data-tile={i}
              data-hole={holes.includes(i)}
              data-path={pos >= 0}
              data-next={adjacent(at, i) && pos < 0}
              data-end={i === at}
              data-seal={bank >= 0}
              data-wax={seals.includes(i)}
              data-wrong={reached[wrong] === i}
              disabled={holes.includes(i) || busy}
              aria-label={
                (symbol || 'Link') +
                ', row ' +
                (1 + y(i)) +
                ' column ' +
                (1 + x(i))
              }
              onClick={() => lay(i)}
            >
              {holes.includes(i) ? (
                '×'
              ) : bank >= 0 ? (
                <b>{symbol}</b>
              ) : i === mint ? (
                step >= 0 && <span>Mint</span>
              ) : next !== undefined ? (
                <span>{arrows[next - i]}</span>
              ) : i === at ? (
                '●'
              ) : (
                ''
              )}
            </button>
          )
        })}
      </div>
      <p className="mv-verdict" aria-live="polite">
        {note ||
          (busy
            ? 'Rolling…'
            : complete
              ? 'Three seals in the wax. Take them to the red office.'
              : step >= 0
                ? result
                : 'Sixteen links. No crossings.')}
      </p>
      <div className="mv-row">
        {complete ? (
          <button
            className="mv-ink"
            onClick={() =>
              run.act({
                label: '',
                flag: 'belt',
                take: 'Three seals',
                use: 'Blank form',
                work: { belt: cells.join(',') },
                line: 'The three banks accepted the same form.',
              })
            }
          >
            <Stamp size={16} />
            Take the seals
          </button>
        ) : (
          <button
            className="mv-ink"
            disabled={busy || cells.length === 1}
            onClick={() => {
              if (run.view.settings.reduced) {
                move(cells.length)
                if (result) run.music.tone(119, 0.14, 0.4)
                else run.music.bell(5, 0.64)
              } else move(0)
              say('')
            }}
          >
            Test with a coin
          </button>
        )}
        <button
          className="mv-rub"
          disabled={busy || cells.length === 1}
          onClick={() => lay(cells[cells.length - 2])}
        >
          <Undo2 size={15} />
          Undo
        </button>
      </div>
    </>
  )
}
