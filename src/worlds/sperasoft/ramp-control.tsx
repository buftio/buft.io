import { hasShortcutModifier } from '@/lib/keyboard'
import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import { useVisibleMotion } from '../../components/use-visible-motion'
import { ChevronsUp, StepForward } from 'lucide-react'
import { INITIAL_LIFT, LIP, nextSetting, rail } from './course'
import { worldPercent, type SceneState } from './types'
import { clamp } from './game'
import type { useGame } from './use-game'

type Game = ReturnType<typeof useGame>

export function RampControl({
  game,
  world,
}: {
  game: Game
  world: RefObject<HTMLDivElement | null>
}) {
  const drag = useRef<{
    y: number
    base: number
    pointer: number
    lift: number
    travel: number
    scale: number
  } | null>(null)
  const { lift, jump, missed } = game.scene
  const handle = useRef<HTMLButtonElement>(null)
  useVisibleMotion(handle, jump === 'waiting')
  const grip = rail(LIP, lift)
  function move(e: PointerEvent) {
    const press = drag.current
    if (!press || press.pointer !== e.pointerId) return
    const delta = press.y - e.clientY
    press.travel = Math.max(press.travel, Math.abs(delta))
    press.lift = press.base + delta / press.scale
    if (press.travel > 3) game.adjust(press.lift)
  }
  function cancel(e: PointerEvent) {
    if (drag.current?.pointer !== e.pointerId) return
    game.reset(drag.current.base)
    drag.current = null
  }
  const busy = jump === 'rolling' || jump === 'delivered'
  return (
    <button
      type="button"
      ref={handle}
      className="spera-ramp"
      data-lifting={jump === 'adjusting' || undefined}
      aria-label={
        missed
          ? 'A little higher. Lift the ramp and release the ball'
          : 'Lift the ramp and release the ball'
      }
      aria-describedby="spera-ramp-help"
      aria-disabled={busy}
      tabIndex={jump === 'delivered' ? -1 : undefined}
      style={{ top: worldPercent(grip.y + 2.45) + '%', left: LIP + '%' }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || drag.current || busy) return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = {
          pointer: e.pointerId,
          y: e.clientY,
          base: lift,
          lift,
          travel: 0,
          scale: Math.max(8, (world.current?.clientWidth ?? 0) / 100),
        }
        game.adjust(lift)
      }}
      onPointerMove={move}
      onPointerUp={(e) => {
        if (!drag.current || drag.current.pointer !== e.pointerId) return
        move(e)
        const { lift: height, travel } = drag.current
        drag.current = null
        game.release(travel > 3 ? height : nextSetting(lift))
      }}
      onLostPointerCapture={cancel}
      onPointerCancel={cancel}
      onKeyDown={(event) => {
        if (busy || drag.current || hasShortcutModifier(event)) return
        const sign = (
          { ArrowUp: 1, ArrowDown: -1, ArrowLeft: -1, ArrowRight: 1 } as Record<
            string,
            number
          >
        )[event.key]
        if (sign) {
          event.preventDefault()
          game.adjust(lift + sign * 1.2)
        } else if (event.key === 'Escape' && jump === 'adjusting') {
          event.preventDefault()
          event.stopPropagation()
          game.reset(INITIAL_LIFT)
        }
      }}
      onClick={(e) => {
        if (!busy && e.detail === 0)
          game.release(jump === 'adjusting' ? lift : nextSetting(lift))
      }}
    >
      <span className="spera-handle">
        <ChevronsUp size={20} aria-hidden />
      </span>
      <span className="spera-pull">
        {missed ? 'A little higher' : 'Lift the ramp'}
      </span>
      <span id="spera-ramp-help" className="sr-only">
        Adjust with the up and down arrows. Enter sends the ball down the slope.
        Escape resets the ramp.
      </span>
    </button>
  )
}

export function TrackBall({ game, full }: { game: Game; full: boolean }) {
  const { scene } = game
  const dot = useRef<HTMLSpanElement>(null)
  const ball = scene.balls[0]
  const delivered = scene.jump === 'delivered'
  const active =
    !scene.reduced && !full && (scene.jump === 'rolling' || delivered)
  const finished = useRef(false)
  useEffect(() => {
    if (!game.arrived) return
    const world = dot.current?.parentElement
    if (!world) return
    if (
      world.querySelector('.spera-ramp') === document.activeElement ||
      finished.current
    ) {
      world
        .querySelector<HTMLButtonElement>('.spera-match button')
        ?.focus({ preventScroll: true })
      finished.current = false
    }
  }, [game.arrived])
  useEffect(() => {
    const marker = dot.current
    const dialog = marker?.closest('dialog')
    if (!active || !dialog || !marker || marker.hasAttribute('data-arrived'))
      return
    let frame = 0,
      last = performance.now(),
      since = 0
    const stop = () => cancelAnimationFrame(frame)
    function step(now: number) {
      if (!marker || !dialog) return
      const elapsed = clamp(now - last, 0, 48)
      last = now
      if (marker.hasAttribute('data-arrived')) since += elapsed
      if (since > 800) return
      if (marker.hasAttribute('data-follow')) {
        const gap =
          marker.getBoundingClientRect().top -
          dialog.getBoundingClientRect().top -
          dialog.clientHeight * 0.52
        if (Math.abs(gap) > 1)
          dialog.scrollTop += gap * (1 - Math.exp(-elapsed / 160))
      }
      frame = requestAnimationFrame(step)
    }
    dialog.addEventListener('pointerdown', stop)
    dialog.addEventListener('keydown', stop)
    dialog.addEventListener('wheel', stop, { passive: true })
    frame = requestAnimationFrame(step)
    return () => {
      stop()
      dialog.removeEventListener('pointerdown', stop)
      dialog.removeEventListener('keydown', stop)
      dialog.removeEventListener('wheel', stop)
    }
  }, [active])
  return (
    <>
      <span
        ref={dot}
        className="spera-follow"
        aria-hidden
        data-follow={delivered || undefined}
        data-arrived={game.arrived || undefined}
        style={{ top: worldPercent(trackingPoint(scene)) + '%' }}
      />
      {delivered && !game.arrived && ball && scene.reduced && (
        <button
          className="spera-advance"
          aria-label="Advance footballs"
          type="button"
          style={{
            top: worldPercent(ball.y) + '%',
            left: clamp(ball.x, 12, 88) + '%',
          }}
          onClick={(event) => {
            finished.current = event.detail === 0
            game.advance()
            requestAnimationFrame(() =>
              dot.current?.scrollIntoView({
                block: 'center',
                behavior: 'instant',
              }),
            )
          }}
        >
          <span>
            <StepForward size={15} aria-hidden />
          </span>
        </button>
      )}
    </>
  )
}
function trackingPoint(s: SceneState) {
  if (s.arrivedAt !== null) return 230
  return Math.min(230, s.balls[0]?.y ?? 60)
}
