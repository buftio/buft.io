import type { Ripples } from '../ripples'
import { poseAt, poseStride } from './state.ts'

// A lotus rides the long undulations in waveAt. Shorter ripples lift one
// rim before the other, with a smaller response than a free drop of water.
export function floatLotus(
  pose: Float32Array,
  index: number,
  x: number,
  z: number,
  time: number,
  lake: Ripples,
) {
  const a = 6 * x - 12 * z + time * 1.5 + Math.sin(x * 4)
  const b = 14 * x + 7 * z - time
  const along = Math.cos(a) * 0.038
  const across = Math.cos(b) * 0.024
  let lift = 0.017 * (Math.sin(a) + 0.5 * Math.sin(b))
  let pitch = -along + 0.5 * across
  let roll = 0.5 * along + across
  const waves = lake.waves
  for (let i = 0; i < lake.count * 4; i += 4) {
    const dx = x - waves[i]
    const dz = z - waves[i + 1]
    const r = Math.sqrt(dx * dx + dz * dz)
    const d = r - waves[i + 2]
    if (d < -1.4 || d > 0.56) continue
    const energy = waves[i + 3] * Math.exp(-(d > 0 ? 20 : 3) * d * d)
    lift += 0.078 * energy * Math.cos(6 * d)
    const tilt = (-0.29 * energy * Math.sin(6 * d)) / Math.max(0.25, r)
    pitch += dz * tilt
    roll += dx * tilt
  }
  const at = index * poseStride
  pose[at + poseAt.pitch] = -Math.max(-0.16, Math.min(0.16, pitch))
  pose[at + poseAt.lift] = Math.max(-0.04, Math.min(0.075, lift))
  pose[at + poseAt.roll] = Math.max(-0.16, Math.min(0.16, roll))
}
