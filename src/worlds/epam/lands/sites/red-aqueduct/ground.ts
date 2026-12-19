import * as THREE from 'three'
import { CRIMSON, INK } from './kit'
import { RIVER_T0, RIVER_T1, river, spot } from './layout'

export function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,150,175,1)')
  r.addColorStop(0.35, 'rgba(240,60,100,0.5)')
  r.addColorStop(1, 'rgba(255,40,90,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

export function shadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(42,22,48,0.9)')
  r.addColorStop(0.6, 'rgba(42,22,48,0.45)')
  r.addColorStop(1, 'rgba(42,22,48,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

const BANDS: [number, number, string][] = [
  [-6, 18, INK],
  [18, 58, '#f3ebf4'],
  [58, 74, INK],
]

export function quayGeometry() {
  const loop: [number, number][] = []
  const A = RIVER_T0 - 30
  const B = RIVER_T1 - 30
  const bank = (t: number, side: number) => {
    const [c, h] = river(Math.min(B, Math.max(A, t)))
    const u = t < A ? (A - t) / (h + 10) : t > B ? (t - B) / (h + 10) : 0
    return spot(t, c + side * h * Math.sqrt(Math.max(0, 1 - u * u)))
  }
  const ends = (t: number) => river(t)[1] + 10
  for (let t = A - ends(A); t <= B + ends(B); t += 15) loop.push(bank(t, 1))
  for (let t = B + ends(B) - 15; t > A - ends(A); t -= 15)
    loop.push(bank(t, -1))
  const n = loop.length
  const out: [number, number][] = loop.map((_, k) => {
    const a = loop[(k + n - 1) % n]
    const b = loop[(k + 1) % n]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const l = Math.hypot(dx, dy) || 1
    return [dy / l, -dx / l]
  })
  const area = loop.reduce(
    (acc, p, k) =>
      acc + p[0] * loop[(k + 1) % n][1] - loop[(k + 1) % n][0] * p[1],
    0,
  )
  const sign = area > 0 ? -1 : 1
  const pos: number[] = []
  const col: number[] = []
  const c = new THREE.Color()
  for (const [a, b, tone] of BANDS) {
    c.set(tone)
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n
      const q = [k, j].flatMap((i) =>
        [a, b].map((d) => [
          loop[i][0] + sign * out[i][0] * d,
          -(loop[i][1] + sign * out[i][1] * d),
        ]),
      )
      for (const v of [q[0], q[2], q[1], q[1], q[2], q[3]]) {
        pos.push(v[0], v[1], 3)
        col.push(c.r, c.g, c.b, 1)
      }
    }
  }
  const fill = new THREE.ShapeGeometry(
    new THREE.Shape(loop.map(([x, y]) => new THREE.Vector2(x, -y))),
  ).toNonIndexed()
  const fp = fill.getAttribute('position')
  c.set(CRIMSON)
  for (let k = 0; k < fp.count; k++) {
    pos.push(fp.getX(k), fp.getY(k), 2)
    col.push(c.r, c.g, c.b, 0.5)
  }
  fill.dispose()
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4))
  return g
}
