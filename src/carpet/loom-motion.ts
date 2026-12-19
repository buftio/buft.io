import { MathUtils } from 'three'
import type { Run } from './workshop-state'

const { clamp, smootherstep: ease } = MathUtils
export const pickup = 0.207
export const rollStart = 0.179
export const head = 0.728
export const apron = 1.085
export const rugWidth = 1.24
export const rugLength = 1.83
export const drumRadius = 0.096
export const bundleRadius = 0.14

// Orders can be placed faster than a loom cycle. The next rug can start only
// once the previous one has been picked up. Its reserved truck still leaves on time.
export function loomSlot(queue: Run[]) {
  const index = queue.findIndex(
    (run) => run.progress >= 0 && run.progress < pickup,
  )
  const rug = queue[index]
  const previous = queue[index - 1]
  const start = previous
    ? Math.max(0, pickup - (previous.progress - rug.progress))
    : 0
  return { rug, start }
}

export function loomPose(progress: number, start: number) {
  const phase = clamp((progress - start) / (rollStart - start), 0, 1)
  const passes = Math.max(6, Math.round((15 * (rollStart - start)) / rollStart))
  const cycle = clamp((phase - 0.033) / 0.907, 0, 1) * passes
  const row = Math.min(passes - 1, Math.floor(cycle))
  const beat = cycle - row
  const crossing = ease(beat, 0.04, 0.66)
  const packing = ease(beat, 0.6, 0.81) - ease(beat, 0.815, 1)
  const ran = ease(beat, 0.72, 0.994)
  const sign = row % 2 ? -1 : 1
  const wound = ease(progress, rollStart, pickup)
  const focus = ease(phase, 0, 0.2) - ease(phase, 0.765, 1)
  return {
    follow: phase,
    threading: crossing > 0 && beat < 0.815,
    crossing,
    packing,
    sign,
    shed: sign * (ease(beat, 0, 0.2) - ease(beat, 0.535, 0.71)),
    shuttle:
      sign *
      (2 * crossing - 1) *
      0.795 *
      (ease(phase, 0, 0.033) - ease(phase, 0.94, 1)),
    woven: (row + ran) / passes,
    yarn: (row + 0.5) / passes,
    wound,
    focus,
  }
}
export type LoomPose = ReturnType<typeof loomPose>
