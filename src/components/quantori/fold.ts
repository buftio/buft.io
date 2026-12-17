import { Float32BufferAttribute, PlaneGeometry } from 'three'

const rows = 64
const height = 0.6
const wrap = Math.PI * 2 - 0.04

/** Roll the printed sheet into the barrel. Each row is a chord of fixed length. */
export function stationery() {
  const geo = new PlaneGeometry(1, height, 1, rows).toNonIndexed()
  const { position, uv } = geo.attributes
  const colors = new Float32BufferAttribute(
    new Float32Array(position.count * 3),
    3,
  )
  geo.setAttribute('color', colors)
  function fold(amount: number) {
    const angle = amount * wrap
    const radius =
      angle > 0 ? height / (2 * rows * Math.sin(angle / (2 * rows))) : 0
    for (let i = 0; i < position.count; i++) {
      const v = uv.getY(i) - 0.5
      const a = v * angle
      const light = 0.7 + 0.3 * Math.cos(a)
      position.setY(i, angle ? Math.sin(a) * radius : v * height)
      position.setZ(i, (Math.cos(a) - 1) * radius + (amount * height) / wrap)
      colors.setXYZ(i, light, light, light)
    }
    position.needsUpdate = colors.needsUpdate = true
  }
  fold(0)
  return { geo, fold }
}
