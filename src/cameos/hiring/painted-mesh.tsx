import { MeshBasicMaterial } from 'three'
import type { Painted } from '../../three/clay/painted'

const finish = new MeshBasicMaterial({ vertexColors: true, toneMapped: false })

export function PaintedMesh({
  parts,
}: {
  parts: ReturnType<Painted['finish']>
}) {
  return (
    <mesh material={finish}>
      <bufferGeometry {...parts} />
    </mesh>
  )
}
