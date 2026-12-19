import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { COS, SIN, standMatrix } from './layout'

export const TEAL = '#16b3a0'
export const MINT = '#7dffe6'
export const INK = '#2a1630'
export const WOOD = '#7a4a5c'
export const PLASTER = '#fbf3e6'
export const CRIMSON = '#e01f4c'
export const WHITE = '#ffffff'
export const LOW = '#ecc8da'
export const HIGH = '#f8f0f6'
export const TRIM = '#c7a6d2'
export const DAM = '#d9c3e0'
export const KEY = '#e0457a'

export type Parts = THREE.BufferGeometry[]

function paint(g: THREE.BufferGeometry, color: string) {
  const c = new THREE.Color(color)
  const n = g.getAttribute('position').count
  const a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  return g
}

export function part(
  shape: THREE.BufferGeometry,
  color: string,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  const g = shape.index ? shape.toNonIndexed() : shape
  if (g !== shape) shape.dispose()
  g.rotateX(rx)
  g.rotateY(ry)
  g.rotateZ(rz)
  g.translate(x, y, z)
  g.deleteAttribute('uv')
  return paint(g, color)
}

export const box = (w: number, h: number, d: number) =>
  new THREE.BoxGeometry(w, h, d)

export function merged(parts: Parts) {
  const g = mergeGeometries(parts)
  parts.forEach((p) => p.dispose())
  return g
}

const m4 = new THREE.Matrix4()

export function place(
  out: Parts,
  parts: Parts,
  at: [number, number],
  turn: number,
  s = 1,
) {
  standMatrix(at, turn, s, m4)
  for (const p of parts) out.push(p.applyMatrix4(m4))
}

export function eyes(
  parts: Parts,
  x: number,
  y: number,
  z: number,
  r: number,
  gap: number,
  turn: number,
) {
  const d = new THREE.Vector3(0, SIN, COS)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), -turn)
    .multiplyScalar(r * 0.72)
  for (const side of [-1, 1]) {
    parts.push(
      part(new THREE.SphereGeometry(r, 12, 8), WHITE, x + side * gap, y, z),
    )
    parts.push(
      part(
        new THREE.SphereGeometry(r * 0.48, 8, 6),
        INK,
        x + side * gap * 0.92 + d.x,
        y + d.y - r * 0.28,
        z + d.z,
      ),
    )
  }
}

export function extrude(
  shape: THREE.Shape,
  depth: number,
  color: string,
  y = 0,
) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 7,
  })
  return part(g, color, 0, y, -depth / 2)
}
