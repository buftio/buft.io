import { MeshBasicMaterial } from 'three'
import type { Clay } from '../../three/clay/painted'

const finish = new MeshBasicMaterial({ vertexColors: true, toneMapped: false })

export function Miniature({ parts }: { parts: ReturnType<Clay['finish']> }) {
  return (
    <mesh material={finish}>
      <bufferGeometry {...parts} />
    </mesh>
  )
}
