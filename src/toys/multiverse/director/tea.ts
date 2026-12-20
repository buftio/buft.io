import * as T from 'three'
import { random, type Model, type XYZ } from '@/three/clay/shaded/model'
import { up, tau } from '../stage/craft'

export function silverware(m: Model) {
  const gilt = '#ffd190',
    costume = '#ba6a32'
  m.rod(costume, [0, 0, 0.358], [0, 0, -0.097], 0.024)
  m.oval('#187d89', [0, 0.012, 0.284], [0.046, 0.019, 0.122])
  for (const k of [0.175, 0.24, 0.373]) m.ring(gilt, [0, 0, k], 0.034)
  m.oval(gilt, [0, -0.006, -0.11], [0.078, 0.017, 0.069])
  for (let i = -3; i <= 3; i += 2) {
    m.rod(gilt, [i * 0.021, 0, -0.108], [i * 0.022, 0.022, -0.244], 0.011)
    m.rod(gilt, [i * 0.022, 0.022, -0.244], [i * 0.022, 0.037, -0.298], 0.009)
  }
}
export function dessert(m: Model) {
  const rnd = random(463)
  const jam = '#b82140',
    cream = '#fff4d6',
    biscuit = '#ee9a51'
  m.drum('#104e61', [0, 0, 0], 0.59, 0.035, undefined, 0.27, 0.65, 80)
  m.drum(cream, [0, 0.026, 0], 0.619, 0.027, undefined, 0.09, 0.633, 80)
  m.put(
    new T.TorusGeometry(0.628, 0.015, 12, 96),
    '#ebb364',
    [0, 0.048, 0],
    undefined,
    up,
    0.7,
  )
  for (let i = 0; i < 38; i++) {
    const a = (tau * i) / 38
    m.oval(
      i % 2 ? '#187687' : '#ab3641',
      [0.553 * Math.sin(a), 0.04, 0.553 * Math.cos(a)],
      [0.025, 0.007, 0.025],
    )
  }
  const layers: [string, number][] = [
    [biscuit, 0.094],
    [cream, 0.028],
    [jam, 0.057],
    [cream, 0.045],
    ['#ffd995', 0.087],
    [cream, 0.057],
    ['#fff8df', 0.029],
  ]
  let h = 0.041
  const a = 0.31
  function turn(x: number, y: number, z: number): XYZ {
    return [
      x * Math.cos(a) + z * Math.sin(a),
      y,
      -x * Math.sin(a) + z * Math.cos(a),
    ]
  }
  for (const [color, height] of layers) {
    const w = color === jam ? 0.316 : 0.307
    const tri = new T.Shape()
    tri.moveTo(0.086, -0.426)
    tri.lineTo(-w, 0.173)
    tri.quadraticCurveTo(0.086, 0.39, w + 0.04, 0.195)
    tri.closePath()
    const cake = new T.ExtrudeGeometry(tri, {
      depth: height - 0.008,
      bevelSegments: 3,
      bevelSize: 0.006,
      bevelThickness: 0.005,
    })
    cake.rotateX(-Math.PI / 2).rotateY(a)
    m.put(cake, color, [0, h, 0])
    h += height
  }
  for (let k = 0; k < 5; k++) {
    m.oval(
      cream,
      turn(-0.249 + 0.132 * k, h + 0.034, -0.151 - 0.04 * Math.sin(0.8 * k)),
      [0.078, 0.07, 0.078],
    )
  }
  for (let k = 0; k < 6; k++) {
    const p = k / 6
    m.oval(
      '#ff9277',
      turn(-0.303 + 0.386 * p, 0.194, -0.173 + 0.6 * p),
      [0.032, 0.028, 0.032],
    )
  }
  for (const [x, z] of [
    [-0.026, -0.067],
    [0.17, -0.094],
  ]) {
    m.oval(
      '#e72c40',
      turn(x, h + 0.113, z),
      [0.113, 0.147, 0.124],
      [0.1, 0, -0.11],
    )
    for (let j = 0; j < 13; j++) {
      const theta = j * 2.399
      const v = -0.86 + j * 0.135
      const r = Math.sqrt(1 - v * v)
      m.oval(
        '#ffcf87',
        turn(
          x + 0.109 * Math.sin(theta) * r,
          h + 0.113 + 0.144 * v,
          z + 0.123 * r * Math.cos(theta),
        ),
        [0.009, 0.013, 0.009],
      )
    }
    m.oval(
      '#368261',
      turn(x - 0.038, h + 0.246, z),
      [0.095, 0.024, 0.051],
      [0.23, 0.24, -0.28],
    )
    m.oval(
      '#73a953',
      turn(x + 0.029, h + 0.254, z),
      [0.064, 0.024, 0.034],
      [-0.29, -0.37, 0.33],
    )
  }
  for (let j = 0; j < 54; j++) {
    const r = 0.42 + 0.12 * rnd(),
      v = (rnd() - 0.5) * 4.26
    m.oval(
      j % 5 ? biscuit : jam,
      turn(Math.sin(v) * r, 0.049, Math.cos(v) * r),
      [0.012, 0.009, 0.014],
    )
  }
}
