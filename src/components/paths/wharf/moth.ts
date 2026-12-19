import { BufferGeometry, Float32BufferAttribute, Group } from 'three'
import {
  Model,
  type Finish,
  type XYZ,
  gold,
  ivory,
} from '../../../three/clay/shaded/model'

const mulberry = '#4f2145'
type Wing = (u: number, v: number, depth?: number) => XYZ

// The two vanes share a root, but the hindwing trails each downstroke.
function membrane(
  m: Model,
  at: Wing,
  tint: string,
  edge: number,
  depth: number,
) {
  const steps = 22,
    rows = 8,
    points: number[] = [],
    faces: number[] = []
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= rows; j++) {
      const a = i * (rows + 1) + j
      points.push(
        ...at(
          0.006 + ((0.991 - edge) * i) / steps,
          edge * 0.6 + ((1 - edge * 1.2) * j) / rows,
          depth,
        ),
      )
      if (i && j)
        faces.push(a - rows - 2, a - 1, a, a - rows - 2, a, a - rows - 1)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(points, 3))
  g.setIndex(faces)
  g.computeVertexNormals()
  m.put(g, tint, [0, 0, 0], [1, 1, 1], [0, 0, 0], 0.24)
}

const fore: Wing = (u, v, h = 0) => {
  const a = Math.sqrt(1 - u * u)
  const x = 0.026 + u * (0.88 + 0.14 * v)
  const y = 0.075 + u * (0.28 + v * 0.21) + a * Math.sqrt(u) * (0.94 * v - 0.6)
  return [x, y, 0.135 * Math.sin(u * Math.PI) + 0.048 * v - 0.15 * u * v + h]
}
const aft: Wing = (u, v, h = 0) => {
  const a = Math.sqrt(1 - u * u) * Math.sqrt(u)
  const x = 0.056 + 0.567 * u + 0.81 * a * (v - 0.46) - 0.205 * u ** 5
  const y = -0.02 - u * 0.735 + a * (v - 0.42) * 0.44
  return [x, y, -0.09 + 0.07 * Math.sin(4 * u) + 0.06 * v + 0.36 * u ** 4 + h]
}

function wing(finish: Finish, up: boolean) {
  const m = new Model(finish),
    at = up ? fore : aft
  membrane(m, at, mulberry, 0, 0)
  membrane(m, at, up ? '#207a73' : '#155074', 0.045, 0.013)
  membrane(m, at, up ? '#b5ffdf' : '#45c2a4', 0.106, 0.024)
  for (const b of [0.1, 0.25, 0.5, 0.75, 0.93]) {
    let v = at(0.09, b, 0.03)
    for (let i = 1; i <= 7; i++) {
      const t = i * 0.12
      const next = at(0.09 + t, b + 0.07 * Math.sin(4 * t), 0.03)
      m.rod(b === 0.93 ? gold : '#509989', v, next, 0.006)
      v = next
    }
  }
  const [x, y, z] = at(up ? 0.56 : 0.39, up ? 0.56 : 0.53, 0.035)
  const size = up ? 0.13 : 0.081
  for (const [i, c] of [mulberry, '#ffc465', '#512c49', '#fffbe1'].entries()) {
    const r = size * [1, 0.77, 0.53, 0.22][i]
    m.oval(
      c,
      [x - (i === 3 ? 0.024 : 0), y + (i === 3 ? 0.017 : 0), z + i * 0.013],
      [r, r * 0.88, 0.04],
    )
  }
  for (let i = 0; i < 4; i++) {
    m.oval(
      '#fff8ba',
      at((up ? 0.68 : 0.49) + 0.063 * i, 0.2 + 0.15 * i, 0.044),
      [0.018, 0.019, 0.019],
    )
  }
  return m.group()
}

export function silkmoth(finish: Finish) {
  const body = new Model(finish)
  body.oval(mulberry, [0, -0.082, 0.047], [0.083, 0.32, 0.084])
  for (let j = 0; j < 4; j++) {
    const w = 0.073 - 0.009 * j
    body.oval(
      j === 3 ? '#eee89b' : '#df9041',
      [0, -0.083 - j * 0.074, 0.091],
      [w, 0.052, w],
    )
  }
  body.oval('#fff5c7', [0, 0.084, 0.114], [0.109, 0.143, 0.13])
  body.oval('#d89649', [0, 0.211, 0.107], [0.086, 0.091, 0.096])
  for (const s of [-1, 1]) {
    body.oval(mulberry, [s * 0.062, 0.232, 0.174], [0.04, 0.054, 0.036])
    body.oval(ivory, [s * 0.065, 0.25, 0.208], [0.017, 0.016, 0.009])
    for (let i = 0; i < 8; i++) {
      const arc = (j: number): XYZ => [
        s * (0.025 + j * 0.013 + 0.0019 * j * j),
        0.26 + 0.047 * j - 0.002 * j * j,
        0.1 + 0.015 * j,
      ]
      body.rod(mulberry, arc(i), arc(i + 1), 0.012)
      if (i === 7)
        body.oval(gold, arc(8), [0.03, 0.044, 0.026], [0, 0, -s * 0.9])
    }
  }
  const root = body.group(),
    vanes: Group[] = []
  for (const up of [true, false]) {
    const right = wing(finish, up),
      left = right.clone()
    left.scale.x = -1
    root.add(right, left)
    vanes.push(right, left)
  }
  function fold(angle: number, trail = angle * 0.83) {
    vanes[0].rotation.y = -angle
    vanes[1].rotation.y = angle
    vanes[2].rotation.y = -trail
    vanes[3].rotation.y = trail
  }
  fold(0.26)
  return { root, fold }
}
