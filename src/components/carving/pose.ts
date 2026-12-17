import { Quaternion, Vector3, Vector4 } from 'three'
import { extent, trace, stock, type Contact, type XYZ } from './field.ts'
import { type Block, type Tool, radius, strike } from './block.ts'

export const cos = 0.79
export const sin = Math.sqrt(1 - cos * cos)
export const bench = -0.62
export const top = bench + 0.207
export const unit = 1.824 / extent
export const centerZ = ((top + extent * unit) * sin) / cos

const right = new Vector3(1, 0, 0)
const up = new Vector3(0, sin, -cos)
export const towards = new Vector3(0, cos, sin)
const home = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -0.51)

export type Tip = { x: number; z: number; pressure: number }
export function point(x: number, z: number, pressure = 1): Tip {
  return { x, z, pressure }
}

// The model and the picking rays share this transform. Screen x and z are
// mat coordinates. The distance field is centred on zero and uses cell units.
export class Pose {
  readonly bounds = new Vector4(-4, 4, -4, 4)
  readonly rotation = home.clone()
  readonly center = new Vector3()
  readonly ray = new Vector3()
  readonly localX = new Vector3()
  readonly localY = new Vector3()
  version = 0
  private from = new Vector3()
  constructor(saved?: number[]) {
    if (saved) this.rotation.fromArray(saved).normalize()
    this.align()
  }
  private align() {
    const inverse = this.rotation.clone().invert()
    this.ray.copy(towards).negate().applyQuaternion(inverse)
    this.localX.copy(right).applyQuaternion(inverse)
    this.localY.copy(up).negate().applyQuaternion(inverse)
    const y = new Vector3(0, 1, 0).applyQuaternion(inverse)
    const span =
      (Math.abs(y.x) + Math.abs(y.y) + Math.abs(y.z)) * (extent - 3.7) + 3.7
    this.center.copy(towards).multiplyScalar((top + span * unit) / cos)
    this.version++
  }
  home() {
    this.rotation.copy(home)
    this.align()
  }
  turn(dx: number, dy: number) {
    this.rotation.premultiply(new Quaternion().setFromAxisAngle(up, dx))
    this.rotation
      .premultiply(new Quaternion().setFromAxisAngle(right, dy))
      .normalize()
    this.align()
  }
  face(hit: Contact) {
    const { x, y, z } = hit.point
    const largest = Math.max(Math.abs(x), Math.abs(y), Math.abs(z))
    const n =
      largest === Math.abs(x)
        ? new Vector3(Math.sign(x), 0, 0)
        : largest === Math.abs(y)
          ? new Vector3(0, Math.sign(y), 0)
          : new Vector3(0, 0, Math.sign(z))
    n.applyQuaternion(this.rotation)
    this.rotation
      .premultiply(new Quaternion().setFromUnitVectors(n, towards))
      .normalize()
    // Square the most horizontal edge, without flipping the face upside down.
    const across = [
      new Vector3(1, 0, 0),
      new Vector3(0, 1, 0),
      new Vector3(0, 0, 1),
    ]
      .map((v) => v.applyQuaternion(this.rotation))
      .sort((a, b) => Math.abs(b.x) - Math.abs(a.x))[0]
    const angle = Math.atan(across.dot(up) / across.x)
    this.rotation
      .premultiply(new Quaternion().setFromAxisAngle(towards, -angle))
      .normalize()
    this.align()
  }
  world(p: XYZ, to = new Vector3()) {
    return to
      .copy(p)
      .multiplyScalar(unit)
      .applyQuaternion(this.rotation)
      .add(this.center)
  }
  direction(n: XYZ, to = new Vector3()) {
    return to.copy(n).applyQuaternion(this.rotation)
  }
  origin(x: number, z: number) {
    return this.from
      .copy(this.ray)
      .multiplyScalar(-134)
      .addScaledVector(this.localX, x / unit)
      .addScaledVector(this.localY, (z * cos) / unit)
  }
  hit(block: Block, p: Tip) {
    return block.hit(this.origin(p.x, p.z), this.ray)
  }
  within(p: Tip) {
    // Keep a stroke in carving mode if it starts in a gap. A slight
    // allowance around the original outline lets a cut enter from the air.
    const b = this.bounds
    if (p.x < b.x || p.x > b.y || p.z * cos < b.z || p.z * cos > b.w)
      return false
    return !!trace(stock, this.origin(p.x * 0.906, p.z * 0.906), this.ray)
  }
  surface(block: Block, p: Tip) {
    return trace(block.field, this.origin(p.x, p.z), this.ray)
  }
}

export function sweep(
  block: Block,
  pose: Pose,
  tool: Tool,
  from: Tip,
  to: Tip,
) {
  const dx = to.x - from.x,
    dz = to.z - from.z
  const distance = Math.hypot(dx, dz * cos) / unit
  const samples = Math.max(1, Math.ceil(distance / (radius[tool] * 0.19)))
  let hit: Contact | null = null
  let volume = 0
  for (let k = 1; k <= samples; k++) {
    const t = k / samples
    block.advance(distance / samples)
    hit = block.hit(pose.origin(from.x + t * dx, from.z + t * dz), pose.ray)
    if (hit)
      volume += block.cut(
        strike(
          hit,
          pose.ray,
          tool,
          from.pressure + t * (to.pressure - from.pressure),
        ),
      )
  }
  return { hit, volume }
}
