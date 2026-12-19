import * as THREE from 'three'
import { BOATS, CELLS, HUES, MOORED, SEAM } from './data'

export const SIZE = {
  lantern: 118,
  tow: 88,
  boat: 68,
  folk: 28,
  net: 125,
  mini: 34,
  raft: 95,
  shack: 100,
  post: 90,
  hook: 100,
}

const TILT = (50 * Math.PI) / 180
const C = Math.cos(TILT)
const S = Math.sin(TILT)
const PQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(TILT, 0, 0))
const AXIS = new THREE.Vector3(0, 0, 1)
export const NONE = new THREE.Quaternion()
export const m = new THREE.Matrix4()
export const q = new THREE.Quaternion()
const q2 = new THREE.Quaternion()
export const e = new THREE.Euler()
export const p = new THREE.Vector3()
export const a = new THREE.Vector3()
export const b = new THREE.Vector3()
export const sc = new THREE.Vector3()
export const col = new THREE.Color()
const DARK = new THREE.Color('#aaa2bd')
export const AMBER = new THREE.Color('#ff7c22')
export const ROSE = new THREE.Color('#ff5a9e')
export const TONES = HUES.map((h) => new THREE.Color(h))

export const TOWED = BOATS.flatMap((boat, i) => (boat.tow ? [i] : []))
export const SPANS = SEAM.length - 1
export const STRING = 6

export const L = (() => {
  const tow = MOORED.length
  const bow = tow + TOWED.length
  const hook = bow + BOATS.length + 2
  const wish = hook + 1
  const seam = wish + 1
  const raft = seam + SPANS * 2
  return { tow, bow, hook, wish, seam, raft, swim: raft + 4, n: raft + 5 }
})()

export const G = (() => {
  const tow = CELLS.length
  const hook = tow + TOWED.length
  const wish = hook + 1
  const seam = wish + 1
  const raft = seam + SPANS
  return { tow, hook, wish, seam, raft, n: raft + 1 }
})()

export const SEG = (() => {
  const tow = MOORED.length
  const hook = tow + TOWED.length
  const seam = hook + 1
  const raft = seam + SPANS * STRING
  return { tow, hook, seam, raft, granny: raft + 16, n: raft + 19 }
})()

export const COUNT = {
  boats: BOATS.length + 2,
  folk: BOATS.length + 6,
  rings: (BOATS.length + 3) * 2,
  band: 5,
  notes: 10,
  zeds: 3,
  posts: SEAM.length,
}

export type Rig = {
  paper: THREE.InstancedMesh
  frame: THREE.InstancedMesh
  glow: THREE.InstancedMesh
  boats: THREE.InstancedMesh
  folk: THREE.InstancedMesh
  nets: THREE.InstancedMesh
  rings: THREE.InstancedMesh
  zeds: THREE.InstancedMesh
  posts: THREE.InstancedMesh
  band: THREE.InstancedMesh
  notes: THREE.InstancedMesh
  squeeze: THREE.Mesh
  lines: THREE.LineSegments
}

export const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 31.7) * 43758.5453
  return x - Math.floor(x)
}

export function up(
  out: THREE.Vector3,
  x: number,
  y: number,
  mx = 0,
  my = 0,
  mz = 0,
) {
  return out.set(x + mx, -y + my * C - mz * S, my * S + mz * C)
}

export function stand(
  mesh: THREE.InstancedMesh,
  i: number,
  x: number,
  y: number,
  size: number,
  mx = 0,
  my = 0,
  mz = 0,
  turn = 0,
  roll = 0,
) {
  up(p, x, y, mx, my, mz)
  q.copy(PQ).multiply(q2.setFromEuler(e.set(0, turn, roll)))
  mesh.setMatrixAt(i, m.compose(p, q, sc.setScalar(size)))
}

export function flat(
  mesh: THREE.InstancedMesh,
  i: number,
  x: number,
  y: number,
  z: number,
  size: number,
  angle = 0,
) {
  q.setFromAxisAngle(AXIS, angle)
  mesh.setMatrixAt(i, m.compose(p.set(x, -y, z), q, sc.set(size, size, 1)))
}

export function seg(
  lines: THREE.LineSegments,
  k: number,
  from: THREE.Vector3,
  to: THREE.Vector3,
) {
  const at = lines.geometry.getAttribute('position') as THREE.BufferAttribute
  at.setXYZ(k * 2, from.x, from.y, from.z)
  at.setXYZ(k * 2 + 1, to.x, to.y, to.z)
}

export function lantern(
  r: Rig,
  i: number,
  x: number,
  y: number,
  size: number,
  lift: number,
  roll: number,
  tone: THREE.Color,
  glow: number,
  dim: number,
) {
  stand(r.paper, i, x, y, size, 0, lift, 0, 0, roll)
  stand(r.frame, i, x, y, size, 0, lift, 0, 0, roll)
  col.copy(tone).multiplyScalar(glow).lerp(DARK, dim)
  r.paper.setColorAt(i, col)
  return up(
    b,
    x,
    y,
    0.7 * size * Math.sin(roll),
    lift - 0.7 * size * Math.cos(roll),
    0,
  )
}

export function hang(
  r: Rig,
  i: number,
  at: THREE.Vector3,
  size: number,
  roll: number,
  tone: THREE.Color,
  glow: number,
  dim: number,
) {
  r.paper.setMatrixAt(
    i,
    m.compose(
      at,
      q.copy(PQ).multiply(q2.setFromEuler(e.set(0, 0, roll))),
      sc.setScalar(size),
    ),
  )
  r.frame.setMatrixAt(i, m)
  r.paper.setColorAt(i, col.copy(tone).multiplyScalar(glow).lerp(DARK, dim))
}

export function halo(
  r: Rig,
  i: number,
  x: number,
  y: number,
  size: number,
  tone: THREE.Color,
  power: number,
) {
  flat(r.glow, i, x, y, 1.5, size)
  r.glow.setColorAt(i, col.copy(tone).multiplyScalar(power))
}
