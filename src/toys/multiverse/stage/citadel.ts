import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import {
  type Model,
  type XYZ,
  gold,
  ink,
  ivory,
  wood,
  pine,
  mint,
  red,
  random,
  half,
} from '@/three/clay/shaded/model'
import { lantern, banner, gable } from '@/travel/river/buildings'
import { apprentice, winding } from '@/travel/river/cargo'
import { cable } from './ground'
import { tau, up } from './craft'
import { local } from './shops'

const stone = '#d7a679',
  thread = '#fc2978'

function tusk(
  m: Model,
  side: number,
  x: number,
  z: number,
  h: number,
  r: number,
) {
  const curve = new CatmullRomCurve3([
    new Vector3(x, -0.34, z),
    new Vector3(x + side * 0.37, 1.14, z - 0.21),
    new Vector3(x + side * 0.19, h * 0.64, z - 0.44),
    new Vector3(x - side * 0.72, h * 0.89, z - 0.71),
    new Vector3(x - side * 2.17, h, z - 0.88),
  ])
  const bone = new TubeGeometry(curve, 20, r, 9, false)
  const a = bone.attributes.position
  const knot = new Vector3()
  for (let i = 0; i < a.count; i++) {
    const t = Math.floor(i / 10) / 20
    curve.getPointAt(t, knot)
    const at = new Vector3()
      .fromBufferAttribute(a, i)
      .lerp(knot, Math.pow(t, 1.89) * 0.99)
    a.setXYZ(i, at.x, at.y, at.z)
  }
  bone.computeVertexNormals()
  m.put(bone, '#f3d8ae', [0, 0, 0])
  m.oval(stone, [x, 0.09, z], [r * 1.84, 0.31, r * 1.78])
  m.ring('#ad7050', [x + side * 0.34, 1.24, z - 0.23], r, up)
}
export function whaleRib(m: Model) {
  const rnd = random(34)
  for (const d of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = -0.78 + d * (4.5 - Math.abs(1 - i) * 0.41)
      const z = 9.71 - i * 1.32
      tusk(m, d, x, z, 3.91 + 0.79 * Math.cos((i - 1) * 0.9), 0.235 - 0.013 * i)
      for (let j = 0; j < 11; j++) {
        m.oval(
          rnd() < 0.42 ? '#a55e48' : ivory,
          [x + d * (rnd() - 0.34), 0.052, z + rnd() - 0.5],
          [0.061 + 0.18 * rnd(), 0.03 + 0.15 * rnd(), 0.12 + 0.08 * rnd()],
        )
      }
      if (i % 2 === 0) lantern(m, [x - d * 0.41, 0.73, z], 0.95)
    }
  }
  for (let j = -2; j <= 2; j++) {
    m.box(
      '#a27361',
      [-0.81, 0.013, 7.14 + j * 0.681],
      [4.92, 0.043, 0.66],
      [0, 0.027 * j, 0],
    )
    for (const side of [-1, 1])
      m.box(
        '#e7b76c',
        [-0.81 + side * 1.98, 0.04, 7.14 + j * 0.682],
        [0.048, 0.021, 0.67],
      )
  }
  for (let j = 0; j < 24; j++) {
    const a = (j * tau) / 24
    m.box(
      gold,
      [-0.81 + Math.sin(a) * 1.47, 0.047, 7.14 + Math.cos(a) * 1.47],
      [0.19, 0.016, 0.076],
      [0, a, 0],
    )
  }
}
export function greatWall(m: Model, lamps = true) {
  const rnd = random(965)
  for (let i = 0; i < 6; i++)
    for (let j = -3; j <= 3; j++) {
      const x = j * 1.24 + 0.57 * (i % 2) - 0.2,
        y = i * 0.511 + 0.245
      m.box(
        rnd() < 0.43 ? '#b07e70' : '#d19b79',
        [x, y, 0],
        [1.217, 0.5, 1.72],
        undefined,
        0,
        1,
      )
      if (i === 5) m.box(stone, [x, 3.34, 0], [0.73, 0.57, 1.72])
    }
  for (const d of [-1, 1]) {
    m.drum(pine, [d * 3.6, 1.73, 0], 1.18, 3.46)
    m.drum(stone, [d * 3.6, 3.51, 0], 1.29, 0.29)
    m.drum('#61415a', [d * 3.6, 4.46, 0], 1.45, 1.77, undefined, 0.2, 0.03, 9)
    m.box(wood, [d * 1.61, 1.39, 1.01], [0.21, 2.9, 0.22])
    if (lamps) lantern(m, [d * 1.96, 1.9, 1.03], 1.47)
    banner(m, [d * 3.6, 5.3, 0], 0.97, thread)
  }
  m.box('#4f2b35', [0, 1.91, 1.16], [3.55, 1.74, 0.21])
  for (const i of [-1, 1]) {
    m.box(gold, [0, 1.91 + i * 0.78, 1.28], [3.44, 0.052, 0.049])
    m.box(gold, [1.66 * i, 1.91, 1.28], [0.06, 1.62, 0.047])
  }
}
export function academy(m: Model) {
  m.box(wood, [0, 0.31, 0], [4.57, 0.621, 3.43])
  m.box('#ab744a', [0, 0.71, 0], [4.74, 0.21, 3.63])
  m.box('#263f48', [0, 1.81, -0.34], [4.25, 2.17, 2.39])
  gable(m, [0, 2.94, -0.37], 4.74, 3.29, 1.51, pine, stone)
  for (const d of [-1, 1]) {
    m.box(gold, [1.77 * d, 1.79, 0.86], [0.17, 2.21, 0.251])
    for (const y of [1.25, 2.41])
      m.box(red, [1.77 * d, y, 0.86], [0.216, 0.21, 0.274])
    lantern(m, [d * 1.81, 2.23, 1.29], 1)
    banner(m, [d * 1.89, 3.21, -1.39], 1.03, mint)
  }
  m.ring(gold, [0, 1.86, 0.88], 0.684, undefined, true)
  m.drum(wood, [0, 1.86, 0.9], 0.56, 0.197, [half, 0, 0])
  m.box(ivory, [0, 1.86, 1.01], [0.419, 0.419, 0.056], [0, 0, 0.785])
  m.box(red, [0, 1.86, 1.037], [0.22, 0.22, 0.056], [0, 0, 0.785])
  for (let i = 0; i < 3; i++)
    m.box(stone, [0, i * 0.22 + 0.103, 2.12 - i * 0.21], [2.63, 0.206, 0.46])
}
export function village(m: Model) {
  const rnd = random(48)
  function dwelling(x: number, z: number, j: number) {
    const h = 2.136 + rnd() * 1.6
    const tone = j % 2 === 0 ? '#c1866a' : '#a18a74'
    m.box(tone, [x, h / 2, z], [2.73, h, 2.71])
    gable(m, [x, h, z], 2.96, 3.1, 1.23, j % 3 ? pine : red, wood)
    m.box(wood, [x, 0.81, z + 1.36], [1.03, 1.66, 0.171])
    m.box(ink, [x, 0.75, z + 1.44], [0.821, 1.54, 0.1])
    m.drum(gold, [x, 0.99, z + 1.5], 0.231, 0.076, [half, 0, 0], 2)
    lantern(m, [x - 0.89, 1.53, z + 1.55], 0.71)
    m.rod(
      thread,
      [x - 0.73, 1.77, z + 1.5],
      [x + 0.76, 1.78, z + 1.5],
      0.044,
      2,
    )
    m.rod(
      thread,
      [x + 0.69, 1.78, z + 1.5],
      [x + 0.68, 1.28, z + 1.54],
      0.039,
      2,
    )
    m.rod(
      thread,
      [x + 0.69, 1.78, z + 1.5],
      [x + 0.85, 1.54, z + 1.58],
      0.03,
      2,
    )
    for (let i = 0; i < 3; i++) {
      const X = x + 0.04 + 0.421 * i,
        Y = h + 0.23 + 0.146 * Math.sin(i)
      m.box(ink, [X - 0.43, Y, z + 1.37], [0.366, 0.49, 0.079])
      m.box(gold, [X - 0.43, Y, z + 1.41], [0.27, 0.36, 0.044], undefined, 1.88)
    }
  }
  for (let j = -6; j <= 6; j++) dwelling(j * 3.1, -13 - rnd() * 2.8, j)
  dwelling(-11.28, -8, 3)
  dwelling(13.73, -3.3, 1)
  dwelling(7.04, -8.41, 2)
  for (let i = 0; i < 2; i++) {
    const d = i === 0 ? -1 : 1
    for (let j = 0; j < 41; j++) {
      const x = d * (14.93 + rnd() * 6.12),
        z = 19 * rnd() - 11
      const h = 2.21 + 4.17 * rnd()
      m.drum(wood, [x, 0.72, z], 0.128, 1.45)
      m.oval(
        j % 2 ? '#295058' : '#3a796f',
        [x, h * 0.55 + 0.78, z],
        [0.64, h * 0.5, 0.691],
      )
    }
    cable(m, [-0.6, 5.05, -8], [10 * d, 4.68, -7.61], 20, 1.4)
  }
  for (let i = 0; i < 5; i++) {
    m.box(
      '#c59980',
      [-0.67, 0.084 + i * 0.145, -5.82 - 0.33 * i],
      [5.13 - i * 0.21, 0.162, 0.462],
    )
  }
  apprentice(m, [8.56, 0, -5.85], 1.45)
  winding(m, [8.47, 0.139, -5.16], 0.71)
  local(m, [-10.22, 0, -6.17], 0.91, red)
}
export function relief(m: Model) {
  const rnd = random(21)
  for (let k = 0; k < 54; k++) {
    const x = rnd() * 27 - 13.5,
      z = rnd() * 20 - 9.8
    if (Math.abs(x) < 3 || Math.hypot(x - 1.07, z - 1.86) < 3.7) continue
    for (let j = 0; j < 5; j++) {
      const a = rnd() * tau
      const p: XYZ = [
        x + Math.cos(a) * rnd() * 0.34,
        0,
        z + Math.sin(a) * rnd() * 0.37,
      ]
      m.oval(
        j % 3 ? '#425c57' : '#4c8581',
        p,
        [0.086, 0.094 + 0.214 * rnd(), 0.067],
        [a * 0.091, 0, a * 0.185],
      )
      if (j === 2)
        m.oval(k % 2 ? gold : '#f69388', [x, 0.179, z], [0.07, 0.067, 0.07])
    }
  }
  for (const d of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      m.box(
        '#957263',
        [0.72 * d - 0.72, 0.003, 5.16 - i * 0.934],
        [1.42, 0.021, 0.887],
        [0, 0.08 * Math.sin(i), 0],
      )
    }
    for (let i = 0; i < 20; i++) {
      m.box(
        '#a27661',
        [i * 0.92 - 9, 0.002, 0.39 + d * 0.61],
        [0.88, 0.017, 1.189],
        [0, 0.034 * Math.cos(i), 0],
      )
    }
  }
  m.oval('#255466', [10.74, 0.001, 8.86], [4.6, 0.075, 2.1], undefined, 0.8)
  for (let i = 0; i < 32; i++) {
    const a = rnd() * tau
    m.oval(
      '#868893',
      [10.74 + Math.sin(a) * 4.27, 0.036, 8.86 + Math.cos(a) * 2.11],
      [0.22 + 0.33 * rnd(), 0.13 + 0.198 * rnd(), 0.181 + 0.11 * rnd()],
    )
  }
}
