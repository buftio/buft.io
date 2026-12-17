import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { chunks, count, distance, extent } from './field'
import { Surface } from './surface'
import { cos, sin } from './pose'

// The live tiles share a border. Weld those vertices by their original
// lattice address so the file contains one continuous mesh.
export async function model(field: Int8Array, rotation: THREE.Quaternion) {
  const surface = new Surface(true)
  const map = new Uint32Array(count)
  const positions: number[] = [],
    normals: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const scale = 0.1 / (extent * 2)
  for (let tile = 0; tile < chunks; tile++) {
    const {
      ids,
      positions: p,
      normals: n,
      indices: tri,
      length,
    } = surface.build(field, tile)
    for (let i = 0; i < length; i++) {
      const at = tri[i],
        key = ids![at]
      if (!map[key]) {
        const j = at * 3,
          x = p[j],
          y = p[j + 1],
          z = p[j + 2]
        positions.push(x * scale, y * scale, z * scale)
        normals.push(n[j], n[j + 1], n[j + 2])
        const band = Math.cos(
          0.066 * x +
            0.18 * y +
            0.129 * z +
            Math.sin(x * 0.15) +
            Math.cos(y * 0.17),
        )
        const cut = THREE.MathUtils.clamp(-distance(x, y, z) * 0.15, 0, 1)
        const tint = 0.02 * band + 0.04 * cut
        colors.push(0.096 + tint, 0.241 + tint, 0.222 + tint)
        map[key] = positions.length / 3
      }
      indices.push(map[key] - 1)
    }
  }
  if (!indices.length) throw new Error('No stone left')
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  )
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.applyQuaternion(rotation).rotateX(Math.atan2(cos, sin)).center()
  const material = new THREE.MeshStandardMaterial({
    roughness: 0.63,
    vertexColors: true,
  })
  const stone = new THREE.Mesh(geometry, material)
  stone.name = 'Soapstone'
  try {
    const bytes = await new GLTFExporter().parseAsync(stone, { binary: true })
    if (!(bytes instanceof ArrayBuffer))
      throw new Error('Unexpected model format')
    return new Blob([bytes], { type: 'model/gltf-binary' })
  } finally {
    geometry.dispose()
    material.dispose()
  }
}
