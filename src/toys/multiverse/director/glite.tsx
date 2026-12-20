import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { Cafe } from '../stage/cafe'
import { Carrier, Kindle } from './carried'
import { SetPiece } from '../stage/craft'
import { dessert, silverware } from './tea'
import { Motes } from './effects'
import { Buried } from './dunes'
import { Sky } from './horizon'
import { ease, move, see, type Cue, type Take } from './take'

export function salon(t: Take) {
  t.preRoll = 238
  t.block({
    save: {
      pack: t.id === 'cord' ? ['Paper lantern'] : [],
      work: { words: t.id === 'sand' ? 2 : 3 },
    },
  })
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
    const higher = ease(s, 0.281, 1.193)
    const sweep = ease(s, 1.046, 3.334)
    const heat = ease(s, 0.93, 1.55)
    t.grade({
      flare: [
        0.5 + 0.171 * sweep,
        0.622,
        0.63 * Math.exp(-(((s - 1.198) / 0.183) ** 2)),
      ],
      warmth: -0.42 + 0.69 * heat,
      exposure: 0.574 + 0.43 * heat,
      glow: 0.657 + 0.14 * heat,
    })
    const hand = move(
      see([1.52, 1.399, 0.238], [2.886, 1.491, -0.957], 38, 24, 1.894, -0.061),
      see([1.83, 1.947, -0.211], [3.189, 2.932, -3.213], 37, 17, 3.338, -0.116),
      higher,
      ease(s, 0.53, 1.169),
    )
    const lens = move(
      hand,
      see([0.953, 1.77, 5.78], [0.862, 2.011, -0.689], 34.7, 9, 5.89, 0.019),
      sweep,
      ease(s, 1.32, 2.91),
    )
    lens.from[0] += 0.548 * Math.sin(Math.PI * sweep)
    lens.from[2] += 0.326 * p
    return t.look(lens)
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
      see(
        [0.12, 2.8, 1.85],
        t.notes.square ? [0.903, 2.54, -2.39] : [1.49, 2.48, -2.23],
        t.notes.square ? 32 : 27,
        19,
        3.67,
        0.06,
      ),
      see(
        [-0.16, 2.43, 1.16],
        t.notes.square ? [0.924, 2.516, -2.41] : [1.19, 2.43, -2.27],
        t.notes.square ? 31 : 26,
        19,
        3.05,
        -0.04,
      ),
      p,
    ),
  )
}
export function Glite({ take: t }: Cue) {
  const cafe = useRef<T.Group>(null)
  const lamp = useRef<T.PointLight>(null),
    key = useRef<T.PointLight>(null),
    dawn = useRef<T.DirectionalLight>(null)
  const lantern = useRef<T.Group>(null)
  const bearer = useRef<T.Group>(null)
  const mouth = useRef<T.Group>(null)
  const cord = useRef<T.Object3D | undefined>(undefined)
  useFrame(() => {
    const s = t.s
    const k = t.id === 'sand' ? 0 : t.id === 'cord' ? ease(s, 1.069, 1.377) : 1
    if (!cord.current)
      cafe.current!.traverse((o) => {
        if (o.position.y === 0.79 && o.position.z === 0.05) o.visible = false
        if (o.position.x === 1.83 && o.position.y === 1.63) cord.current = o
      })
    if (cord.current) {
      const swing =
        t.id === 'cord'
          ? 0.25 * (ease(s, 0.786, 1.087) - ease(s, 1.18, 1.53))
          : 0
      cord.current.scale.y = 1 + swing * 0.44
      cord.current.rotation.z =
        -0.128 * Math.sin(7 * s) * k * Math.exp(-Math.max(0, s - 1.249) * 1.22)
      if (bearer.current) {
        const turn = ease(s, 1.54, 3.39)
        bearer.current.rotation.y = -2.034 + 0.853 * turn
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
    key.current!.intensity =
      t.id === 'cord' ? 9.512 * ease(s, 1.201, 1.946) : 8.34 * k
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
        <>
          <group ref={bearer} position={[3.896, 0, -0.953]} scale={1.773}>
            <Carrier take={t} power={0.698} light={lantern} />
          </group>
          <Kindle
            take={t}
            lamp={lantern}
            start={0.329}
            end={1.147}
            to={[3.17, 3.208, -3.183]}
            bow={[-0.204, 0.232, 0.123]}
            size={1.412}
          />
        </>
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
