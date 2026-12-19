import { hasShortcutModifier } from '@/lib/keyboard'
import { useEffect, type RefObject } from 'react'
import type { WorldTravel } from '../travel/world-travel'

const STEP = 60
const COOLDOWN = 450
const PAUSE = 150

const current = () => Math.round(window.scrollY / window.innerHeight) - 1

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))

/** One wheel gesture (until a pause or a turn) or arrow press moves exactly one project; touch and page keys stay native. */
export function useGardenInput(
  navigate: (index: number) => void,
  open: (index: number) => void,
  enabled: boolean,
  travel: RefObject<WorldTravel>,
) {
  useEffect(() => {
    if (!enabled) return
    let sum = 0
    let last = { time: 0, delta: 0 }
    let lockedAt = -Infinity
    let moved = false

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))
        return
      event.preventDefault()
      const delta =
        event.deltaY *
        [1, STEP, window.innerHeight][event.deltaMode as 0 | 1 | 2]
      const gap = event.timeStamp - last.time
      if (gap > PAUSE || Math.sign(delta) !== Math.sign(last.delta)) {
        moved = false
        sum = 0
      }
      last = { time: event.timeStamp, delta }
      if (moved || event.timeStamp - lockedAt < COOLDOWN) return
      sum += delta
      if (Math.abs(sum) < STEP) return
      navigate(current() + Math.sign(sum))
      sum = 0
      moved = true
      lockedAt = event.timeStamp
    }

    const onKey = (event: KeyboardEvent) => {
      if (hasShortcutModifier(event) || event.shiftKey) return
      if (event.defaultPrevented || isTyping(event.target)) return
      const focused =
        event.target instanceof HTMLElement
          ? event.target.closest<HTMLAnchorElement>('.project-nav a')
          : null
      const index = focused
        ? Array.from(document.querySelectorAll('.project-nav a')).indexOf(
            focused,
          ) - 1
        : current()
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          navigate(index + 1)
          break
        case 'ArrowLeft':
        case 'ArrowUp':
          navigate(index - 1)
          break
        case 'Enter':
          if (event.target !== document.body || event.repeat) return
          open(Math.max(0, index))
          break
        case 'Escape':
          if (travel.current.cancelDeparture()) break
          if (index < 0) return
          navigate(-1)
          break
        default:
          return
      }
      event.preventDefault()
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
    }
  }, [navigate, open, enabled, travel])
}
