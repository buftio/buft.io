import * as THREE from 'three'
import { Sculpt, type V, dice, tau, halo } from '../sculpt'
import { bed, span, length } from './channels'
import { pagoda } from './shrine'

const rocks = ['#4f4152', '#43384a', '#514757', '#685363', '#37334a', '#786271']
const grass = ['#81964d', '#9e9543', '#bd9a54', '#59684d', '#5b604b']
const leaves = [
  '#f67525',
  '#c62e18',
  '#ed4a16',
  '#f7a22f',
  '#901823',
  '#e63515',
]
const trunk = '#42212b'

function maple(s: Sculpt, rand: () => number) {
  const origin: V = [2.46, 0.15, -2.24]
  const joints: V[] = [
    origin,
    [2.31, 0.65, -2.22],
    [2.54, 0.98, -2.18],
    [2.37, 1.41, -2.28],
    [2.11, 1.57, -2.36],
    [1.86, 1.97, -2.37],
    [1.49, 2.19, -2.48],
  ]
  for (let i = 0; i < joints.length - 1; i++) {
    const a = joints[i],
      b = joints[i + 1],
      r = 0.243 - i * 0.033
    s.stick(i % 3 ? trunk : '#573233', a, b, r, 0.77, 8)
    s.rock(trunk, a, [r, r, r])
    s.stick(
      '#784035',
      [a[0] - 0.058, a[1], a[2] + r * 0.9],
      [b[0] - 0.049, b[1], b[2] + r * 0.72],
      r * 0.176,
      0.8,
      5,
    )
  }
  for (let i = 0; i < 7; i++) {
    const a = (tau * i) / 7
    s.stick(
      trunk,
      [2.34, 0.61, -2.23],
      [2.45 + 0.55 * Math.cos(a), 0.236, -2.24 + 0.53 * Math.sin(a)],
      0.122,
      0.15,
    )
  }
  const limbs: [number, V][] = [
    [2, [3.1, 1.28, -1.86]],
    [2, [2.81, 1.01, -1.34]],
    [3, [2.97, 1.89, -2.51]],
    [4, [1.47, 1.48, -1.92]],
    [5, [2.23, 2.36, -2.6]],
    [6, [0.878, 2.34, -2.34]],
    [6, [1.31, 2.56, -2.66]],
    [4, [2.15, 1.98, -1.54]],
  ]
  for (const [i, tip] of limbs) {
    const a = joints[i]
    const corner: V = [a[0] + (tip[0] - a[0]) * 0.79, tip[1] - 0.14, tip[2]]
    s.stick(trunk, a, corner, 0.083, 0.62)
    s.stick(trunk, corner, tip, 0.045, 0.62)
    for (let k = 0; k < 8; k++) {
      const angle = rand() * tau,
        r = 0.55 * Math.sqrt(rand())
      const x = tip[0] + Math.cos(angle) * r,
        y = tip[1] + 0.26 - 0.32 * r + rand() * 0.17,
        z = tip[2] + Math.sin(angle) * r * 0.66
      s.stick(trunk, tip, [x, y - 0.11, z], 0.024, 0.36, 5)
      s.rock(
        leaves[rand() > 0.5 ? 1 : 4],
        [x, y, z],
        [0.369, 0.157, 0.29],
        [0.12, angle, 0.17],
      )
      for (let j = 0; j < 24; j++) {
        const t = rand() * tau,
          d = 0.45 * Math.sqrt(rand())
        const l = x + d * Math.cos(t),
          u = y + 0.22 - 0.34 * d + rand() * 0.12,
          w = z + d * Math.sin(t) * 0.81
        const c = leaves[Math.floor(rand() * leaves.length)]
        const q = rand() * tau,
          size = 0.068 + rand() * 0.094
        const dx = size * Math.cos(q),
          dz = size * Math.sin(q)
        const stem: V = [l - dx, u - 0.04, w - dz]
        const pt: V = [l + dx, u + rand() * 0.09 - 0.063, w + dz]
        s.face(stem, [l - dz * 0.83, u + 0.026, w + dx * 0.83], pt, c)
        s.face(pt, [l + dz * 0.81, u - 0.03, w - dx * 0.81], stem, c, 0.91)
      }
    }
  }
}

function column(
  s: Sculpt,
  rand: () => number,
  x: number,
  y: number,
  z: number,
  r: number,
  depth: number,
) {
  const n = 7
  const color = rocks[Math.floor(rand() * rocks.length)]
  const top: V[] = [],
    mid: V[] = [],
    foot: V[] = []
  const spin = rand() * tau
  for (let j = 0; j < n; j++) {
    const a = spin + (j * tau) / n
    const u = r * Math.cos(a) * (0.71 + rand() * 0.39),
      v = r * Math.sin(a) * (0.78 + rand() * 0.27)
    top.push([x + 0.82 * u, y + rand() * 0.041, z + 0.76 * v])
    mid.push([x + u, y - 0.06 - rand() * 0.112, z + v])
    foot.push([x + u * 0.87, y - depth, z + v * 0.95])
  }
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n
    s.face([x, y + 0.016, z], top[k], top[j], color)
    s.face(top[j], top[k], mid[k], color, 1.06)
    s.face(mid[k], mid[j], top[j], color)
    s.face(mid[j], mid[k], foot[k], color, 0.73)
    s.face(foot[k], foot[j], mid[j], color, 0.65)
  }
}

function bank(s: Sculpt, rand: () => number) {
  const w = span / 2,
    l = length / 2
  const d = 2.96 / 0.5822
  const corners = [
    [w, d - w],
    [d - l, l],
    [l - d, l],
    [-w, d - w],
    [-w, w - d],
    [l - d, -l],
    [d - l, -l],
    [w, w - d],
  ]
  for (let j = 0; j < 8; j++) {
    const [a, b] = corners[j],
      [c, d] = corners[(j + 1) % 8]
    const steps = Math.ceil(4 * Math.hypot(c - a, d - b))
    const point = (u: number, scale: number, dy: number): V => {
      const x = a + ((c - a) * u) / steps,
        z = b + ((d - b) * u) / steps
      return [scale * x, bed(z) + dy, scale * z]
    }
    for (let k = 0; k < steps; k++) {
      const rail = (step: number): V[] => [
        point(step, 0.985, -0.003),
        point(step, 1, -0.063),
        point(step, 1.007, -0.21),
        point(step, 0.997, -0.24),
        point(step, 0.99, -0.49),
        point(step, 0.88, -1.91),
      ]
      const left = rail(k),
        right = rail(k + 1)
      for (let h = 0; h < 5; h++) {
        const c = ['#645565', '#483849', '#31233a', '#463649', '#38283e'][h]
        s.face(left[h], right[h], right[h + 1], c)
        s.face(right[h + 1], left[h + 1], left[h], c)
      }
      const [x, y, z] = point(k, 1.008, -0.51)
      if (x < -2.9 && z > 0.4 && z < 2) continue
      if (rand() > 0.35)
        column(s, rand, x, y + rand() * 0.23, z, 0.27 + rand() * 0.27, 2.1)
    }
  }
}

export function island(root: THREE.Group, map: THREE.Texture) {
  const rand = dice(19501)
  const rock = new Sculpt(),
    pine = new Sculpt(),
    herbs = new Sculpt(),
    light = new Sculpt()
  bank(rock, rand)
  function tuft(x: number, y: number, z: number, h: number) {
    const tint = grass[Math.floor(rand() * grass.length)]
    for (let i = 0; i < 10; i++) {
      const a = rand() * tau,
        b = rand() * 0.107,
        dx = Math.cos(a),
        dz = Math.sin(a)
      const u = x + dx * b,
        w = z + dz * b,
        len = h * (0.42 + 0.72 * rand())
      herbs.face(
        [u + 0.015 * dz, y - 0.015, w - 0.015 * dx],
        [u - 0.015 * dz, y - 0.015, w + 0.015 * dx],
        [u + dx * len * 0.41, y + len, w + dz * len * 0.42],
        tint,
      )
    }
  }
  function moss(x: number, y: number, z: number, r: number) {
    const n = 3 + Math.floor(r * 11)
    for (let i = 0; i < n; i++) {
      const a = rand() * tau,
        v = Math.sqrt(rand()) * r
      const u = x + Math.cos(a) * v,
        w = z + Math.sin(a) * v
      const radius = r * (0.16 + 0.29 * rand())
      const top = y + 0.061 - 0.14 * v
      herbs.rock(
        grass[rand() < 0.45 ? 0 : 3],
        [u, top, w],
        [radius, radius * 0.51, radius * 0.9],
        [0.12, rand() * tau, 0],
      )
      if (rand() > 0.36) tuft(u, top + 0.041, w, 0.074 + rand() * 0.21)
    }
  }
  for (const side of [1, -1]) {
    for (let i = 0; i < 13; i++) {
      const x = side * (1.19 + rand() * 1.69),
        z = -2.34 - rand() * 0.72
      const y = 0.27 + rand() * 0.51
      column(rock, rand, x, y, z, 0.21 + rand() * 0.359, 2.3)
      moss(x, y, z, 0.213)
    }
    for (let i = 0; i < 19; i++) {
      const z = -1.93 + rand() * 3.89
      if (side === -1 && z > 0.21) continue
      const x = side * (2.99 + rand() * 0.4),
        y = bed(z) + rand() * 0.38 - 0.192
      const r = 0.21 + rand() * 0.256
      column(rock, rand, x, y, z, r, 2.04)
      if (rand() > 0.27) moss(x, y, z, 0.28)
    }
  }
  for (let i = 0; i < 68; i++) {
    const t = rand()
    const z = t * 3.34 - 1.87
    if (z > 0.39 && i % 2 === 0) continue
    const x = (i % 2 ? 1 : -1) * (2.96 - rand() * 0.21)
    const r = 0.034 + rand() * 0.092
    rock.rock(
      rocks[i % 6],
      [x, bed(z) + 0.016, z],
      [r, r * 0.63, r * 0.78],
      [0.41, t * 6, 0.31],
    )
    if (rand() > 0.69) tuft(x, bed(z), z, 0.215)
  }
  for (let i = 0; i < 19; i++) {
    const x = (rand() - 0.5) * 4.12,
      z = 2.86 + rand() * 0.53
    const y = bed(z) - 0.33 - rand() * 0.8
    column(rock, rand, x, y, z, rand() * 0.48 + 0.22, 1.76)
    if (rand() > 0.35) moss(x, y, z, 0.27)
  }
  for (const [x, y, z, size] of [
    [-2.64, 0.43, -1.43, 1.07],
    [2.89, -0.092, 0.88, 0.779],
    [-1.74, -0.72, 2.91, 0.69],
  ]) {
    column(rock, rand, x, y, z, 0.418, 1.9)
    moss(x, y, z, 0.305)
    pagoda(rock, light, x, y + 0.089, z, size)
    halo(
      root,
      map,
      [x, y + 0.116 + size * 0.692, z + 0.141],
      '#ff962a',
      2.4 * size,
      0.93,
    )
  }
  for (let i = 0; i < 23; i++) {
    const x = (rand() - 0.5) * 4.83,
      z = 2.69 - rand() * 0.21
    const size = 0.023 + rand() * 0.053
    const a = rand() * tau
    herbs.rock(
      leaves[i % 6],
      [x, bed(z) + 0.014, z],
      [size, 0.012, size * 0.61],
      [0.084, a, -0.042],
    )
  }
  maple(pine, rand)
  rock.mesh(root)
  pine.mesh(root)
  herbs.mesh(root)
  light.mesh(root, 'light')
}
