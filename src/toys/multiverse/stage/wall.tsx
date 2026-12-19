import { useMemo, useEffect, useRef } from 'react'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { silkmoth } from '@/travel/river/moth'
import { lantern } from '@/travel/river/buildings'
import { type Model, wood, ink, gold } from '@/three/clay/shaded/model'
import { ease, finishClay, release, SetPiece, type StageProps } from './craft'
import { greatWall } from './citadel'
import { Sign } from './sign'
import { Floor, Horizon } from './ground'

function lamp(m: Model) {
  m.drum(ink, [0, 0.12, 0], 0.72, 0.244)
  m.drum(wood, [0, 0.846, 0], 0.166, 1.541)
  m.drum(gold, [0, 1.51, 0], 0.476, 0.147)
  lantern(m, [0, 2.11, 0], 1.65)
}
export function Shut({ run }: StageProps) {
  const moth = useMemo(() => silkmoth(finishClay), [])
  useEffect(() => () => release(moth.root), [moth])
  const tower = run.view.shot === 3
  return (
    <>
      <Horizon air="#3e4f72" sun="#a0bbda" />
      <Floor type="stone" color="#4d465f" />
      {tower ? (
        <group>
          <SetPiece build={greatWall} />
          <group position={[0, 1.91, 1.292]}>
            <Sign
              head="DAYS WITHOUT AN INVASION"
              line="1"
              width={3.28}
              height={1.5}
            />
          </group>
        </group>
      ) : (
        <>
          <SetPiece build={lamp} />
          <group position={[0.12, 1.942, 0.34]} rotation-z={-0.34} scale={0.61}>
            <primitive object={moth.root} />
          </group>
          <pointLight
            position={[0.63, 2.67, 1.11]}
            intensity={1.472}
            color="#fc8955"
            distance={3}
          />
        </>
      )}
    </>
  )
}
export function Jar({ run }: StageProps) {
  const lid = useRef<T.Group>(null)
  useFrame(() => {
    if (lid.current)
      lid.current.position.y = run.view.settings.reduced
        ? 0
        : 3.3 * (1 - ease(run.since, 0.4, 3.7))
  })
  return (
    <group position={[-0.85, 0.034, 0.05]}>
      <group ref={lid}>
        <mesh position-y={1.06}>
          <cylinderGeometry args={[0.927, 1.091, 2.108, 38]} />
          <meshStandardMaterial
            color="#74c6bc"
            transparent
            opacity={0.264}
            roughness={0.124}
            depthWrite={false}
            metalness={0.49}
          />
        </mesh>
        <mesh position-y={2.122} castShadow>
          <cylinderGeometry args={[0.984, 0.98, 0.183, 36]} />
          <meshStandardMaterial
            color="#af6938"
            roughness={0.46}
            metalness={0.64}
          />
        </mesh>
        <mesh position-y={0.057} rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.091, 0.048, 7, 36]} />
          <meshStandardMaterial color="#98ecdf" transparent opacity={0.41} />
        </mesh>
        <group position={[0, 1.419, 1.006]} rotation-x={-0.041}>
          <Sign line="TAME BLIGHT" width={1.38} height={0.32} base="#453c32" />
        </group>
      </group>
    </group>
  )
}
