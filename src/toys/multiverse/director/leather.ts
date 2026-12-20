import * as T from 'three'
import { type Model } from '@/three/clay/shaded/model'
import { matchBall } from '../stage/pitch'
import type { V } from './take'

const skin = matchBall()
const { position: points, color: paint } = skin.attributes
const point = (i: number) => new T.Vector3().fromBufferAttribute(points, i)

export function hide() {
  const g = new T.BufferGeometry(),
    pos: number[] = [],
    colors: number[] = []
  for (let i = 0; i < points.count; i += 3) {
    const color = new T.Color().fromBufferAttribute(
      paint as T.BufferAttribute,
      i,
    )
    function split(a: T.Vector3, b: T.Vector3, c: T.Vector3, depth: number) {
      if (depth === 0) {
        for (const v of [a, b, c]) {
          pos.push(v.x, v.y, v.z)
          colors.push(color.r, color.g, color.b)
        }
      } else {
        const ab = a.clone().add(b).setLength(0.24),
          bc = b.clone().add(c).setLength(0.24),
          ca = c.clone().add(a).setLength(0.24)
        split(a, ab, ca, depth - 1)
        split(b, bc, ab, depth - 1)
        split(c, ca, bc, depth - 1)
        split(ab, bc, ca, depth - 1)
      }
    }
    split(point(i), point(i + 1), point(i + 2), 2)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setAttribute(
    'normal',
    new T.Float32BufferAttribute(pos, 3).applyNormalMatrix(new T.Matrix3()),
  )
  return g
}

export function stitches(m: Model) {
  for (let i = 0; i < points.count; i += 3) {
    if (paint.getX(i) > 0.15) continue
    const pts = [point(i), point(i + 1), point(i + 2)]
    const [a, b, c] = pts.sort((p, q) =>
      pts.reduce((s, r) => s + p.distanceTo(r) - q.distanceTo(r), 0),
    )
    const line = (p: number, length: number, off = 0): V =>
      b.clone().lerp(c, p).lerp(a, off).setLength(length).toArray()
    for (let k = 0; k < 8; k++) {
      const h = (k + 0.5) / 8
      m.rod('#150e22', line(k / 8, 0.24), line((k + 1) / 8, 0.24), 0.00176)
      m.rod('#a06e4d', line(h, 0.2407, 0.047), line(h, 0.2407, -0.041), 0.00092)
    }
  }
}
