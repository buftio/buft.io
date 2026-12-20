'use client'

import { RotateCcw, RotateCw, Terminal } from 'lucide-react'
import type { RefObject } from 'react'
import { distance, guidance, isSolved, type Dock } from '../../lib/ward/dock.ts'

export function Agent({ dock, onAsk }: { dock: Dock; onAsk: () => void }) {
  return (
    <div className="q-agent">
      <button
        onClick={onAsk}
        aria-pressed={dock.hint}
        aria-disabled={dock.bound}
      >
        <Terminal size={16} />{' '}
        {dock.hint ? 'Hide hint' : 'Ask the agent for a hint'}
      </button>
    </div>
  )
}

export function Turns({
  controls,
  dock,
  rotate,
}: {
  controls: RefObject<HTMLFieldSetElement | null>
  dock: Dock
  rotate: (direction: number) => void
}) {
  const answer = guidance(dock.angle)
  return (
    <fieldset ref={controls} className="q-turns" aria-label="Turn the molecule">
      <output className={dock.hint || dock.bound ? 'q-clue' : 'sr-only'}>
        {dock.bound
          ? isSolved(dock)
            ? 'All three fit'
            : 'A match!'
          : dock.hint
            ? answer
            : `Molecule ${dock.round + 1} of 3. ${answer}`}
      </output>
      <button
        data-suggested={(dock.hint && distance(dock.angle) > 0) || undefined}
        aria-label="Turn left"
        aria-keyshortcuts="ArrowLeft"
        aria-disabled={dock.bound}
        onClick={() => rotate(-1)}
      >
        <RotateCcw size={20} />
      </button>
      <span aria-hidden="true">{dock.round + 1} / 3</span>
      <button
        data-suggested={(dock.hint && distance(dock.angle) < 0) || undefined}
        aria-label="Turn right"
        aria-keyshortcuts="ArrowRight"
        aria-disabled={dock.bound}
        onClick={() => rotate(1)}
      >
        <RotateCw size={20} />
      </button>
    </fieldset>
  )
}
