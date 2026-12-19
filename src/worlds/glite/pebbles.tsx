import { useLayoutEffect, useRef } from 'react'
import { Color, InstancedMesh, Object3D } from 'three'

type Vec3 = [number, number, number]
export type Piece = [
  color: string,
  position: Vec3,
  scale: Vec3,
  rotation?: Vec3,
]

export function Pebbles({
  pieces,
  shape = 'small',
}: {
  pieces: Piece[]
  shape?: 'small' | 'smooth' | 'ring' | 'grain'
}) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current!
    const part = new Object3D()
    const color = new Color()
    pieces.forEach(([tint, position, scale, rotation = [0, 0, 0]], i) => {
      part.position.set(...position)
      part.rotation.set(...rotation)
      part.scale.set(...scale)
      part.updateMatrix()
      mesh.setMatrixAt(i, part.matrix)
      mesh.setColorAt(i, color.set(tint))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [pieces, shape])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pieces.length]}>
      {shape === 'ring' ? (
        <torusGeometry args={[0.19, 0.012, 5, 16]} />
      ) : (
        <sphereGeometry
          args={
            shape === 'grain'
              ? [1, 6, 4]
              : shape === 'smooth'
                ? [1, 24, 16]
                : [1, 16, 10]
          }
        />
      )}
      <meshStandardMaterial roughness={shape === 'ring' ? 1 : 0.9} />
    </instancedMesh>
  )
}
