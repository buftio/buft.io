import { bottles } from './projection'
import type { Celebration } from './use-lab'

export const ARRIVAL = 660
export const RIPPLE = 84

export function bottleTime(event: NonNullable<Celebration>, index: number) {
  const delay =
    event.task === bottles.length - 1 ? (event.task - index) * RIPPLE : 0
  return event.task === index || delay > 0
    ? event.started + ARRIVAL + delay
    : null
}

export function rebound(elapsed: number, duration: number) {
  const t = Math.min(1, Math.max(0, elapsed / duration))
  return 4 * t * (1 - t)
}
