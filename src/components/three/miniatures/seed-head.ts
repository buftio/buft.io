import * as THREE from 'three'

const stemHeight = 0.226

// Fit the seed head to the bottom face, ignoring handles, overhangs and
// moving parts. The bottom of the stem is the pivot that rides the water.
export function seedHead(
  base: THREE.BufferGeometry,
  part: THREE.BufferGeometry,
) {
  const { position, color } = base.attributes
  base.computeBoundingBox()
  const floor = base.boundingBox!.min.y
  const foot = new THREE.Box3()
  const p = new THREE.Vector3()
  const shade = new THREE.Color()
  for (let i = 0; i < position.count; i++) {
    const dy = position.getY(i) - floor
    if (dy <= 0.009) foot.expandByPoint(p.fromBufferAttribute(position, i))
    if (dy > 0.09) continue
    const contact = 1 - THREE.MathUtils.smoothstep(dy, 0, 0.09)
    shade.fromBufferAttribute(color, i).multiplyScalar(1 - 0.59 * contact)
    color.setXYZ(
      i,
      shade.r + 0.196 * contact,
      shade.g + 0.037 * contact,
      shade.b,
    )
  }
  const offset = foot.getCenter(new THREE.Vector3())
  offset.y = floor - stemHeight
  let maxSlopeSq = 0,
    width = 0,
    depth = 0,
    radiusSq = 0
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).sub(offset)
    const r2 = p.x * p.x + p.z * p.z
    maxSlopeSq = Math.max(maxSlopeSq, r2 / (p.y * p.y))
    if (p.y > stemHeight + 0.106) continue
    width = Math.max(width, Math.abs(p.x))
    depth = Math.max(depth, Math.abs(p.z))
    radiusSq = Math.max(radiusSq, r2)
  }
  const fixed = Math.atan(Math.sqrt(maxSlopeSq))
  part.computeBoundingSphere()
  const swept = part.boundingSphere!
  // Clear the tangent to the moving part's bounding sphere as well as the
  // fixed body. The lowest point of the football's orbit is below its rings.
  function clearance(pose: THREE.Matrix4) {
    p.copy(swept.center).applyMatrix4(pose).sub(offset)
    const r = swept.radius * pose.getMaxScaleOnAxis()
    const center = Math.atan2(Math.hypot(p.x, p.z), p.y)
    const half = Math.asin(Math.min(1, r / p.length()))
    return Math.max(fixed, center + half) + 0.022
  }
  const head = petals(offset, width, depth, Math.sqrt(radiusSq))
  return { head, offset, clearance }
}

function petals(
  offset: THREE.Vector3,
  width: number,
  depth: number,
  radius: number,
) {
  const floor = offset.y + stemHeight
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const segments = 60
  const amber = new THREE.Color()
  function ring(
    y: number,
    size: number,
    lip: number,
    flute: number,
    paint: string,
  ) {
    const start = positions.length / 3
    amber.set(paint)
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2
      const s = Math.sin(a),
        c = Math.cos(a)
      const ridge = 0.5 + 0.5 * Math.cos(10 * a)
      const crest = ridge * (0.83 + 0.17 * Math.cos(3 * a + 0.9))
      // A circle clipped to the foot’s width and depth also fits the long loom.
      const rim = Math.min(radius, width / Math.abs(c), depth / Math.abs(s))
      const r = rim * size + lip + 0.42 * flute * crest
      positions.push(
        offset.x + c * r,
        floor + y + flute * crest,
        offset.z + s * r,
      )
      const light =
        (1 - 0.31 * c + 0.14 * s) * (0.38 + 0.69 * crest + 0.37 * ridge ** 4)
      colors.push(amber.r * light, amber.g * light, amber.b * light)
      if (start) {
        const here = start + i,
          next = start + ((i + 1) % segments)
        indices.push(
          here - segments,
          here,
          next - segments,
          here,
          next,
          next - segments,
        )
      }
    }
  }
  ring(-stemHeight, 0, 0.018, 0, '#491421')
  ring(-0.135, 0.65, 0.032, 0.032, '#861927')
  ring(-0.078, 1, 0.027, 0.059, '#ed4219')
  ring(-0.017, 1, 0.042, 0.112, '#ff8312')
  ring(0, 1, 0.038, 0.102, '#fff29a')
  ring(-0.002, 1, 0.029, 0, '#c04d19')
  ring(0, 0.54, 0, 0, '#42121a')
  const head = new THREE.BufferGeometry()
  head.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  head.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  head.setIndex(indices)
  head.computeVertexNormals()
  return head
}
