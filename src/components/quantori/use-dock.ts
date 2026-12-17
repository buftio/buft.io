import { hasShortcutModifier } from '@/lib/keyboard'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react'
import { caught, isSolved, newDock, nextRound, step, turn } from './dock'
import { recordDiscovery } from './notebook'
import { tone } from './sound'
import { isPoke } from './poke'

export function useDock(active: boolean, reduced: boolean) {
  const [dock, setDock] = useState(newDock)
  const dragAngle = useRef<number | null>(null)
  const drag = useRef<{
    id: number
    x: number
    y: number
    scale: number
    tap: boolean
  } | null>(null)

  const rotate = useCallback((direction: number) => {
    if (drag.current) return
    setDock((d) => turn(d, d.angle + direction * step))
  }, [])

  useEffect(() => {
    if (!active || !dock.bound) return
    const pitch = [392, 494, 587][dock.round]
    const chime = setTimeout(
      () => {
        tone(
          [
            [0, pitch],
            [0.42, pitch],
          ],
          'sine',
          0.11,
        )
        tone(
          [
            [0, pitch * 1.5],
            [0.55, pitch * 1.5],
          ],
          'sine',
          0.065,
          0.08,
        )
      },
      reduced ? 0 : 320,
    )
    if (isSolved(dock)) {
      recordDiscovery(dock)
      return () => clearTimeout(chime)
    }
    const advance = setTimeout(() => setDock(nextRound), reduced ? 480 : 940)
    return () => {
      clearTimeout(chime)
      clearTimeout(advance)
    }
  }, [dock, active, reduced])

  useEffect(() => {
    if (!active) return
    function onKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        hasShortcutModifier(event) ||
        event.shiftKey ||
        (event.target instanceof Element &&
          event.target.closest(
            '.dialog-nav, input, textarea, [contenteditable]',
          ))
      )
        return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      rotate(event.key === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, rotate])

  function cancel(e: PointerEvent) {
    if (drag.current?.id !== e.pointerId) return
    drag.current = null
    dragAngle.current = null
  }
  function follow(e: PointerEvent) {
    const held = drag.current
    if (!held || held.id !== e.pointerId) return
    const dx = e.clientX - held.x
    if (dragAngle.current === null && Math.abs(dx) < 5) return
    const angle = dock.angle + dx * held.scale
    if (caught(dock.angle, angle)) {
      cancel(e)
      setDock((d) => turn(d, angle))
    } else dragAngle.current = angle
  }
  const handlers = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (dock.bound || drag.current || !e.isPrimary || e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        scale: 180 / Math.min(260, e.currentTarget.clientWidth * 0.52),
        tap: !isPoke(e.nativeEvent),
      }
      if (dock.hint && drag.current.tap) setDock((d) => ({ ...d, hint: false }))
    },
    onPointerMove: follow,
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
    onPointerUp(e: PointerEvent) {
      const held = drag.current
      if (!held || held.id !== e.pointerId) return
      follow(e)
      if (!drag.current) return
      const angle = dragAngle.current
      cancel(e)
      if (angle !== null) setDock((d) => turn(d, angle))
      else if (held.tap && Math.abs(e.clientY - held.y) < 8) {
        const dial = e.currentTarget.parentElement
          ?.querySelector('.q-turns')
          ?.getBoundingClientRect()
        rotate(
          dial &&
            e.clientX >= dial.left &&
            e.clientX < dial.left + dial.width / 2
            ? -1
            : 1,
        )
      }
    },
  }
  const hint = () => {
    if (!drag.current && !dock.bound) setDock((d) => ({ ...d, hint: !d.hint }))
  }
  return {
    dock,
    dragAngle,
    rotate,
    hint,
    handlers: active ? handlers : {},
    reset: () => setDock(newDock()),
  }
}
