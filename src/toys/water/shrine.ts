import * as THREE from 'three'
import { Sculpt, halo, type V, tau } from '../sculpt'
import { mountainPass } from './stargate'
import { spring, bed } from './channels'

const gild = '#e4a65a',
  wood = '#953b2c',
  coal = '#282234',
  verdigris = '#345058'

export function pagoda(
  stone: Sculpt,
  light: Sculpt,
  x: number,
  y: number,
  z: number,
  size: number,
) {
  const s = size
  stone.pillar('#4c4451', [x, y + 0.08 * s, z], 0.235 * s, 0.16 * s, 6, 0.74)
  stone.pillar('#75626a', [x, y + 0.3 * s, z], 0.132 * s, 0.36 * s, 6, 0.81)
  stone.pillar('#514552', [x, y + 0.5 * s, z], 0.217 * s, 0.095 * s, 6, 1.2)
  light.pillar('#ffca60', [x, y + 0.665 * s, z], 0.164 * s, 0.28 * s, 6)
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6
    stone.pillar(
      coal,
      [x + 0.164 * s * Math.sin(a), y + 0.68 * s, z + 0.164 * s * Math.cos(a)],
      0.018 * s,
      0.3 * s,
      5,
    )
  }
  stone.pillar(coal, [x, y + 0.86 * s, z], 0.333 * s, 0.14 * s, 6, 0.46)
  stone.pillar('#66505a', [x, y + 0.982 * s, z], 0.159 * s, 0.113 * s, 6, 0.25)
  stone.ball(gild, [x, y + 1.07 * s, z], [0.053 * s, 0.078 * s, 0.053 * s])
}

export function sanctuary(root: THREE.Group, map: THREE.Texture) {
  const woodwork = new Sculpt(),
    bronze = new Sculpt(),
    lights = new Sculpt()
  const base = new THREE.Group()
  const x = spring.x,
    z = spring.z - 0.49,
    y = bed(z)
  base.position.set(x, y, z)
  root.add(base)
  const warm = '#ffc554'
  for (const sign of [-1, 1]) {
    const u = sign * 0.88
    const v = sign * 0.79
    woodwork.pillar('#493641', [u, 0.077, 0], 0.245, 0.27, 8, 0.81)
    bronze.pillar(gild, [u, 0.224, 0], 0.186, 0.064, 8)
    woodwork.stick(wood, [u, 0.21, 0], [v, 1.68, 0], 0.139, 0.79, 10)
    for (const [h, r] of [
      [0.38, 0.155],
      [1.14, 0.134],
      [1.29, 0.127],
      [1.53, 0.137],
    ]) {
      bronze.pillar(gild, [u * (1 - h * 0.059), h, 0], r, 0.046, 10)
    }
    woodwork.box(wood, [v, 1.56, 0], [0.414, 0.117, 0.36])
    const chain = sign * 1.255
    bronze.stick(gild, [chain, 1.74, 0.05], [chain, 1.35, 0.05], 0.013)
    lights.pillar(warm, [chain, 1.17, 0.05], 0.101, 0.281, 10, 1.08)
    for (const h of [1.02, 1.325])
      woodwork.pillar(coal, [chain, h, 0.05], 0.127, 0.048, 10)
    bronze.stick(gild, [chain, 1, 0.05], [chain, 0.855, 0.05], 0.021, 0.49)
    halo(base, map, [chain, 1.19, 0.159], warm, 1.08, 0.93)
  }
  woodwork.box(wood, [0, 1.305, 0], [2.36, 0.125, 0.175])
  woodwork.box('#c14a2e', [0, 1.63, 0], [2.76, 0.151, 0.293])
  bronze.box(gild, [0, 1.715, 0], [2.94, 0.031, 0.371])
  for (let i = -10; i < 10; i++) {
    const a = i * 0.151,
      b = (i + 1) * 0.151
    const height = (u: number) => 1.77 + 0.15 * (u / 1.51) ** 4
    const low: V = [a, height(a), 0.267],
      high: V = [b, height(b), 0.267]
    const mid: V = [a, height(a) + 0.106, -0.014],
      next: V = [b, height(b) + 0.106, -0.014]
    woodwork.face(low, high, mid, verdigris)
    woodwork.face(mid, high, next, '#24414d')
    woodwork.face(mid, next, [a, height(a), -0.28], verdigris)
    woodwork.face([a, height(a), -0.28], next, [b, height(b), -0.28], verdigris)
    woodwork.stick(coal, low, high, 0.058)
    woodwork.stick(coal, mid, next, 0.086)
    bronze.stick(gild, low, mid, 0.013)
  }
  bronze.hoop(gild, [0, 0.744, 0.025], 0.648, 0.053)
  bronze.hoop('#fece71', [0, 0.744, 0.06], 0.554, 0.017)
  woodwork.pillar('#651e24', [0, 0.744, -0.058], 0.555, 0.087, 48, 1, [
    Math.PI / 2,
    0,
    0,
  ])
  const gate = mountainPass(base)
  for (let i = 0; i < 24; i++) {
    const angle = (i * tau) / 24
    bronze.box(
      gild,
      [Math.sin(angle) * 0.49, Math.cos(angle) * 0.49 + 0.744, 0.061],
      [0.011, i % 3 ? 0.066 : 0.138, 0.032],
      [0, 0, -angle],
    )
  }
  woodwork.box('#523141', [0, 0.215, 0.073], [0.597, 0.393, 0.476])
  bronze.box(gild, [0, 0.408, 0.089], [0.623, 0.046, 0.492])
  woodwork.box(coal, [0, 0.218, 0.325], [0.359, 0.227, 0.034])
  lights.box('#97f1ed', [0, 0.252, 0.351], [0.245, 0.068, 0.027])
  const shineThrough = halo(base, map, [0, 0.74, 0.29], '#ff8836', 2.78, 0.34)
  halo(base, map, [0, 0.324, 0.69], '#45ecff', 1.57, 0.59)
  woodwork.mesh(base)
  bronze.mesh(base, 'metal')
  lights.mesh(base, 'light')
  const water = new Sculpt()
  for (let j = 0; j < 9; j++) {
    const flow = (t: number): V => [
      (j - 4) * 0.028,
      0.255 - 0.353 * t * t + 0.013 * Math.cos(j * 4.2),
      0.354 + 0.41 * t,
    ]
    for (let i = 0; i < 5; i++)
      water.stick(
        ['#5fc3d9', '#7be0ee', '#c6f8eb'][j % 3],
        flow(i / 5),
        flow((i + 1) / 5),
        0.021,
        0.94,
        5,
      )
  }
  water.mesh(base, 'light')
  const shine = new Sculpt()
  for (let i = 0; i < 13; i++) {
    const pos = (t: number): V => [
      ((i % 7) - 3) * 0.031,
      0.255 - 0.353 * t * t + 0.02,
      0.355 + 0.41 * t,
    ]
    const t = ((i * 7) % 13) / 13
    shine.stick('#ffffe9', pos(t), pos(t + 0.064), 0.011, 0.61, 4)
  }
  const foam = shine.mesh(base, 'light')
  return (time: number, night: number) => {
    foam.position.y = -0.013 + 0.014 * Math.cos(time * 13)
    shineThrough.material.opacity = 0.22 + 0.36 * night
    gate(time, night)
  }
}
