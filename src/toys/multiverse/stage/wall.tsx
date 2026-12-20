import { cadetGeometry } from '@/cameos/academy/folk'
import { has } from '../story/types'
import { useMemo, useEffect, useRef } from 'react'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { silkmoth } from '@/travel/river/moth'
import { lantern } from '@/travel/river/buildings'
import { type Model, wood, ink, gold } from '@/three/clay/shaded/model'
import {
  ease,
  Figurine,
  Halo,
  finishClay,
  release,
  SetPiece,
  type StageProps,
} from './craft'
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

function watchtower(m: Model) {
  greatWall(m, false)
  for (const side of [-1, 1]) {
    const x = 1.96 * side
    m.drum(ink, [x, 1.94, 1.22], 0.218, 0.654)
    m.drum(gold, [x, 2.32, 1.22], 0.34, 0.27, undefined, 0.35, 0.05, 9)
    m.ring(gold, [x, 1.66, 1.22], 0.236, [Math.PI / 2, 0, 0])
    for (const d of [-1, 1])
      m.drum(wood, [x + d * 0.155, 1.94, 1.419], 0.028, 0.62)
    for (let j = 0; j < 3; j++) {
      m.box(
        '#1a1b2e',
        [side * (2.43 + j * 0.55), 2.39, -0.873],
        [0.11, 0.57, 0.06],
      )
      m.box(
        '#1a1b2e',
        [side * 3.61, 2.86 - j * 0.96, 1.19],
        [0.12, 0.48, 0.053],
      )
    }
  }
}

export function Notice({ run }: StageProps) {
  const lamps = useRef<T.Group>(null)
  const scout = useRef<T.Group>(null)
  const entered = useRef(0)
  const { selected, save, settings } = run.view
  const looking = selected?.id === 'greatwall'
  const read = has(save, 'wall')
  const restored = has(save, 'mark')
  useFrame(() => {
    if (!looking) entered.current = run.t
    const t = run.t - entered.current
    lamps.current!.children.forEach((lamp, i) => {
      const off = 0.76 + i * 0.45
      const dim = restored
        ? 0
        : read
          ? 1
          : looking && !settings.reduced
            ? ease(t, off, off + 0.15)
            : 0
      const glow = lamp.children[0]
      glow.visible = dim < 1
      glow.scale.y = 1 - dim
    })
    const guard = scout.current!
    const turn = settings.reduced ? +read : read ? 1 : ease(t, 0.83, 1.59)
    guard.rotation.y = 0.86 - 1.69 * turn
    guard.rotation.x = -(0.26 + 0.32 * turn)
    guard.rotation.z = settings.reduced ? 0 : 0.057 * Math.sin(run.t * 3.9)
  })
  return (
    <group position={[-10.55, 0, 2.59]} rotation-y={0.77}>
      <SetPiece build={watchtower} />
      <group position={[0, 1.91, 1.292]}>
        <Sign
          head="DAYS WITHOUT AN INVASION"
          line="3,653"
          width={3.28}
          height={1.5}
        />
      </group>
      <group ref={lamps}>
        {[-1, 1].map((d) => (
          <group key={d} position={[1.96 * d, 1.94, 1.22]}>
            <group>
              <mesh>
                <cylinderGeometry args={[0.234, 0.234, 0.478, 12]} />
                <meshBasicMaterial color="#fff3ae" />
              </mesh>
              <Halo at={[0, 0, 0.23]} size={1.37} strength={0.94} />
            </group>
          </group>
        ))}
      </group>
      <group ref={scout} position={[-2.45, 0.04, 1.67]}>
        <Figurine build={cadetGeometry} scale={1.17} />
      </group>
    </group>
  )
}
