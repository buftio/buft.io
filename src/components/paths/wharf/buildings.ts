import {
  ExtrudeGeometry,
  Shape,
  Euler,
  Vector3,
  SphereGeometry,
  TorusGeometry,
} from 'three'
import {
  Model,
  type XYZ,
  ink,
  wood,
  shadow,
  copper,
  ivory,
  gold,
  pine,
  red,
  half,
  zero,
} from '../../../three/clay/shaded/model'
import { cat, runner, flask, fruitCrate, pig, ball, winding } from './cargo'
import type { RugDesign } from '../../marketdata/design'

const honey = '#ffc16c',
  iron = '#294358'
export function lantern(m: Model, [x, y, z]: XYZ, s = 1) {
  m.drum(ink, [x, y, z], 0.165 * s, 0.41 * s)
  m.drum('#ffda72', [x, y, z], 0.174 * s, 0.297 * s, zero, 2)
  for (const k of [-1, 1])
    m.rod(
      wood,
      [x + k * 0.118 * s, y - 0.17 * s, z + 0.11 * s],
      [x + k * 0.118 * s, y + 0.16 * s, z + 0.11 * s],
      0.012 * s,
    )
  m.drum(
    iron,
    [x, y + 0.257 * s, z],
    0.236 * s,
    0.137 * s,
    zero,
    0.36,
    0.072 * s,
    6,
  )
  m.oval(
    gold,
    [x, y + 0.35 * s, z],
    [0.056 * s, 0.074 * s, 0.056 * s],
    zero,
    0.54,
  )
  m.glow([x, y, z + 0.18 * s], s * 1.09, '#ff9131')
}

export function banner(m: Model, [x, y, z]: XYZ, s: number, color: string) {
  m.rod(gold, [x, y, z], [x, y + s, z], 0.025 * s, 0.54)
  m.oval(ivory, [x, y + s, z], [0.05 * s, 0.05 * s, 0.05 * s])
  for (let i = 0; i < 6; i++) {
    m.box(
      color,
      [
        x + s * (0.064 + i * 0.114),
        y + s * (0.75 + 0.043 * Math.cos(i * 1.2)),
        z + 0.066 * s * Math.sin(i),
      ],
      [s * 0.132, s * (0.284 - i * 0.022), 0.06 * s],
      [0, 0.2 * Math.cos(i), -0.11],
    )
  }
}

function pane(
  m: Model,
  [x, y, z]: XYZ,
  w: number,
  h: number,
  side = 0,
  open = false,
) {
  const yaw = side * half
  const add = (
    color: string,
    dx: number,
    dy: number,
    dz: number,
    width: number,
    height: number,
    d: number,
    shine = 0,
  ) => {
    // Divide the broad shop windows at their centre mullion. Each half
    // stays with its own wall when the counter drops out of the way.
    if (open) {
      for (const s of [-1, 1]) {
        const lo = Math.max(0, dx * s - width / 2),
          hi = dx * s + width / 2
        if (hi <= lo) continue
        m.part(s < 0 ? 'west' : 'east')
        m.box(
          color,
          [x + s * (lo + hi) * 0.5, y + dy, z + dz],
          [hi - lo, height, d],
          zero,
          shine,
          0,
        )
      }
      return
    }
    m.box(
      color,
      [
        x + dx * Math.cos(yaw) + dz * Math.sin(yaw),
        y + dy,
        z + dz * Math.cos(yaw) - dx * Math.sin(yaw),
      ],
      [width, height, d],
      [0, yaw, 0],
      shine,
      0,
    )
  }
  add(shadow, 0, 0, 0, w + 0.16, h + 0.19, 0.12)
  add(honey, 0, 0, 0.06, w, h, 0.036, 2)
  add('#ffda8c', 0, -h * 0.15, 0.086, w, h * 0.66, 0.014, 2)
  if (!open) {
    add(wood, 0, 0, 0.102, 0.052, h, 0.04)
    add(wood, 0, h * 0.16, 0.102, w, 0.056, 0.04)
  } else {
    for (const k of [-1, 0, 1])
      add(wood, k * w * 0.367, 0, 0.117, k ? 0.052 : 0.085, h, 0.05)
  }
  add('#efaa6e', 0, -h * 0.5 - 0.073, 0.078, w + 0.38, 0.124, 0.24)
  if (open) {
    for (const s of [-1, 1]) {
      m.part(s < 0 ? 'west' : 'east')
      m.glow([x + s * w * 0.235, y - 0.12, z + 0.27], w * 0.376, '#f07928')
    }
  } else m.glow([x, y - 0.12, z + 0.27], w * 0.53, '#f07928')
}

function hut(m: Model, wall: string, w: number, h: number, d: number) {
  m.box(shadow, [0, 0.74, -0.23], [w + 0.14, 0.28, d + 0.12])
  for (const s of [-1, 1]) {
    m.part(s < 0 ? 'west' : 'east')
    m.box(
      wall,
      [s * (w * 0.25 + 0.013), 0.74 + h * 0.5, -0.23],
      [w * 0.5 - 0.026, h, d],
      zero,
      0,
      0,
    )
    // Warm timber edges appear when the house swings open.
    for (let i = -2; i <= 2; i++)
      m.box(
        i % 2 ? wood : '#ad6043',
        [s * 0.023, 0.74 + h * 0.5, -0.23 + i * d * 0.2],
        [0.025, h, d * 0.199],
        zero,
        0.09,
        0,
      )
    for (const v of [-1, 1])
      m.box(
        '#f3b764',
        [s * 0.014, 0.74 + h * (0.5 + 0.32 * v), -0.23],
        [0.027, 0.083, d * 0.98],
        zero,
        0.45,
        0,
      )
    for (const k of [-1, 1])
      m.box(
        wood,
        [s * w * 0.5, 0.7 + h * 0.5, -0.23 + k * d * 0.495],
        [0.163, h + 0.17, 0.17],
      )
    pane(m, [s * w * 0.5, 0.74 + h * 0.58, -0.24], d * 0.5, h * 0.42, s)
    m.box(wood, [s * w * 0.5, 1.05, -0.23], [0.145, 0.112, d])
  }
  m.part('pier')
  m.box('#eeb267', [0, 1.03, d * 0.5 - 0.2], [w + 0.13, 0.11, 0.104])
  m.part('roof')
  m.box('#eeb267', [0, 0.7 + h, d * 0.5 - 0.2], [w + 0.13, 0.11, 0.104])
}

export function gable(
  m: Model,
  center: XYZ,
  w: number,
  d: number,
  h: number,
  tiles: string,
  ridge: string,
) {
  const [x, y, z] = center
  const angle = Math.atan2(h, w * 0.5)
  const sh = new Shape()
  sh.moveTo(-0.5, 0)
  sh.lineTo(0.5, 0)
  sh.lineTo(0, 1)
  sh.closePath()
  m.put(
    new ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }),
    wood,
    [x, y, z - d * 0.48],
    [w * 0.939, h * 0.98, d * 0.96],
  )
  const l = Math.hypot(h, w * 0.5)
  for (const s of [-1, 1]) {
    const r: XYZ = [0, 0, -angle * s]
    const top: XYZ = [x + w * 0.25 * s, y + h * 0.5, z]
    m.box(tiles, top, [l + 0.12, 0.25, d + 0.15], r, 0.18)
    for (let j = -4; j <= 4; j++)
      m.box(
        tiles,
        [top[0], top[1] + 0.076, z + (d * j) / 8],
        [l + 0.12, 0.146, 0.084],
        r,
        0.25,
      )
    m.box(
      ridge,
      [top[0], top[1] - 0.03, z + d / 2 + 0.103],
      [l + 0.12, 0.18, 0.098],
      r,
      0.4,
    )
    m.box(
      shadow,
      [top[0], top[1] - 0.157, z + d / 2 + 0.069],
      [l + 0.15, 0.165, 0.09],
      r,
    )
  }
  m.rod(
    ridge,
    [x, y + h + 0.043, z - d * 0.5],
    [x, y + h + 0.043, z + d * 0.5 + 0.167],
    0.118,
    0.42,
  )
}

function canopy(m: Model, [x, y, z]: XYZ, w: number, sail: string) {
  const r = w / 11
  for (let i = -5; i <= 5; i++) {
    const c = i % 2 ? sail : ivory
    m.box(c, [x + i * r, y, z], [r + 0.008, 0.15, 0.84], [0.48, 0, 0])
    m.oval(c, [x + i * r, y - 0.219, z + 0.345], [0.505 * r, 0.183, 0.089])
  }
  for (const k of [-1, 1]) {
    m.part(k < 0 ? 'west' : 'east')
    m.rod(
      gold,
      [x + k * 0.461 * w, 0.72, z + 0.28],
      [x + k * 0.461 * w, y - 0.18, z + 0.28],
      0.043,
      0.73,
    )
  }
}

function flue(m: Model, [x, y, z]: XYZ, color = wood) {
  m.box(color, [x, y, z], [0.42, 1.26, 0.54])
  m.box(copper, [x, y + 0.523, z], [0.56, 0.182, 0.654])
  m.box(shadow, [x, y + 0.616, z], [0.348, 0.067, 0.433])
}

export function office(m: Model, letter: boolean) {
  hut(m, '#cf7454', 3.39, 2.76, 2.32)
  gable(m, [0, 3.55, -0.27], 4.14, 2.8, 1.02, '#246e79', gold)
  flue(m, [-1.14, 4, -0.57])
  for (const i of [-1, 0, 1]) pane(m, [i * 1.058, 2.868, 0.976], 0.598, 0.741)
  m.box(pine, [0, 2.36, 1.096], [3.73, 0.103, 0.5], [0.195, 0, 0])
  pane(m, [0, 1.657, 0.97], 2.72, 1.02, 0, true)
  m.part('front')
  m.box(gold, [0, 1.065, 1.3], [3.261, 0.154, 0.994])
  for (const k of [-1, 1]) {
    m.box(ink, [k * 1.445, 1.54, 1.413], [0.12, 0.821, 0.124])
    for (let j = 0; j < 4; j++)
      m.box(
        [red, ivory, pine, wood][j],
        [k * 1.07, 1.177 + j * 0.115, 1.34],
        [0.623, 0.12, 0.51],
        [0, j * 0.17, 0],
      )
  }
  if (!letter) cat(m, [0, 1.14, 1.556], 1.25)
  else {
    m.box(ivory, [0, 1.51, 1.45], [1.09, 0.69, 0.104], [-0.26, 0, 0])
    for (const k of [-1, 1])
      m.rod(copper, [k * 0.5, 1.829, 1.423], [0, 1.47, 1.539], 0.018)
    m.drum(red, [0, 1.49, 1.548], 0.124, 0.04, [half, 0, 0])
  }
  m.part('roof')
  m.ring(gold, [0, 3.9, 1.147], 0.229)
  m.drum(ivory, [0, 3.9, 1.14], 0.21, 0.079, [half, 0, 0])
  m.rod(ink, [0, 4.059, 1.196], [0, 3.9, 1.196], 0.026)
  m.rod(ink, [0.134, 3.84, 1.196], [0, 3.9, 1.196], 0.028)
}

export function café(m: Model) {
  hut(m, '#468479', 3.13, 2.27, 1.89)
  gable(m, [0, 3, -0.24], 3.78, 2.52, 1.255, '#a44c3c', '#f9b257')
  flue(m, [0.957, 3.867, -0.5])
  m.part('west')
  pane(m, [-0.527, 1.89, 0.76], 1.531, 1.404)
  m.part('east')
  m.box(shadow, [0.927, 1.64, 0.802], [0.9, 1.992, 0.201])
  m.box('#ca7e57', [0.927, 1.68, 0.888], [0.746, 1.831, 0.102])
  pane(m, [0.93, 1.94, 0.945], 0.517, 0.853)
  m.part('roof')
  canopy(m, [0, 2.817, 1.144], 3.7, red)
  m.part('front')
  m.drum(wood, [-0.64, 0.984, 1.651], 0.13, 0.738)
  m.drum(gold, [-0.64, 1.325, 1.651], 0.646, 0.11)
  m.drum(ivory, [-0.64, 1.386, 1.651], 0.565, 0.086)
  for (let i = 0; i < 4; i++)
    m.drum(
      i % 2 ? ivory : '#eb5876',
      [-0.64, 1.51 + i * 0.139, 1.651],
      0.44,
      0.147,
    )
  for (let i = 0; i < 3; i++) {
    const angle = i * 2.094,
      x = -0.64 + 0.252 * Math.cos(angle),
      z = 1.65 + 0.243 * Math.sin(angle)
    m.oval(red, [x, 2.046, z], [0.138, 0.178, 0.136])
    m.oval('#739952', [x, 2.195, z], [0.128, 0.058, 0.116])
  }
  for (const x of [-1.599, 0.314]) {
    m.box(wood, [x, 1.016, 1.713], [0.54, 0.124, 0.54])
    for (const s of [-1, 1])
      m.rod(
        wood,
        [x + s * 0.183, 0.66, 1.86],
        [x + s * 0.183, 1.06, 1.86],
        0.045,
      )
  }
  m.part('roof')
  m.drum(copper, [0, 3.508, 1.109], 0.355, 0.12, [half, 0, 0])
  m.oval(ivory, [0, 3.493, 1.179], [0.227, 0.168, 0.046])
  m.ring(ivory, [0.211, 3.522, 1.185], 0.091)
}

export function mill(m: Model, design?: RugDesign) {
  hut(m, '#af543d', 4.07, 2.328, 2.113)
  for (const k of [-1, 1]) {
    m.part('roof')
    gable(m, [k * 1.11, 3.06, -0.3], 2.251, 2.59, 0.975, '#c23b34', honey)
    m.drum('#672c42', [k * 1.11, 3.417, 1.01], 0.276, 0.064, [half, 0, 0])
    m.ring(gold, [k * 1.11, 3.417, 1.068], 0.239)
    m.rod(honey, [k * 1.11, 3.19, 1.08], [k * 1.11, 3.641, 1.08], 0.031)
    m.part(k < 0 ? 'west' : 'east')
    pane(m, [k * 1.428, 1.965, 0.881], 0.823, 1.297)
  }
  m.part('roof')
  m.drum(wood, [-1.628, 3.723, -0.845], 0.255, 2.703, zero, 0.06, 0.184)
  for (let i = 0; i < 4; i++)
    m.drum(
      i % 2 ? gold : '#9f3a35',
      [-1.628, 4.61 + i * 0.151, -0.845],
      0.243,
      0.157,
    )
  m.part('sign')
  m.box(ink, [0, 1.792, 0.853], [1.536, 2.01, 0.32])
  m.box(honey, [0, 2.83, 1.012], [2.21, 0.224, 0.435])
  if (design) runner(m, design, [0, 1.69, 1.2], 1.363)
  m.part('front')
  winding(m, [1.35, 1.014, 1.536], 0.477, 0.16)
}

export function conservatory(m: Model) {
  hut(m, '#337576', 3.43, 2.06, 2.2)
  gable(m, [0, 2.8, -0.27], 3.86, 2.64, 1.712, '#25798b', '#caa564')
  for (let i = -2; i <= 2; i++) {
    m.part(i === 0 ? 'roof' : i < 0 ? 'west' : 'east')
    m.box(
      copper,
      [0.585 * i, 2.78 - 0.249 * Math.abs(i), 1.027],
      [0.067, 2.259 - 0.493 * Math.abs(i), 0.089],
    )
    if (Math.abs(i) < 2)
      pane(m, [0.754 * i, 1.86, 0.924], 0.615, 1.53, 0, i === 0)
  }
  m.part('roof')
  m.drum(gold, [0, 3.312, 1.06], 0.414, 0.16, [half, 0, 0])
  m.drum(pine, [0, 3.312, 1.159], 0.33, 0.173, [half, 0, 0])
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    m.rod(
      ivory,
      [0, 3.312, 1.254],
      [Math.cos(a) * 0.234, 3.312 + Math.sin(a) * 0.234, 1.254],
      0.024,
    )
  }
  m.part('front')
  m.box(wood, [0, 0.897, 1.298], [3.669, 0.481, 0.89])
  m.box(honey, [0, 1.148, 1.315], [3.773, 0.107, 0.971])
  flask(m, [-1.238, 1.215, 1.48], 0.878, '#d469b8')
  flask(m, [-0.09, 1.208, 1.475], 1.627)
  flask(m, [1.107, 1.218, 1.434], 0.988, '#feaf37')
}

export function shop(m: Model, oranges: boolean) {
  hut(m, '#cb8160', 2.752, 2.551, 1.872)
  gable(m, [0, 3.29, -0.21], 3.298, 2.327, 0.998, pine, gold)
  for (const x of [-0.686, 0.686]) pane(m, [x, 2.86, 0.734], 0.799, 0.616)
  canopy(m, [0, 2.389, 1.183], 3.806, '#e4742d')
  pane(m, [0, 1.646, 0.761], 2.423, 1.22, 0, true)
  m.part('front')
  for (let k = -1; k < 2; k++)
    fruitCrate(m, [1.1 * k, 0.71, 1.576], 0.873, oranges || k === 1)
  ball(m, [-1.93, 1.13, 1.332], 0.379)
}

export function dome(m: Model) {
  m.part('front')
  const c = '#436fa8'
  m.drum(ink, [0, 0.926, -0.266], 1.762, 0.532)
  m.drum('#dc8a59', [0, 1.578, -0.266], 1.676, 1.235)
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI) / 9
    m.box(
      i % 3 ? honey : '#fff4a4',
      [1.65 * Math.sin(a), 1.621, -0.266 + 1.65 * Math.cos(a)],
      [0.316, 0.766, 0.166],
      [0, a, 0],
      2,
    )
  }
  for (const y of [1.018, 2.118, 2.35])
    m.drum(y === 2.118 ? gold : pine, [0, y, -0.266], 1.838, 0.165)
  m.part('roof')
  // The telescope lifts off the drum, exposing the rim of the dome.
  m.put(
    new SphereGeometry(1, 20, 9, 0, Math.PI * 2, 0, half),
    c,
    [0, 2.266, -0.266],
    [1.739, 1.777, 1.737],
    zero,
    0.53,
  )
  const rib = new TorusGeometry(1.706, 0.064, 6, 18, Math.PI)
  for (const r of [0, 0.63, 1.26, 1.89, 2.52])
    m.put(rib, '#6facc1', [0, 2.274, -0.266], [1, 1.025, 1], [0, r, 0], 0.74)
  m.drum(ink, [0, 2.287, -0.266], 1.755, 0.124)
  m.drum(gold, [0, 2.238, -0.266], 1.763, 0.051, zero, 0.75)
  m.drum('#82dbdf', [0, 2.211, -0.266], 1.54, 0.041, zero, 1.6)
  m.drum(ink, [0.44, 3.725, 0.426], 0.4, 2.476, [0.501, 0, -0.938], 0.73)
  const axis = new Vector3(0, 1, 0).applyEuler(new Euler(0.501, 0, -0.938))
  const end = (t: number): XYZ => [
    0.44 + t * axis.x,
    3.725 + t * axis.y,
    0.426 + t * axis.z,
  ]
  for (const t of [0.15, 0.61, 1.18]) {
    const v = end(t)
    m.drum(
      t === 1.18 ? gold : '#68869c',
      v,
      0.469,
      0.14,
      [0.501, 0, -0.938],
      0.6,
    )
  }
  m.drum('#63dfef', end(1.264), 0.392, 0.046, [0.501, 0, -0.938], 1.65)
  m.glow(end(1.343), 0.56, '#72c8e8')
  m.part('pier')
  pig(m, [-0.72, 0.67, 1.925], 1.064)
}
