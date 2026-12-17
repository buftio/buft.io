import { type Block } from './block.ts'
import { cos, type Pose, type Tip, unit } from './pose.ts'

export class Score {
  private path: Tip[] = []
  private distance = 0
  private count = 0
  reset() {
    this.path.length = 0
    this.distance = this.count = 0
  }
  move(p: Tip, removed: number) {
    if (this.distance > 8) return
    const a = this.path.at(-1)
    if (a) {
      const step = Math.hypot(p.x - a.x, (p.z - a.z) * cos)
      if (step < 0.018) return
      this.distance += step
    }
    this.path.push(p)
    this.count += removed
  }
  // An edge-to-edge score can cleave the stone. A curved mark, interior
  // line, or a stroke that ends inside a hole stays a shallow engraving.
  plane(block: Block, pose: Pose) {
    const path = this.path
    const p = path[0],
      q = path.at(-1)
    if (!p || !q || this.distance < 0.48 || this.distance > 8 || !this.count)
      return null
    const dx = q.x - p.x,
      dy = (q.z - p.z) * cos,
      length = Math.hypot(dx, dy)
    if (length < 0.48 || this.distance > 1.1 * length) return null
    const x = dx / length,
      y = dy / length
    const tolerance = Math.min(0.16, 0.041 + 0.034 * length)
    for (const a of path)
      if (Math.abs((a.x - p.x) * y - (a.z - p.z) * cos * x) > tolerance)
        return null
    const at = (d: number) =>
      block.hit(pose.origin(p.x + x * d, p.z + (y * d) / cos), pose.ray)
    if (at(-0.235)) return null
    for (let d = 0.31; d < 6.32; d += 0.12) if (at(-d)) return null
    let far = 0
    for (let d = 6.36; d >= 0.28; d -= 0.078)
      if (at(d)) {
        far = d
        break
      }
    // A long stroke can cross only a small corner when trimming a bevel.
    if (far < 0.32) return null
    const split =
      length >= 0.89 &&
      far < length - 0.068 &&
      !at(length) &&
      !at(length - 0.068)
    const axis = pose.localX
      .clone()
      .multiplyScalar(y)
      .addScaledVector(pose.localY, -x)
    return {
      axis,
      offset: (p.x * y - p.z * cos * x) / unit,
      start: p,
      theta: Math.atan2(dy, dx),
      width: far + 0.136,
      split,
    }
  }
}
