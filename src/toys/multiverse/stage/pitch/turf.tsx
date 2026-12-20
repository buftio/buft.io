import { useMemo } from 'react'
import * as T from 'three'
import { stitchedBall } from '@/cameos/kickabout/ball'
import { random } from '@/three/clay/shaded/model'
import { Figurine } from '../craft'

function leather() {
  const { position, color } = stitchedBall(0.24).attributes
  const surface = new T.PolyhedronGeometry(
    Array.from(position.array),
    Array.from({ length: position.count }, (_, i) => i),
    0.24,
    3,
  )
  const count = surface.attributes.position.count
  const colors = new T.BufferAttribute(new Float32Array(count * 3), 3)
  for (let i = 0; i < count; i++)
    colors.copyAt(
      i,
      color as T.BufferAttribute,
      Math.floor((i * position.count) / count),
    )
  return surface.setAttribute('color', colors)
}
export function Leather() {
  return <Figurine build={leather} />
}

export function Turf({ visible }: { visible: boolean }) {
  const { blades, tips } = useMemo(() => {
    const rnd = random(1127)
    const pts = [],
      colors = []
    for (let i = 0; i < 6500; i++) {
      const x = (rnd() - 0.5) * 3.8,
        z = 4.45 + rnd() * 2.56
      if (Math.hypot(x, z - 5.5) < 0.249) continue
      const h = 0.028 + rnd() * 0.055,
        w = 0.003 + rnd() * 0.005
      pts.push(
        x - w,
        0,
        z,
        x + w,
        0,
        z,
        x + (rnd() - 0.5) * 0.037,
        h,
        z - 0.012,
      )
      const v = 0.22 + 0.65 * rnd()
      colors.push(
        0.014,
        0.08,
        0.053,
        0.018,
        0.09,
        0.032,
        0.14 * v,
        0.57 * v,
        0.21 * v,
      )
    }
    return { blades: new Float32Array(pts), tips: new Float32Array(colors) }
  }, [])
  return (
    <mesh visible={visible}>
      <bufferGeometry onUpdate={(geometry) => geometry.computeVertexNormals()}>
        <bufferAttribute attach="attributes-position" args={[blades, 3]} />
        <bufferAttribute attach="attributes-color" args={[tips, 3]} />
      </bufferGeometry>
      <meshStandardMaterial vertexColors side={T.DoubleSide} roughness={0.45} />
    </mesh>
  )
}
