import { Vector3 } from 'three'

type Size = { width: number; height: number }

export function aboveWords({ width, height }: Size) {
  return (width < 700 || width / height <= 0.94) && height > 500
}

export function arrivalAngle(size: Size) {
  if (aboveWords(size)) return 0.31
  return Math.max(0, Math.min(0.33, 0.65 * (1.58 - size.width / size.height)))
}

export function shortScreen({ height }: Size) {
  return Math.max(0, Math.min(1, (800 - height) / 200))
}

// The painted shoreline has to sit behind the farthest petals, even when the
// portrait camera tilts down to leave space for the title.
export function shoreRise(size: Size, home: number) {
  if (!aboveWords(size)) return 0
  const short = shortScreen(size)
  return 0.114 + 0.087 * short ** 2 * home + (0.042 + 0.05 * short) * (1 - home)
}

const up = new Vector3(0, 1, 0)

export function approachLotus(
  eye: Vector3,
  flower: Vector3,
  direction: Vector3,
  angle: number,
  aspect: number,
  t: number,
) {
  const farBank = Math.max(0, -Math.cos(angle))
  const start = Math.atan2(eye.x, eye.z)
  const across = Math.cos(start - angle) < 0
  const right = across ? Math.sin(start - angle) > 0 : flower.x > 0
  const face = angle + (right ? 1 : -1) * (0.8 + 0.35 * farBank ** 4)
  const distance = Math.max(4.58, 3.92 / aspect)
  const x = flower.x + Math.sin(face) * distance
  const z = flower.z + Math.cos(face) * distance
  const azimuth = Math.atan2(flower.x - eye.x, flower.z - eye.z)
  const turn = Math.atan2(x, z) - start
  const bearing = start + t * Math.atan2(Math.sin(turn), Math.cos(turn))
  const radius = (1 - t) * Math.hypot(eye.x, eye.z) + t * Math.hypot(x, z)
  eye.set(
    radius * Math.sin(bearing),
    (1 - t) * eye.y + t * (flower.y + distance * 0.127),
    radius * Math.cos(bearing),
  )
  direction.applyAxisAngle(
    up,
    Math.atan2(flower.x - eye.x, flower.z - eye.z) - azimuth,
  )
  return face
}
