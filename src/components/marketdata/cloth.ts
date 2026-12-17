import {
  BufferAttribute,
  DynamicDrawUsage,
  MathUtils,
  PlaneGeometry,
} from 'three'
import {
  apron,
  bundleRadius,
  head,
  rugLength,
  rugWidth,
} from './loom-motion.ts'

const across = 6
const along = 96
const core = 0.034
const pitch = (bundleRadius ** 2 - core ** 2) / (2 * rugLength)
const sag = (z: number) => -0.227 * MathUtils.smoothstep(z, 0.21, 1.22)
const rise = (length: number) => Math.sqrt(core ** 2 + 2 * pitch * length)

export function clothGeometry() {
  const shape = new PlaneGeometry(rugWidth, rugLength, across, along)
  for (const part of Object.values(shape.attributes))
    if (part instanceof BufferAttribute) part.setUsage(DynamicDrawUsage)
  return shape
}

// The front hem always owns the same end of the print. The unwoven rows
// stay inside the mill and each pass feeds a new strip under the roller.
export function shapeCloth(shape: PlaneGeometry, woven: number, wound: number) {
  const { position, uv } = shape.attributes
  const flat = rugLength * (woven - wound)
  const r = rise(rugLength * wound)
  const advance = (apron - head) * MathUtils.smootherstep(wound, 0, 1)
  for (let row = 0; row <= along; row++) {
    const f = row / along
    const distance = f * rugLength * woven
    const turn = distance - flat
    let y = sag(Math.min(distance, flat)),
      z = distance
    if (turn > 0) {
      // A spiral tightens towards the core. Its outer radius grows with the
      // length taken up, so the printed face travels around the roll.
      const inner = rise(Math.max(0, rugLength * woven - distance))
      const angle = (r - inner) / pitch
      y += r - Math.cos(angle) * inner
      z = flat + Math.sin(angle) * inner
    }
    for (let col = 0; col <= across; col++) {
      const index = row * (across + 1) + col
      const edge = Math.abs(col / across - 0.5) * 2
      const hem =
        0.021 * edge ** 4 * f ** 4 * (1 - MathUtils.smoothstep(wound, 0, 0.12))
      position.setY(index, y + hem)
      position.setZ(index, z + advance)
      uv.setY(index, woven * (1 - f))
    }
  }
  position.needsUpdate = uv.needsUpdate = true
  shape.computeVertexNormals()
  return { y: sag(flat), z: flat + advance, radius: r }
}
