import * as THREE from 'three'
import { dice, Sculpt, type V } from '../spring/sculpt'
import { bench, type Table } from './table'

const reds = [
  '#b13116',
  '#ec5d12',
  '#da320e',
  '#f39725',
  '#d4410c',
  '#f87e19',
  '#ae2919',
]
export function mapleLeaf(
  shape: Sculpt,
  at: V,
  size: number,
  angle: number,
  color: string,
  arc = 0.13,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const leaf = (x: number, z: number, y: number): V => [
    at[0] + size * (x * c - z * s),
    at[1] + size * (y + arc * (x * x + z * z)),
    at[2] + size * (x * s + z * c),
  ]
  const core = leaf(0, 0, 0.017)
  shape.stick('#973b19', leaf(-0.062, 0.65, 0.013), core, size * 0.018, 0.74, 5)
  for (let j = -3; j <= 3; j++) {
    const d = j * 0.546
    const r = 1 - 0.32 * (d * d)
    const len = Math.max(0.37, r)
    const a = Math.sin(d),
      b = -Math.cos(d)
    const rib = (f: number, e: number, h: number) =>
      leaf(len * (a * f + b * e), len * (b * f - a * e), h)
    const middle = rib(0.52, 0, 0.045)
    const tip = rib(1, 0, 0)
    for (const side of [-1, 1]) {
      const edge = side * (j === 0 ? 0.17 : 0.146)
      const shade = side > 0 ? 1.19 : 0.89
      const fold = rib(0.44, edge * 0.92, 0.003)
      shape.face(core, middle, fold, color, shade * 0.73)
      let previous = fold
      for (const [y, w] of [
        [0.46, 1.22],
        [0.57, 0.69],
        [0.68, 0.89],
        [0.73, 0.44],
        [0.82, 0.51],
      ]) {
        const rim = rib(y, edge * w, 0)
        shape.face(middle, previous, rim, color, shade)
        previous = rim
      }
      shape.face(middle, previous, tip, color, shade * 1.06)
    }
    if (Math.abs(j) < 3)
      shape.stick('#ffb734', core, rib(0.79, 0, 0.039), 0.009 * size, 0.3, 4)
  }
}

function branch() {
  const twig = new Sculpt()
  const leaves = new Sculpt()
  const rand = dice(80902)
  const stem: V = [0, 0, 0]
  const turn: V = [-1.13, 0.14, 0.61]
  twig.stick('#532028', stem, turn, 0.065, 0.71)
  const forks: V[] = [
    [-1.09, 0.23, 1.81],
    [-2.2, 0.05, 1.58],
    [-2.58, 0.11, 0.64],
    [-2.29, 0.02, -0.26],
    [-0.72, 0.13, 0.98],
  ]
  for (const [index, tip] of forks.entries()) {
    const base: V = index === 4 ? stem : turn
    twig.stick('#712623', base, tip, 0.039, 0.49)
    for (let i = 0; i < 6; i++) {
      const f = 0.46 + rand() * 0.68
      const leaf: V = [
        base[0] + (tip[0] - base[0]) * f + 0.28 * (rand() - 0.5),
        tip[1] + rand() * 0.18,
        base[2] + (tip[2] - base[2]) * f + 0.47 * (rand() - 0.5),
      ]
      twig.stick('#9b4323', tip, leaf, 0.019, 0.42, 6)
      const yaw = rand() * 6.283
      mapleLeaf(
        leaves,
        leaf,
        0.26 + 0.39 * rand(),
        yaw,
        reds[Math.floor(rand() * reds.length)],
        0.5 * rand() - 0.22,
      )
    }
  }
  const group = new THREE.Group()
  twig.mesh(group)
  leaves.mesh(group)
  return group
}

export function foliage(root: THREE.Group, table: Table) {
  const maple = branch()
  root.add(maple)
  const scatter = new Sculpt()
  mapleLeaf(scatter, [-4.72, 0.023, 2.93], 0.68, 0.69, '#cf360c')
  mapleLeaf(scatter, [-4.31, 0.061, 3.57], 0.37, -1.85, '#ff9922')
  mapleLeaf(scatter, [4.97, 0.033, -0.65], 0.48, -1.3, '#e65f17')
  mapleLeaf(scatter, [3.47, 0.048, 0.92], 0.25, 1.18, '#ce4c14')
  const dropped = scatter.mesh(root)
  dropped.position.y = bench
  const autumn = new Sculpt()
  mapleLeaf(autumn, [0, 0.053, 0], 0.58, -0.83, '#ec5314')
  mapleLeaf(autumn, [0.69, 0.047, 0.12], 0.31, 2.83, '#ffac34')
  const pair = autumn.mesh(root)
  return (t: number) => {
    const small = table.half < 5.3
    const height = table.middle / table.scale
    const spread = small ? 0.68 : Math.min(1.29, (table.half - 4.27) * 0.59)
    maple.scale.setScalar(spread)
    maple.position.set(
      small ? table.half + 0.86 : Math.min(table.half + 0.66, 8.36),
      small ? 1.05 : 0.91,
      small ? -height + 0.09 : -height - 0.49,
    )
    maple.rotation.x = 0.082 * Math.sin(t * 1.017)
    maple.rotation.z = 0.033 * Math.sin(t * 1.51)
    pair.visible = small && table.height / table.scale > 13.86
    pair.position.set(-2.31, bench, table.rack + 1.38)
  }
}
