'use client'
import { openCafe } from './opening'
import { cafeFrame } from './framing'
import { Handoff } from '../../travel/flight/handoff'
import { SetPiece, useArrival } from '../../three/arrival'
import { FirstFrame } from '../../three/canvas/first-frame'
import { useTravelCamera } from '../../three/travel-camera'
import { useTravel } from '../../travel/world-travel'

import { BaseShadow } from '../../three/props/base-shadow'
import { Frames } from '../../three/canvas/frames'
import { Steam } from '../../three/props/steam'
import { PreparedCanvas } from '../../three/canvas/prepared-canvas'
import { createPortal, useFrame, useLoader, useThree } from '@react-three/fiber'
import { useAnimations } from '@react-three/drei'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from 'react'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import {
  Color,
  Group,
  MathUtils,
  Vector3,
  type DirectionalLight,
  type Object3D,
} from 'three'
import { Rug } from '../../carpet/rug'
import { swatch } from '../../carpet/weave'
import { dressFriends } from '../../cameos/cafe/friends'
import { details, mountDetails, StillLife } from '../../three/clay/sculpture'
import {
  dressCafe,
  strawberry,
  teapotAndCoffee,
} from '../../cameos/cafe/patisserie'
import { shortcake } from '../../cameos/shortcake/shortcake'
import { Sugar } from './sugar'
import { tableRig, useTableTalk } from './table-talk'
import { LampLight, CafeFloor, CafeShadows } from './lighting'
import { Garland } from './garland'
import { Pebbles, type Piece } from './pebbles'
import { DesertEnvironment, DesertHat } from './desert'
import { cafeModel } from '@/lib/models'

type Props = {
  carpet: string
  handle: RefObject<HTMLButtonElement | null>
  corrected: boolean
  evening: boolean
  paused: boolean
  onReady: () => void
  onLamp: () => void
  onSwap: () => void
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
if (typeof window !== 'undefined') useLoader.preload(loader, cafeModel)

export function clearCafe() {
  useLoader.clear(loader, cafeModel)
}

const sand: Piece[] = [
  ['#e2b066', [0, 0.05, 0], [0.36, 0.09, 0.34]],
  ['#eac38b', [-0.12, 0.11, 0.08], [0.21, 0.14, 0.19]],
  ['#eac38b', [0.16, 0.08, -0.08], [0.15, 0.1, 0.22]],
]
const grains: Piece[] = Array.from({ length: 38 }, (_, i) => {
  const u = Math.sin(i * 16.7),
    v = Math.cos(i * 4.1)
  const radius = 0.012 + 0.02 * (1 + Math.cos(i * 1.77)) * 0.5
  return [
    i % 3 ? '#e2a658' : '#f5c87c',
    [1.57 + u * 0.19 - (i % 8) * 0.046, 0.039, 1.08 + v * 0.17 + u * 0.095],
    [radius, 0.009, radius * 0.7],
  ]
})

const garnish: Piece[] = [
  ['#51856b', [0, 0.16, 0], [0.066, 0.25, 0.062]],
  ['#51856b', [-0.075, 0.12, 0], [0.09, 0.035, 0.035]],
  ['#51856b', [-0.14, 0.17, 0], [0.035, 0.085, 0.035]],
  ['#51856b', [0.07, 0.21, 0], [0.08, 0.035, 0.035]],
  ['#51856b', [0.13, 0.25, 0], [0.035, 0.075, 0.035]],
]

function Plate({
  phase,
  berry,
}: {
  phase: RefObject<number>
  berry: RefObject<Group | null>
}) {
  const dune = useRef<Group>(null)
  const cake = useRef<Group>(null)
  useFrame(() => {
    if (!dune.current || !cake.current) return
    const p = phase.current
    const sandScale = 1 - MathUtils.smootherstep(p, 0.09, 0.53)
    const rise = MathUtils.smootherstep(p, 0.32, 0.69)
    const land = MathUtils.clamp((p - 0.69) / 0.29, 0, 1)
    const squash = 0.085 * Math.sin(Math.PI * land)
    dune.current.visible = sandScale > 0
    dune.current.scale.set(
      Math.sqrt(sandScale),
      sandScale,
      Math.sqrt(sandScale),
    )
    cake.current.visible = rise > 0
    cake.current.scale.set(
      rise * (1 + squash * 0.5),
      rise * (1 - squash),
      rise * (1 + squash * 0.5),
    )
    cake.current.position.y = Math.sin(rise * Math.PI) * 0.055
  }, -1)
  return (
    <group position={[0, 0.78, 0]}>
      <mesh>
        <cylinderGeometry args={[0.47, 0.42, 0.045, 48]} />
        <meshStandardMaterial color="#fcf0d5" roughness={0.45} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
        <torusGeometry args={[0.42, 0.023, 12, 48]} />
        <meshStandardMaterial color="#4a9384" roughness={0.6} />
      </mesh>
      <group ref={dune}>
        <Pebbles pieces={sand} shape="smooth" />
        <group position={[0.06, 0.16, -0.08]}>
          <Pebbles pieces={garnish} />
        </group>
      </group>
      <Handoff prop="cake">
        <Sugar phase={phase} cake={cake} />
        <group ref={cake}>
          <StillLife build={shortcake} />
        </group>
        <group ref={berry} name="strawberry">
          <StillLife build={strawberry} />
        </group>
      </Handoff>
    </group>
  )
}

function Characters({
  corrected,
  carpet,
  paused,
  onReady,
  evening,
  onLamp,
  handle,
  onSwap,
}: Props) {
  const source = useLoader(loader, cafeModel)
  const rug = useMemo(() => swatch(carpet), [carpet])
  const { scene, salon, rig, opening } = useMemo(() => {
    const result = clone(source.scene)
    if (rug) {
      result.getObjectByName('Rug')?.removeFromParent()
      result.getObjectByName('RugInner')?.removeFromParent()
    }
    const replaced =
      /^(ArchBackdrop|ArchMoon|Skirting|ShelfBook|StackCup|LampLight|TableNotebook|Stool[AB](Seat|Leg|Foot)|Cup[AB])/
    const removed: typeof result.children = []
    result.traverse((item) => {
      if (
        replaced.test(item.name) ||
        (/^(Tutor|Learner)(Head|ArmL|ArmR)$/.test(item.parent?.name ?? '') &&
          !item.name.startsWith('TutorAntenna'))
      ) {
        removed.push(item)
      }
    })
    removed.forEach((item) => item.removeFromParent())
    result.getObjectByName('Learner')?.rotateY(-0.14)
    result.getObjectByName('Tutor')?.rotateY(0.1)
    const salon = new Group()
    const room = result.getObjectByName('Room')
    if (room) {
      const permanent = ['Table', 'StoolA', 'StoolB', 'Lamp']
      for (const item of [...room.children])
        if (!permanent.includes(item.name)) salon.add(item)
      room.add(salon)
    }
    return {
      scene: result,
      salon,
      rig: tableRig(result),
      opening: openCafe(result, salon),
    }
  }, [source.scene, rug])
  useLayoutEffect(
    () =>
      mountDetails(scene, [
        ...details(dressFriends),
        ...details((attach) => dressCafe(source.scene, attach), source.scene),
      ]),
    [scene, source.scene],
  )

  useArrival(opening)
  const lamp = scene.getObjectByName('Lamp')
  const lampBase = scene.getObjectByName('LampBase')
  const bulb = scene.getObjectByName('LampBulb')
  const head = scene.getObjectByName('TutorHead')
  const phase = useRef(corrected ? 1 : 0)
  const high = useRef<Group>(null)
  useFrame(({ invalidate }, delta) => {
    if (bulb) bulb.visible = evening
    const target = corrected ? 1 : 0
    const p = (phase.current = paused
      ? target
      : MathUtils.clamp(
          phase.current + ((corrected ? 1 : -1) * Math.min(delta, 0.05)) / 0.78,
          0,
          1,
        ))
    if (p !== target) invalidate()
    const floor = MathUtils.smootherstep(p, 0.045, 0.41)
    const rise = MathUtils.smootherstep(p, 0.14, 0.88)
    const settle = Math.sin(Math.PI * MathUtils.smoothstep(p, 0.77, 1)) * 0.016
    salon.visible = floor > 0.005
    if (high.current) high.current.visible = rise > 0.39
    salon.position.y = -0.16 * (1 - floor)
    salon.scale.set(floor, 0.028 + 0.972 * rise + settle, floor)
    const lift = MathUtils.smootherstep(p, 0.19, 0.8)
    if (lampBase) lampBase.visible = lift > 0.94
    if (lamp) {
      lamp.position.y = -0.8 * (1 - lift)
      lamp.rotation.z = -0.5 * (1 - lift) + 2.3 * settle
    }
  }, -2)
  const { actions } = useAnimations(source.animations, scene)
  useEffect(() => {
    actions.Conversation?.play()
    return () => {
      actions.Conversation?.stop()
    }
  }, [actions])
  useEffect(() => {
    if (actions.Conversation) actions.Conversation.paused = paused
  }, [actions, paused])
  const { berry, greet } = useTableTalk(rig, corrected, paused, phase)
  return (
    <>
      <FirstFrame onReady={onReady} />
      <Lighting phase={phase} evening={evening} paused={paused} />
      {createPortal(
        <>
          <Garland lit={evening} />
          <group ref={high}>
            <CafeShadows />
            <Steam vents={teapotAndCoffee} paused={paused || !corrected} />
          </group>
          {rug && (
            <group position={[0, 0.022, 0.04]} rotation={[0, Math.PI / 2, 0]}>
              <Rug design={rug} width={2.53} length={3.51} />
            </group>
          )}
          <CafeFloor />
          <Pebbles pieces={grains} shape="grain" />
        </>,
        salon,
      )}
      <BaseShadow width={8.25} depth={6.17} height={-0.54} />
      <DesertEnvironment phase={phase} paused={paused} onSun={onSwap} />
      <primitive
        object={scene}
        onClick={(event: { object: Object3D; stopPropagation: () => void }) => {
          if (event.object.name.startsWith('Lamp')) {
            event.stopPropagation()
            onLamp()
          } else if (greet(event.object)) event.stopPropagation()
        }}
      />
      {lamp &&
        createPortal(
          <LampLight
            handle={handle}
            evening={evening}
            paused={paused}
            onLamp={onLamp}
          />,
          lamp,
        )}
      {head && createPortal(<DesertHat phase={phase} />, head)}
      <group
        onPointerOver={(event) => {
          ;(event.nativeEvent.target as HTMLCanvasElement).style.cursor =
            'pointer'
        }}
        onPointerOut={(event) => {
          ;(event.nativeEvent.target as HTMLCanvasElement).style.cursor = ''
        }}
        onClick={(event) => {
          event.stopPropagation()
          onSwap()
        }}
      >
        <mesh visible={false} position={[0, 0.91, 0]}>
          <cylinderGeometry args={[0.48, 0.48, 0.32, 12]} />
        </mesh>
        <SetPiece from={[0, 0.61, 0]} start={0.2} end={1}>
          <Plate phase={phase} berry={berry} />
        </SetPiece>
      </group>
    </>
  )
}

function Camera({ paused, corrected }: Pick<Props, 'paused' | 'corrected'>) {
  useTravelCamera()
  const travel = useTravel()
  const beacon = useMemo(() => new Vector3(), [])
  const { camera, size } = useThree()
  const frame = useMemo(
    () => cafeFrame(size.width, size.height),
    [size.width, size.height],
  )
  useEffect(() => {
    camera.position.set(4.2, 4.4, 6)
    camera.lookAt(0, 1.18, -0.2)

    camera.updateProjectionMatrix()
  }, [camera, size])
  useFrame(({ pointer, invalidate }, delta) => {
    if (paused) delta = 0
    const x = 4.2 + pointer.x * 1.05
    const y = 4.4 + pointer.y * 0.55
    camera.position.x = MathUtils.damp(
      camera.position.x,
      x,
      4,
      Math.min(delta, 0.075),
    )
    camera.position.y = MathUtils.damp(
      camera.position.y,
      y,
      4,
      Math.min(delta, 0.075),
    )

    const t = travel.current.focusAmount
    if (
      !paused &&
      !t &&
      (Math.abs(camera.position.x - x) > 0.008 ||
        Math.abs(camera.position.y - y) > 0.008)
    )
      invalidate()
    const target: [number, number, number] = corrected
      ? [1.65, 1.6, -1.35]
      : travel.current.matching
        ? [-1.96, 0.84, -0.32]
        : [-0.7, 2.02, -1.25]
    camera.lookAt(
      target[0] * t,
      1.18 + (target[1] - 1.18) * t,
      -0.2 + (target[2] + 0.2) * t,
    )
    const w = size.width,
      h = size.height
    const zoom = frame.zoom * (1 + 3.3 * travel.current.depth ** 2)
    const left = frame.left * (1 - t)
    const top = frame.top * (1 - t)
    if (
      camera.zoom !== zoom ||
      camera.view?.fullWidth !== w ||
      camera.view.fullHeight !== h ||
      camera.view.offsetX !== left ||
      camera.view.offsetY !== top
    ) {
      camera.zoom = zoom
      camera.setViewOffset(w, h, left, top, w, h)
    }
    if (t > 0) {
      camera.updateMatrixWorld()
      const p = beacon.set(...target).project(camera)
      travel.current.aim((1 + p.x) / 2, (1 - p.y) / 2)
    }
  })
  return null
}

const sunset = new Color('#ffb259')
const moonlight = new Color('#91ceff')

function Lighting({
  phase,
  evening,
  paused,
}: Pick<Props, 'evening' | 'paused'> & { phase: RefObject<number> }) {
  const sun = useRef<DirectionalLight>(null)
  const rim = useRef<DirectionalLight>(null)
  useFrame((_, delta) => {
    if (!sun.current || !rim.current) return
    const dusk = MathUtils.smoothstep(phase.current, 0, 0.7)
    rim.current.color.lerpColors(sunset, moonlight, dusk)
    const goal = evening ? MathUtils.lerp(2.22, 1.02, dusk) : 3.25
    sun.current.intensity = paused
      ? goal
      : MathUtils.damp(sun.current.intensity, goal, 5, Math.min(delta, 0.05))
  })
  return (
    <>
      <ambientLight color="#f5d1f3" intensity={evening ? 0.25 : 0.7} />
      <hemisphereLight args={['#d5e7ff', '#c57896', 1.01]} />
      <directionalLight
        ref={sun}
        position={[-3, 5, 4]}
        intensity={2.5}
        color="#ffe9c3"
      />
      <directionalLight position={[0, 3, -4]} ref={rim} intensity={4.55} />
    </>
  )
}

export default function Cafe(props: Props) {
  return (
    <PreparedCanvas
      film="cafe"
      orthographic
      camera={{ position: [4.2, 4.4, 6], zoom: 85 }}
    >
      <Frames paused={props.paused} minVisible={0.3} />
      <Camera corrected={props.corrected} paused={props.paused} />
      <Characters {...props} />
    </PreparedCanvas>
  )
}
