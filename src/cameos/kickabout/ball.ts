import { Color, Float32BufferAttribute, IcosahedronGeometry } from 'three'
export function stitchedBall(radius: number, gold = false) {
  const shape = new IcosahedronGeometry(radius, 2)
  const count = shape.getAttribute('position').count
  const colors = new Float32BufferAttribute(new Float32Array(count * 3), 3)
  const ink = new Color(gold ? '#632431' : '#211c32')
  const leather = new Color(gold ? '#ffcf39' : '#fff9e7')
  // Each face splits into nine triangles. Five neighboring corners form one pentagon.
  for (let i = 0; i < count; i += 3) {
    const triangle = (i / 3) % 9
    const patch = triangle === 0 || triangle === 4 || triangle === 8
    const { r, g, b } = patch ? ink : leather
    for (let k = 0; k < 3; k++) colors.setXYZ(i + k, r, g, b)
  }
  shape.setAttribute('color', colors)
  return shape.rotateX(0.55)
}

// From the apex to the first impact and two shorter bounces.
export function landingHeight(t: number) {
  if (t < 0.55) return 1 - (t / 0.55) ** 2
  if (t >= 1) return 0
  const u = t < 0.86 ? (t - 0.55) / 0.31 : (t - 0.86) / 0.14
  return (t < 0.86 ? 0.08 : 0.016) * 4 * u * (1 - u)
}
