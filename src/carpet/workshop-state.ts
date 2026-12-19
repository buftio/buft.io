import type { Carpet } from './design'

export const DURATION = 30
export const STAGGER = 0.08
export const ORDER_COOLDOWN_MS = DURATION * STAGGER * 1000
export const ARRIVAL_END = 1.14
export type Run = Carpet & { progress: number }
export type WorkshopClock = { progress: number; time: number; runs: Run[] }

export function remainingCooldown(createdAt: number, now: number) {
  return Math.max(
    0,
    Math.min(ORDER_COOLDOWN_MS, createdAt + ORDER_COOLDOWN_MS - now),
  )
}

export function spaceRuns(runs: Run[]) {
  let previous = Infinity
  return runs.map((rug) => {
    const progress = Math.min(rug.progress, previous - STAGGER)
    previous = progress
    return { ...rug, progress }
  })
}

export function nextDeparture(runs: Run[]) {
  return Math.min(0, (runs.at(-1)?.progress ?? STAGGER) - STAGGER)
}

export function moveRuns(runs: Run[], seconds: number) {
  const advanced = runs.map((rug) => ({
    ...rug,
    progress: rug.progress + seconds / DURATION,
  }))
  return {
    pending: advanced.filter((rug) => rug.progress < ARRIVAL_END),
    finished: advanced
      .filter((rug) => rug.progress >= ARRIVAL_END)
      .map(({ progress: _progress, ...rug }) => rug),
  }
}

export const stops = [
  { at: 0, name: 'On the loom' },
  { at: 0.23, name: 'Truck to the warehouse' },
  { at: 0.43, name: 'Invoice checked' },
  { at: 0.51, name: 'Express carpet flight' },
  { at: 0.69, name: 'A customer found their favorite' },
  { at: 0.85, name: 'On the way home' },
  { at: 0.95, name: 'At the door' },
  { at: 1, name: 'Flying to the party' },
] as const
export const stopAt = (progress: number) =>
  stops.findLastIndex((stop) => Math.max(0, progress) >= stop.at)

export function nextStop(progress: number, instant: boolean) {
  const stop = stops[stopAt(progress) + 1]?.at
  if (stop === undefined || (instant && stop >= 1)) return ARRIVAL_END
  return stop + (instant ? 0.005 : 0.025)
}

export function deliveryStep(delta: number, remaining: number) {
  if (remaining <= 0) return delta
  return Math.max(
    delta,
    Math.min(remaining, delta * (1 + Math.min(7, remaining * 6))),
  )
}
