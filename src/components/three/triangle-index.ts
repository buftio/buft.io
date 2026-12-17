import { BufferAttribute, type BufferGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

export function roundedCube(radius: number) {
  return mergeVertices(new RoundedBoxGeometry(1, 1, 1, 1, radius))
}

/** Preserve shared vertices when packing indexed and non-indexed parts together. */
export function indexTriangles(geometry: BufferGeometry) {
  if (geometry.index) return
  const count = geometry.attributes.position.count
  const index = count > 65535 ? new Uint32Array(count) : new Uint16Array(count)
  for (let i = 0; i < count; i++) index[i] = i
  geometry.setIndex(new BufferAttribute(index, 1))
}
