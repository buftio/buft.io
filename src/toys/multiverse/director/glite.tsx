import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { Cafe } from '../stage/cafe'
import { Traveller } from '../stage/cast'
import { SetPiece } from '../stage/craft'
import { dessert, silverware } from './tea'
import { Motes } from './effects'
import { Buried } from './dunes'
import { Sky } from './horizon'
import { ease, move, see, type Cue, type Take } from './take'

export function salon(t: Take) {
  t.preRoll = 238
  t.block({ save: { work: { words: t.id === 'sand' ? 2 : 3 } } })
}
export function salonCamera(t: Take) {
  const { id, s, dolly: p } = t
  t.dark = true
  t.grade({ exposure: 0.96, glow: 0.59, warmth: 0.145, sat: 1.04 })
  if (id === 'sand') {
    t.grade({
      exposure: 0.86,
      warmth: 0.35,
      glow: 0.87,
      flare: [0.16, 0.64, 0.26],
    })
    return t.look(
      move(
        see([4.15, 4.78, 10.42], [-0.14, 1.57, -0.51], 36, 12, 11.38, -0.073),
        see([1.76, 0.91, 8.86], [-0.137, 1.85, -0.923], 30.7, 23, 8.87, 0.018),
        p,
      ),
    )
  }
  if (id === 'cord') {
    const k = ease(s, 0.27, 1.82) * 0.837 + 0.163 * p
    t.grade({
      flare: [0.36, 0.7, 0.91 * Math.exp(-(((s - 0.33) / 0.066) ** 2))],
    })
    return t.look(
      move(
        see(
          [2.16, 2.28, -1.05],
          [3.32, 2.415 - 0.18 * ease(s, 0, 0.33), -3.14],
          38,
          19,
          2.29,
          -0.104,
        ),
        see([1.37, 2.25, 4.4], [-0.05, 1.94, -0.54], 32, 11, 4.99, 0.029),
        k,
      ),
    )
  }
  if (id === 'fork')
    return t.look(
      move(
        see([0.76, 2.86, 1.48], [0.232, 1.8, -0.465], 29, 38, 2.22, 0.032),
        see([0.066, 2.28, 1.29], [0.65, 2.43, -1.91], 23, 36, 2.94, -0.02),
        ease(s, 0.1, 1.72) * 0.72 + p * 0.28,
        ease(s, 0.74, 1.19),
      ),
    )
  t.look(
    move(
      see([0.12, 2.8, 1.85], [1.49, 2.48, -2.23], 27, 19, 3.67, 0.06),
      see([-0.16, 2.43, 1.16], [1.19, 2.43, -2.27], 26, 19, 3.05, -0.04),
      p,
    ),
  )
}
export function Glite({ take: t }: Cue) {
  const cafe = useRef<T.Group>(null)
  const lamp = useRef<T.PointLight>(null),
    key = useRef<T.PointLight>(null),
    dawn = useRef<T.DirectionalLight>(null)
  const hand = useRef<T.Group>(null)
  const mouth = useRef<T.Group>(null)
  const tip = new T.Vector3(),
    grip = new T.Vector3()
  const cord = useRef<T.Object3D | undefined>(undefined)
  useFrame(() => {
    const s = t.s
    const k = t.id === 'sand' ? 0 : t.id === 'cord' ? ease(s, 0.295, 0.454) : 1
    if (!cord.current)
      cafe.current!.traverse((o) => {
        if (o.position.y === 0.79 && o.position.z === 0.05) o.visible = false
        if (o.position.x === 1.83 && o.position.y === 1.63) cord.current = o
      })
    if (cord.current) {
      const swing =
        t.id === 'cord' ? ease(s, 0, 0.28) - ease(s, 0.31, 0.567) : 0
      cord.current.scale.y = 1 + swing * 0.44
      cord.current.rotation.z =
        -0.128 * Math.sin(10 * s) * Math.exp(-Math.max(0, s - 0.29) * 1.63)
      if (hand.current) {
        const h = hand.current
        h.position.set(0, 0, 0)
        h.getObjectByName('RightHand')!.getWorldPosition(grip)
        grip.sub(h.getWorldPosition(tip))
        cord.current.localToWorld(tip.set(0, -0.46, 0))
        const exit = ease(s, 0.31, 0.84)
        h.position
          .copy(tip.sub(grip))
          .add(new T.Vector3(0.022 + 1.65 * exit, -0.182 - exit * 1.09, 0.096))
        h.visible = s < 0.82
      }
    }
    const room = cafe.current!
    const shade = room.getObjectByName('Lamp')!
    shade.rotation.z = t.id === 'laugh' ? 0.201 * Math.sin(s * 8 - 1) : 0
    if (t.id === 'laugh' && cord.current) {
      const origin = shade.position
      const angle = shade.rotation.z
      const localX = 1.83 - origin.x,
        localY = 1.63 - origin.y
      cord.current.position.x =
        origin.x + localX * Math.cos(angle) - localY * Math.sin(angle)
      cord.current.position.y =
        origin.y + localY * Math.cos(angle) + localX * Math.sin(angle)
      cord.current.rotation.z = 0.24 * Math.sin(s * 8 - 2)
    }
    room.getObjectByName('LampBulb')!.visible = k > 0.02
    if (t.id === 'sand') {
      room.getObjectByName('Learner')!.visible = room.getObjectByName(
        'Tutor',
      )!.visible = false
      room.getObjectByName('StoolA')!.visible = false
      room.getObjectByName('Room')!.children.at(-1)!.position.y = -1.417
    }
    if (mouth.current) {
      const head = room.getObjectByName('TutorHead')!
      const laugh = 0.5 - 0.5 * Math.cos(s * 24)
      head.rotation.x = -0.09 - 0.23 * laugh
      if (mouth.current.parent !== head) head.add(mouth.current)
      mouth.current.scale.y = 0.47 + 1.06 * laugh
      mouth.current.visible = laugh > 0.066
    }
    lamp.current!.intensity = 22 * k
    key.current!.intensity = 8.34 * k
    dawn.current!.intensity = t.id === 'sand' ? 3.63 : 0.43
  }, 3)
  return (
    <>
      <Sky
        take={t}
        sun={[-0.79, 0.24, -1]}
        high="#592353"
        low="#fd6d29"
        glow="#ffb24e"
        brightness={1.42}
      />
      <group ref={cafe}>
        <Cafe run={t.run} />
      </group>
      {t.id === 'sand' && <Buried take={t} />}
      {t.id !== 'sand' && (
        <group position={[0, 1.491, -0.64]}>
          <SetPiece build={dessert} position={[0, 0.022, 0.072]} />
          <SetPiece
            build={silverware}
            position={[0.776, 0.052, 0.201]}
            rotation-y={0.24}
          />
          <SetPiece
            build={silverware}
            position={[-0.773, 0.049, 0.09]}
            rotation-y={-0.32}
          />
        </group>
      )}
      {t.id === 'cord' && (
        <group ref={hand} rotation={[-0.68, -1.56, 0.36]} scale={1.35}>
          <Traveller run={t.run} />
        </group>
      )}
      {t.id === 'laugh' && (
        <group ref={mouth} position={[0, 0.163, 0.311]}>
          <mesh scale={[0.086, 0.036, 0.016]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color="#300e23" />
          </mesh>
          <mesh position={[0, -0.021, 0.013]} scale={[0.047, 0.012, 0.006]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color="#f05062" />
          </mesh>
        </group>
      )}
      <pointLight
        ref={lamp}
        position={[3.08, 3.13, -2.89]}
        color="#ff912b"
        distance={10}
      />
      <pointLight
        ref={key}
        position={[0.064, 3.86, 0.86]}
        color="#ffbc61"
        distance={8}
      />
      <directionalLight ref={dawn} position={[-8, 4, -9]} color="#ff8231" />
      <Motes
        take={t}
        at={[0, 2, 1]}
        spread={[4, 2, 4]}
        tint="#ffd591"
        wind={0.31}
        size={0.009}
        density={420}
      />
    </>
  )
}
