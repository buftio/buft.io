import type { LakeSky } from './sunset'

export const assembledKey = 'buft.lake.assembled.v1'
const dawnMs = 2540
const firstRippleMs = 310
const entranceMs = 1410

// The first draw starts the clock, never the request. Late models get
// their own entrance without making the sky or the flowers wait for them.
export function assembly(sky: LakeSky) {
  let start = -1,
    land = -1,
    settled = false
  let sun: HTMLElement | null = null
  let seed = 0
  return (
    drawn: boolean,
    island: boolean,
    skip: boolean,
    onBloom: (done: boolean) => void,
    finish: (done: boolean) => void,
    invalidate: () => void,
  ) => {
    if (settled) return
    const now = performance.now()
    if (start < 0) {
      try {
        if (sessionStorage.getItem(assembledKey)) skip = true
        else sessionStorage.setItem(assembledKey, '1')
      } catch {}
      start = now
    }
    if (skip) {
      sky.dawn.value = sky.arrival.value = 1
    } else if (drawn) {
      if (!seed) {
        sun = document.querySelector('.dawn-sun')
        seed = sun ? Number(getComputedStyle(sun).scale) || 1 : 1
        if (sun) sun.style.transition = 'none'
        start = now
      }
      if (island && land < 0) land = Math.max(now, start + firstRippleMs)
      if (sky.dawn.value < 1) {
        sky.dawn.value = Math.min(1, (now - start) / dawnMs)
        if (sky.dawn.value === 1) onBloom(true)
      }
      if (land >= 0)
        sky.arrival.value = Math.min(1, Math.max(0, (now - land) / entranceMs))
    }

    // Drive both discs from one clock through the canvas crossfade.
    if (sun) {
      const scale = 1 - (1 - seed) * Math.max(0, 1 - sky.dawn.value * 3.1) ** 2
      sky.discScale.value = scale
      sun.style.scale = String(scale)
      if (scale === 1) sun = null
    }
    if (sky.dawn.value === 1 && sky.arrival.value === 1) {
      settled = true
      finish(true)
    } else if (sky.dawn.value < 1 || island) invalidate()
  }
}
