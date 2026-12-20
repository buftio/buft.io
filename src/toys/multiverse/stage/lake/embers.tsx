import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { ease, Halo, type StageProps } from '../craft'

export function HandOff({ run, at }: StageProps & { at: number }) {
  const spark = useRef<T.Group>(null)
  const source = useRef(new T.Vector3())
  useFrame(() => {
    const tip = spark.current
    if (!tip) return
    const s = run.since - at
    tip.visible = s > -0.76 && s < 0.21 && !run.view.settings.reduced
    if (!tip.visible) return
    const from = tip.parent!.worldToLocal(source.current.set(-0.85, 0.71, 0.05))
    const k = ease(s, -0.76, 0.1)
    tip.position.copy(from).multiplyScalar(1 - k)
    tip.position.y += Math.sin(k * Math.PI) * 0.69
    tip.scale.setScalar(ease(s, -0.76, -0.65) * (1 - ease(s, 0.04, 0.21)))
  })
  return (
    <group ref={spark}>
      <mesh>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshBasicMaterial color="#ffefb2" />
      </mesh>
      <Halo at={[0, 0, 0]} size={1.15} color="#ffad33" />
    </group>
  )
}

export function Shavings({ run }: StageProps) {
  const swarm = useRef<T.InstancedMesh>(null)
  const flake = useRef(new T.Object3D())
  useFrame(() => {
    if (!swarm.current || !swarm.current.parent?.visible) return
    const piece = flake.current
    for (let i = 0; i < 26; i++) {
      const age = (run.since * 1.72 + i * 0.618) % 1
      const angle = i * 7.41
      piece.position.set(
        age * 0.17 * Math.sin(angle),
        age * (0.12 + 0.13 * Math.cos(angle)) - 0.46 * age * age,
        age * (0.12 + 0.04 * Math.sin(i)),
      )
      piece.scale.setScalar((1 - age) * 0.009)
      piece.rotation.set(i, age * 7, i * 3)
      piece.updateMatrix()
      swarm.current.setMatrixAt(i, piece.matrix)
    }
    swarm.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh
      ref={swarm}
      args={[undefined, undefined, 26]}
      frustumCulled={false}
    >
      <octahedronGeometry />
      <meshBasicMaterial color="#ffc572" />
    </instancedMesh>
  )
}
