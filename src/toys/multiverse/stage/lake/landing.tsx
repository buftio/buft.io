import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { half } from '@/three/clay/shaded/model'
import { tug } from '@/travel/river/boat'
import { Cloth } from './cloth'
import { sail, pennant, MillBoat } from '../mill'
import { Drift, ease, Halo, SetPiece, type StageProps } from '../craft'
import { voyage, mast } from './voyage'

export function Landing({ run }: StageProps) {
  const ref = useRef<T.Group>(null)
  const wake = useRef<T.InstancedMesh>(null)
  const fleck = useRef(new T.Object3D())
  useFrame(() => {
    if (!ref.current) return
    const { k, angle, x, z, yaw } = voyage(run)
    const t = run.view.settings.reduced ? 0 : run.t
    ref.current.position.set(x, -0.43 + 0.035 * Math.sin(t * 1.66), z)
    ref.current.rotation.set(
      0.024 * Math.sin(t * 1.27),
      yaw,
      0.025 * Math.cos(t * 1.34),
      'YXZ',
    )
    if (!wake.current) return
    const foam = fleck.current
    const phase = run.beatTime * 18
    wake.current.visible = k < 0.999
    if (!wake.current.visible) return
    const strength = Math.min(1, (1 - k) * 10)
    for (let i = 0; i < 84; i++) {
      const f = (((i % 42) + phase) % 42) / 42
      const d =
        (i < 42 ? -1 : 1) * (0.61 + f * 1.09 + 0.109 * Math.sin(i * 17 + phase))
      const a = angle + 0.108 - 0.69 * f
      const size = (1 - f) * strength * (0.85 + 0.15 * Math.cos(phase + i * 4))
      foam.position.set(
        (7.26 + d) * Math.cos(a),
        -0.432 + 0.041 * size * Math.sin(phase + 7 * i),
        (5.85 + d) * Math.sin(a),
      )
      foam.rotation.y = half - a + 0.15 * Math.cos(i)
      foam.scale.set(0.13 * size, 0.027 * size, 0.046 * size)
      foam.updateMatrix()
      wake.current.setMatrixAt(i, foam.matrix)
    }
    wake.current.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <group ref={ref} scale={0.86}>
        {run.view.beat === 'return' ? (
          <Drift run={run} strength={0.031}>
            <SetPiece build={tug} />
            <group position={[mast, 0, -0.134]}>
              <SetPiece build={sail} />
              <group position={[0, 2.361, -0.085]} rotation-y={Math.PI}>
                <Cloth
                  time={() => (run.view.settings.reduced ? 0 : run.t)}
                  wind={() =>
                    run.view.beat === 'return' && !run.view.settings.reduced
                      ? ease(run.beatTime, 0, 3.9)
                      : 1
                  }
                />
              </group>
              {run.view.save.doors[8] && (
                <>
                  <SetPiece build={pennant} />
                  {[-1, 1].map((side) => (
                    <Halo
                      key={side}
                      at={[1.16 * side, 2.18, -0.092]}
                      color="#ffb44d"
                      size={1.28}
                      strength={0.86}
                    />
                  ))}
                </>
              )}
            </group>
          </Drift>
        ) : (
          <MillBoat run={run} />
        )}
        <Halo
          at={[-0.67, 1.68, -0.62]}
          size={1.65}
          color="#ffb75a"
          strength={0.67}
        />
        <pointLight
          color="#ffb45a"
          intensity={5.1}
          distance={3.7}
          position={[1.34, 2.28, -1.43]}
        />
      </group>
      <instancedMesh
        ref={wake}
        args={[undefined, undefined, 84]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 7, 4]} />
        <meshBasicMaterial
          color="#a3d9ed"
          transparent
          opacity={0.49}
          depthWrite={false}
        />
      </instancedMesh>
    </>
  )
}
