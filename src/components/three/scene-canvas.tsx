'use client'

import { Canvas, useThree } from '@react-three/fiber'
import { useLayoutEffect, type ComponentProps, type ReactNode } from 'react'
import type {
  BufferGeometry,
  Material,
  Object3D,
  IUniform,
  WebGLRenderer,
  Texture,
} from 'three'

// Cached geometry, materials and textures retain a renderer's dispose handlers
// even after context loss. Release GPU allocations before Fiber unlinks the
// meshes. Three can upload the same model data on a later visit.
function release(scene: Object3D, gl: WebGLRenderer) {
  const geometry = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  const textures = new Set<Texture>()
  function texture(value: unknown) {
    if ((value as Texture | null)?.isTexture) textures.add(value as Texture)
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

function Lifetime({ children }: { children: ReactNode }) {
  const scene = useThree((state) => state.scene)
  const renderer = useThree((state) => state.gl)
  useLayoutEffect(() => () => release(scene, renderer), [scene, renderer])
  return children
}

export function SceneCanvas({
  children,
  ...props
}: ComponentProps<typeof Canvas>) {
  return (
    <Canvas {...props}>
      <Lifetime>{children}</Lifetime>
    </Canvas>
  )
}
