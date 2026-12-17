import { MathUtils, Vector3 } from 'three'
import { sites, toWorld } from './map'

export const FLIGHT = 5.98
export const ascent = (t: number) => Math.max(0, t - 0.7) ** 2 * 2.64
export const flightMix = (age: number) =>
  MathUtils.smootherstep(age, 0, 1.36) *
  (1 - MathUtils.smootherstep(age, 3.78, FLIGHT))

const { x, y, w, h } = sites.rocket
export const [padX, padZ] = toWorld(x + (w - 1) / 2, y + (h - 1) / 2)
const eye = new Vector3()
const look = new Vector3()

export function followRocket(
  age: number,
  tall: boolean,
  aspect: number,
  goal: Vector3,
  target: Vector3,
) {
  const mix = flightMix(age)
  if (!mix) return 0
  const orbit = MathUtils.smootherstep(age, 0.5, 3.8)
  const azimuth = (tall ? Math.PI / 2 : 0) - 0.47 + 0.55 * orbit
  const elevation = 0.48 - 0.57 * MathUtils.smootherstep(age, 1.03, 3.22)
  const distance = Math.max(6.88, 3.4 / aspect) + 0.78 * orbit
  const level = 1.24 + ascent(Math.min(3.26, age))
  look.set(padX, level, padZ)
  eye
    .setFromSphericalCoords(distance, Math.PI / 2 - elevation, azimuth)
    .add(look)
  goal.lerp(eye, mix)
  target.lerp(look, mix)
  return mix
}
