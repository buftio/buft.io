import type { LakeSky } from './sunset'

const key = 'buft.lake.assembled.v1'

// The first draw starts the clock, never the request. Late models get
// their own entrance without making the sky or the flowers wait for them.
export function assembly(sky: LakeSky) {
  let start = -1,
    land = -1,
    settled = false
  return (
    drawn: boolean,
    island: boolean,
    skip: boolean,
    finish: (done: boolean) => void,
    invalidate: () => void,
  ) => {
    if (settled) return
    const now = performance.now()
    if (start < 0) {
      try {
        if (sessionStorage.getItem(key)) skip = true
        else sessionStorage.setItem(key, '1')
      } catch {}
      const sun = document.querySelector('.dawn-sun')
      if (sun && !skip)
        sky.seed.value = Number(getComputedStyle(sun).scale) || 1
      start = now
    }
    if (skip) {
      sky.dawn.value = sky.arrival.value = 1
    } else if (drawn) {
      if (island && land < 0) land = Math.max(now, start + 310)
      sky.dawn.value = Math.min(1, (now - start) / 2540)
      if (land >= 0)
        sky.arrival.value = Math.min(1, Math.max(0, (now - land) / 1410))
    } else start = now

    if (sky.dawn.value === 1 && sky.arrival.value === 1) {
      settled = true
      finish(true)
    } else if (sky.dawn.value < 1 || island) invalidate()
  }
}
