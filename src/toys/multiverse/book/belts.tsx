import { useEffect, useState } from 'react'
import { Coins, Stamp, Undo2 } from 'lucide-react'
import { adjacent, banks, holes, mint, trialLine } from '../story/customs'
import type { Props } from '../game'

export function Belts({ run }: Props) {
  const [cells, set] = useState([mint])
  const [step, move] = useState(-1)
  const [note, say] = useState('')
  const at = cells.at(-1)!
  const busy = step >= 0 && step < cells.length - 1
  const complete = step >= 0 && !busy && !trialLine(cells)
  const lay = (cell: number) => {
    if (busy) return
    move(-1)
    say('')
    if (cells.includes(cell)) set(cells.slice(0, cells.indexOf(cell) + 1))
    else if (!adjacent(at, cell))
      say('Build from the striped end. Tap a neighbouring square.')
    else if (cells.length > 16)
      say('Out of brass. Tap the last good square to pull back the belt.')
    else set([...cells, cell])
  }
  useEffect(() => {
    if (!busy) return
    const id = window.setTimeout(
      () => {
        move(step + 1)
        if (banks.includes(cells[step + 1]))
          run.music.bell(3 + banks.indexOf(cells[step + 1]), 0.64)
      },
      run.view.settings.reduced ? 8 : 103,
    )
    return () => clearTimeout(id)
  }, [step, busy, cells, run])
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
      <div className="mv-tiles">
        {Array.from({ length: 30 }, (_, i) => {
          const bank = banks.indexOf(i),
            pos = cells.indexOf(i)
          const symbol = i === mint ? 'Mint' : bank === -1 ? '' : 'ABC'[bank]
          const next = pos === -1 ? undefined : cells[pos + 1]
          return (
            <button
              key={i}
              data-tile={i}
              data-path={pos >= 0}
              data-next={adjacent(at, i) && pos < 0}
              data-end={i === at}
              data-seal={bank >= 0}
              disabled={holes.includes(i) || busy}
              aria-label={
                (symbol || 'Link') +
                ', row ' +
                (1 + Math.floor(i / 6)) +
                ' column ' +
                (1 + (i % 6))
              }
              onClick={() => lay(i)}
            >
              {holes.includes(i) ? (
                '×'
              ) : (pos >= 0 && step === pos) || (i === mint && step < 0) ? (
                <Coins size={20} />
              ) : (
                symbol ||
                (next !== undefined
                  ? (
                      { 1: '→', 6: '↓', '-1': '←', '-6': '↑' } as Record<
                        number,
                        string
                      >
                    )[next - i]
                  : i === at
                    ? '●'
                    : '')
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
                ? trialLine(cells)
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
              move(0)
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
