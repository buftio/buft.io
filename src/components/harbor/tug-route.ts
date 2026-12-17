import type { OrthographicCamera, Vector3 } from 'three'

export const tugCount = 4
export const course = { width: 4.93, depth: 3.78, rate: 0.14 }
const { width, depth, rate } = course

export function heading(index: number, time: number) {
  return 1.95 - (index * 2 * Math.PI) / tugCount - time * rate
}

export function sail(point: Vector3, index: number, time: number) {
  const angle = heading(index, time)
  const x = Math.cos(angle)
  const z = Math.sin(angle)
  point.set(width * x, -0.28, depth * z)
  return Math.atan2(depth * x, width * z)
}

export function passingBoat(
  camera: OrthographicCamera,
  time: number,
  screen: Vector3,
  reduced: boolean,
) {
  const center = camera.view
    ? (-2 * camera.view.offsetX) / camera.view.fullWidth
    : 0
  let best = -Infinity
  let chosen = 0
  // Look ahead to the gap between flashes. Prefer the near side of the
  // harbor, with enough room for the second flash before the tug sails out.
  for (let i = 0; i < tugCount; i++) {
    sail(screen, i, time + (reduced ? 0 : 1.545))
    screen.y += 0.3
    screen.project(camera)
    const score = -19 * screen.z - 1.4 * Math.abs(screen.x - center)
    if (score > best) {
      best = score
      chosen = i
    }
  }
  return chosen
}
