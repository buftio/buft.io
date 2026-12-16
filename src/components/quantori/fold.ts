import {
  MathUtils,
  Vector3,
  Float32BufferAttribute,
  BufferGeometry,
} from 'three'

type Corner = { x: number; y: number; u: number; v: number }
type Panel = { vertices: Corner[]; folds: boolean[] }

// Split the paper on each crease with the earlier folds closed, retaining
// its original coordinates for the printed side.
function crease(panels: Panel[], nx: number, ny: number, offset: number) {
  const distance = (a: Corner) => a.x * nx + a.y * ny - offset
  return panels.flatMap(({ vertices, folds }) => {
    return [false, true].flatMap((fold) => {
      const side: Corner[] = []
      for (let i = 0; i < vertices.length; i++) {
        const a = vertices[i]
        const b = vertices[(i + 1) % vertices.length]
        const da = distance(a),
          db = distance(b)
        if (fold ? da >= -1e-9 : da <= 1e-9) {
          side.push(
            fold ? { ...a, x: a.x - 2 * nx * da, y: a.y - 2 * ny * da } : a,
          )
        }
        if (da * db < -1e-9) {
          const k = da / (da - db)
          side.push({
            x: MathUtils.lerp(a.x, b.x, k),
            y: MathUtils.lerp(a.y, b.y, k),
            u: MathUtils.lerp(a.u, b.u, k),
            v: MathUtils.lerp(a.v, b.v, k),
          })
        }
      }
      return side.length < 3
        ? []
        : [{ vertices: side, folds: [...folds, fold] }]
    })
  })
}
const corner = (x: number, y: number) => ({ x, y, u: x, v: y })
const diagonal = (panels: Panel[], angle: number) =>
  crease(panels, Math.sin(angle), Math.cos(angle), Math.sin(angle) * 0.5)
const tuck = Math.PI / 4
const pleat = Math.PI / 8
const keel = 0.065
const sheet: Panel[] = [
  {
    vertices: [
      corner(-0.5, 0),
      corner(0.5, 0),
      corner(0.5, 0.3),
      corner(-0.5, 0.3),
    ],
    folds: [],
  },
]
const halves = crease(diagonal(diagonal(sheet, tuck), pleat), 0, 1, keel)
const panels = [-1, 1].flatMap((sign) =>
  halves.flatMap(({ vertices, folds }) => {
    const triangles = []
    for (let i = 1; i < vertices.length - 1; i++) {
      const triangle = [vertices[0], vertices[i], vertices[i + 1]]
      if (sign < 0) triangle.reverse()
      for (const { u, v } of triangle)
        triangles.push({ sign, u, v: v * sign, folds })
    }
    return triangles
  }),
)

const axes = [tuck, pleat].map((a) =>
  [-1, 1].map((s) => new Vector3(-Math.cos(a), s * Math.sin(a), 0)),
)
const long = new Vector3(1, 0, 0)
const { smootherstep: smooth } = MathUtils

export function stationery() {
  const geo = new BufferGeometry()
  const positions = new Float32BufferAttribute(
    new Float32Array(panels.length * 3),
    3,
  )
  const colors = new Float32BufferAttribute(
    new Float32Array(panels.length * 3),
    3,
  )
  geo.setAttribute('position', positions)
  geo.setAttribute('color', colors)
  geo.setAttribute(
    'uv',
    new Float32BufferAttribute(
      panels.flatMap(({ u, v }) => [u + 0.5, v / 0.6 + 0.5]),
      2,
    ),
  )
  const p = new Vector3()
  const a = new Vector3(),
    b = new Vector3(),
    n = new Vector3()
  function fold(t: number) {
    const tips = (Math.PI - 0.024) * smooth(t, 0, 0.36)
    const flaps = (Math.PI - 0.034) * smooth(t, 0.25, 0.66)
    const center = 1.22 * smooth(t, 0.54, 0.88)
    const wings = 1.12 * smooth(t, 0.69, 1)
    for (let i = 0; i < panels.length; i++) {
      const { u, v, sign, folds } = panels[i]
      const side = sign > 0 ? 1 : 0
      p.set(u - 0.5, v, 0)
      if (folds[0]) p.applyAxisAngle(axes[0][side], sign * tips)
      if (folds[1]) p.applyAxisAngle(axes[1][side], -sign * flaps)
      p.x += 0.5
      if (folds[2]) {
        p.y -= sign * keel
        p.applyAxisAngle(long, -sign * wings)
        p.y += sign * keel
      }
      p.applyAxisAngle(long, sign * center)
      positions.setXYZ(i, p.x, p.y, p.z)
      if (i % 3 === 2) {
        a.fromBufferAttribute(positions, i - 1).sub(p)
        b.fromBufferAttribute(positions, i - 2).sub(p)
        n.crossVectors(b, a).normalize()
        const light = 0.67 + 0.33 * n.z - 0.2 * n.y
        for (let j = i - 2; j <= i; j++)
          colors.setXYZ(j, light, light, 0.18 + 0.82 * light)
      }
    }
    positions.needsUpdate = colors.needsUpdate = true
  }
  fold(0)
  return { geo, fold }
}
