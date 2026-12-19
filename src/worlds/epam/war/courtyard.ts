import * as THREE from 'three'
import { K } from './fortress-shade'
import { ball, box, FAT, FLAG, folk, part, rod, WOOD, type Parts } from './kit'

export function courtyard(parts: Parts) {
  for (const side of [-1, 1]) {
    const x = side * 0.3
    parts.push(part(rod(0.011, 0.58), WOOD, [x, 0.35, 1.3]))
    parts.push(
      part(box(0.1, 0.14, 0.1), '#f58b47', [x, 0.62, 1.3], {
        k: K.glow,
        a: 1,
        b: 0.92,
        ph: x,
      }),
    )
    parts.push(part(new THREE.ConeGeometry(0.1, 0.08, 4), WOOD, [x, 0.73, 1.3]))
    parts.push(part(rod(0.14, 0.036, 10), FAT, [x, 1.14, 0.946]))
    const path = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x, 1.16, 1.09),
      new THREE.Vector3(side * 0.63, 0.64, 0.97),
      new THREE.Vector3(side * 0.94, 1.06, 0.54),
    )
    parts.push(part(new THREE.TubeGeometry(path, 10, 0.009, 3, false), WOOD))
    for (let i = 1; i < 7; i++) {
      const p = path.getPoint(i / 7)
      parts.push(
        part(ball(0.037, 6, 4), i % 2 ? FAT : FLAG, [p.x, p.y - 0.028, p.z], {
          k: K.glow,
          ph: i,
          a: 1,
          b: i % 2 ? 0.9 : 0.12,
        }),
      )
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.18
    folk(
      parts,
      [x, 0.065, 1.6],
      0.063,
      { k: K.walk, ph: 0.1 * i, b: 0.34 },
      [FLAG, '#ef5784', FAT][i],
    )
  }
}
