import { useEffect, useRef, type PointerEvent } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import type { useGame } from './use-game'
import { TO_WIN } from './match'
import { WORLD_HEIGHT, worldPercent } from './types'

const keys = new Map([
  ['ArrowLeft', 'left'],
  ['ArrowRight', 'right'],
  ['ArrowUp', 'up'],
  ['ArrowDown', 'down'],
  ['a', 'left'],
  ['d', 'right'],
  ['w', 'up'],
  ['s', 'down'],
])

export function Pitch({ game }: { game: ReturnType<typeof useGame> }) {
  const {
    scene: { outcome, paused, score, reaction },
    pauseMatch,
  } = game
  const action = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLDivElement>(null)
  const pressed = useRef(new Set<string>())
  const finished = outcome === 'won' || outcome === 'lost'
  const live = outcome !== 'setup' && !finished && !paused
  const label = finished
    ? 'Play again'
    : paused
      ? 'Resume'
      : live
        ? 'Pause'
        : 'Kick off'
  const Icon = finished ? RotateCcw : live ? Pause : Play

  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.75) pauseMatch()
      },
      { threshold: 0.75 },
    )
    const tab = () => {
      if (document.hidden) pauseMatch()
    }
    watch.observe(field.current!)
    window.addEventListener('blur', pauseMatch)
    document.addEventListener('visibilitychange', tab)
    return () => {
      watch.disconnect()
      window.removeEventListener('blur', pauseMatch)
      document.removeEventListener('visibilitychange', tab)
    }
  }, [pauseMatch])

  const steer = (key: string, down: boolean) => {
    if (down) pressed.current.add(key)
    else pressed.current.delete(key)
    const has = (s: string) => Number(pressed.current.has(s))
    game.steer({ x: has('right') - has('left'), y: has('down') - has('up') })
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!live || !e.isPrimary) return
    const rect = e.currentTarget.getBoundingClientRect()
    game.move({
      x: 20 + ((e.clientX - rect.left) / rect.width) * 60,
      y:
        191 +
        ((e.clientY - rect.top) / rect.height) * 61 -
        (e.pointerType === 'touch' ? 3 : 0),
    })
  }
  const hint = finished
    ? outcome === 'won'
      ? 'You win!'
      : 'Red wins'
    : paused
      ? 'Time out'
      : outcome === 'goal'
        ? reaction === 'cheer'
          ? 'Blue scores!'
          : 'Red scores!'
        : live
          ? 'Drag blue or use ↑ ↓ ← →'
          : 'Drag blue · First to ' + TO_WIN
  return (
    <>
      <div
        className="spera-field"
        ref={field}
        data-live={live}
        style={{
          top: worldPercent(191) + '%',
          height: (61 / WORLD_HEIGHT) * 100 + '%',
        }}
        onPointerDown={(e) => {
          if (!live || !e.isPrimary) return
          action.current?.focus({ preventScroll: true })
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e)
        }}
        onPointerMove={(e) => {
          if (
            e.pointerType === 'mouse' ||
            e.currentTarget.hasPointerCapture(e.pointerId)
          )
            move(e)
        }}
      />
      <div className="spera-match">
        <span className="spera-score" aria-hidden="true">
          <span key={'b' + score[0]}>{score[0]}</span>
          <span key={'r' + score[1]}>{score[1]}</span>
        </span>
        <span className="spera-instruction">{hint}</span>
        <button
          ref={action}
          aria-label={label}
          aria-describedby="spera-help"
          onClick={() => {
            pressed.current.clear()
            if (!live)
              field.current?.scrollIntoView({
                block: 'center',
                behavior: 'instant',
              })
            game.toggleMatch()
          }}
          onBlur={() => {
            pressed.current.clear()
            game.steer({ x: 0, y: 0 })
          }}
          onKeyDown={(event) => {
            const dir = keys.get(event.key)
            if (!live || !dir) return
            event.preventDefault()
            event.stopPropagation()
            steer(dir, true)
          }}
          onKeyUp={(event) => {
            const dir = keys.get(event.key)
            if (dir) steer(dir, false)
          }}
        >
          <Icon aria-hidden="true" size={15} />
          {label}
        </button>
        <span className="sr-only" id="spera-help">
          First to {TO_WIN}. Move blue in the bottom half with the arrow keys or
          drag. Score in the top goal. Space pauses or resumes.
        </span>
      </div>
      <output className="sr-only" aria-live="polite">
        {hint}. Blue {score[0]}, red {score[1]}.
      </output>
    </>
  )
}
