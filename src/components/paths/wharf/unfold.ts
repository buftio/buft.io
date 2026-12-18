import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three'
import { parts } from './model'

// Each section keeps the original vertex buffers. Only the order of the
// triangles changes when the house opens. Keep the lamps on their fixtures.
function joints(root: Group) {
  const groups = parts.map(() => new Group())
  for (const solid of [...root.children]) {
    if (!(solid instanceof Mesh)) {
      groups[parts.indexOf('roof')].add(solid)
      continue
    }
    const shape: BufferGeometry = solid.geometry
    const index = shape.index!.array
    if (!shape.boundingSphere) shape.computeBoundingSphere()
    solid.visible = false
    groups.forEach((group, i) => {
      const ranges = shape.groups.filter((r) => r.materialIndex === i)
      if (!ranges.length) return
      const length = ranges.reduce((n, r) => n + r.count, 0)
      const indices =
        index instanceof Uint32Array
          ? new Uint32Array(length)
          : new Uint16Array(length)
      let at = 0
      for (const { start, count } of ranges) {
        indices.set(index.subarray(start, start + count), at)
        at += count
      }
      const g = new BufferGeometry()
      g.attributes = { ...shape.attributes }
      g.setIndex(new BufferAttribute(indices, 1))
      g.boundingSphere = shape.boundingSphere!.clone()
      const mesh = new Mesh(g, solid.material)
      mesh.frustumCulled = false
      mesh.renderOrder = solid.renderOrder
      group.add(mesh)
    })
  }
  root.add(...groups)
  return groups
}

export function ease(t: number) {
  t = Math.min(1, Math.max(0, t))
  return t * t * (3 - 2 * t)
}

// The sill tips toward the viewer, the eaves lift first, then the two
// sides turn around their outside jambs as the camera clears the threshold.
export function unfold(root: Group) {
  const [pier, west, east, roof, front, sign] = joints(root)
  return (t: number, halfWidth: number, halfHeight: number) => {
    const lift = ease(t / 0.86)
    const door = ease((t - 0.09) / 0.88)
    const floor = ease(t / 0.83)
    const counter = ease((t - 0.038) / 0.84)
    const height = halfHeight + 2.85
    const angle = door * 1.11
    roof.position.y = lift * height
    roof.rotation.x = -lift * 0.31
    sign.position.y = ease(t / 0.73) * (height + 1.05)
    pier.position.y = -floor * (height + 1.98)
    pier.rotation.x = floor * 0.49
    front.position.y = -counter * (height + 0.81)
    front.rotation.x = counter * 0.16
    for (const part of [west, east]) {
      const s = part === west ? -1 : 1
      part.rotation.y = s * angle
      part.position.x =
        s * (1.6 * (1 - Math.cos(angle)) + door * (halfWidth + 1.65))
      part.position.z = Math.sin(angle) * 1.6
    }
  }
}
