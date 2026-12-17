import type {
  BufferGeometry,
  Material,
  Object3D,
  IUniform,
  WebGLRenderer,
  Texture,
} from 'three'

// Cached geometry, materials and textures retain a renderer's dispose handlers
// even after context loss. Release GPU allocations before the meshes are
// unlinked. Three can upload the same model data on a later visit.
export function release(scene: Object3D, gl: WebGLRenderer) {
  const geometry = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  const textures = new Set<Texture>()
  function texture(value: unknown) {
    const item = value as Texture | null
    if (item?.isTexture && !item.isRenderTargetTexture) textures.add(item)
  }
  scene.traverse((object) => {
    const mesh = object as Object3D & {
      geometry?: BufferGeometry
      material?: Material | Material[]
    }
    if (mesh.geometry) geometry.add(mesh.geometry)
    if (Array.isArray(mesh.material))
      for (const item of mesh.material) materials.add(item)
    else if (mesh.material) materials.add(mesh.material)
  })
  for (const material of materials) {
    for (const value of Object.values(material)) texture(value)
    // Include renderer-provided textures such as the shared lighting lookup.
    const { uniforms } = gl.properties.get(material) as {
      uniforms?: Record<string, IUniform>
    }
    if (uniforms)
      for (const uniform of Object.values(uniforms)) texture(uniform.value)
  }
  for (const item of geometry) item.dispose()
  for (const item of materials) item.dispose()
  for (const item of textures) item.dispose()
}
