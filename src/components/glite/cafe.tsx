'use client'
import { useTravel } from '@/components/world-travel'

import { AmbientFrames } from '../three/ambient-frames'
import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, useAnimations, useGLTF } from '@react-three/drei'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { MathUtils } from 'three'
import { Rug } from '../marketdata/rug'
import { deliveredDesign } from '../marketdata/design'
import { Garland } from './garland'
import { Clay, type Piece } from './clay'
import { DesertEnvironment, DesertHat, Reveal } from '../three/glite-desert'

type Props = {
  corrected: boolean
  evening: boolean
  paused: boolean
  onReady: () => void
  onLamp: () => void
  onSwap: () => void
}

if (typeof window !== 'undefined') useGLTF.preload('/glite-room.glb')

export function clearCafe() {
  useGLTF.clear('/glite-room.glb')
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
const frosting: Piece[] = [
  ...Array.from({ length: 8 }, (_, i): Piece => {
    const a = (i * Math.PI) / 4
    return [
      '#fff2d5',
      [Math.sin(a) * 0.25, 0.3, Math.cos(a) * 0.25],
      [0.055, 0.04, 0.055],
    ]
  }),
  ['#bb4f42', [0, 0.37, 0], [0.09, 0.11, 0.075]],
  ['#4f815c', [0, 0.47, 0], [0.085, 0.018, 0.065]],
]

function Plate({ corrected, paused }: Pick<Props, 'corrected' | 'paused'>) {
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
      <Reveal show={!corrected} paused={paused}>
        <Clay pieces={sand} shape="smooth" />
        <group position={[0.06, 0.16, -0.08]}>
          <Clay pieces={garnish} />
        </group>
      </Reveal>
      <Reveal show={corrected} paused={paused}>
        {[0.07, 0.15, 0.23].map((y, i) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.29, 0.29, 0.08, 48]} />
            <meshStandardMaterial
              color={i === 1 ? '#a74946' : '#ebc78e'}
              roughness={0.9}
            />
          </mesh>
        ))}
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.3, 0.29, 0.06, 48]} />
          <meshStandardMaterial color="#fff2d5" roughness={0.8} />
        </mesh>
        <Clay pieces={frosting} />
      </Reveal>
    </group>
  )
}

function Characters({
  corrected,
  paused,
  onReady,
  evening,
  onLamp,
}: Pick<Props, 'corrected' | 'paused' | 'onReady' | 'onLamp' | 'evening'>) {
  const source = useGLTF('/glite-room.glb')
  const rug = useMemo(() => deliveredDesign(), [])
  const scene = useMemo(() => {
    const result = clone(source.scene)
    if (rug) {
      result.getObjectByName('Rug')?.removeFromParent()
      result.getObjectByName('RugInner')?.removeFromParent()
    }
    const table = result.getObjectByName('Table')
    table?.children.forEach((item) => {
      if (/Notebook|Pencil|Cup/.test(item.name)) item.visible = false
    })
    const light = result.getObjectByName('LampLight')
    light?.removeFromParent()
    return result
  }, [source.scene, rug])
  const decor = useMemo(
    () =>
      (scene.getObjectByName('Room')?.children ?? [])
        .filter(
          (item) => !['Table', 'StoolA', 'StoolB', 'Lamp'].includes(item.name),
        )
        .map((object) => ({ object, scale: object.scale.clone() })),
    [scene],
  )
  const lamp = scene.getObjectByName('Lamp')
  const lampBase = scene.getObjectByName('LampBase')
  const bulb = scene.getObjectByName('LampBulb')
  const head = scene.getObjectByName('TutorHead')
  const decorAmount = useRef<number | null>(null)
  useFrame((_, delta) => {
    if (bulb) bulb.visible = evening
    if (lampBase) lampBase.visible = corrected
    const target = corrected ? 1 : 0
    const current = decorAmount.current
    if (current === target) return
    const amount =
      paused || current === null || Math.abs(current - target) < 0.001
        ? target
        : MathUtils.damp(current, target, 7, Math.min(delta, 0.05))
    decorAmount.current = amount
    for (const { object, scale } of decor) {
      object.scale.copy(scale).multiplyScalar(Math.max(amount, 0.001))
      object.visible = amount > 0.005
    }
    if (lamp) {
      lamp.position.y = -0.8 * (1 - amount)
      lamp.rotation.z = -0.5 * (1 - amount)
    }
  })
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
  useEffect(onReady, [onReady])
  return (
    <>
      <Reveal show={corrected} paused={paused}>
        {rug && (
          <group position={[0, 0.022, 0.04]} rotation={[0, Math.PI / 2, 0]}>
            <Rug design={rug} width={2.53} length={3.51} />
          </group>
        )}
        <Clay pieces={grains} shape="grain" />
      </Reveal>
      <primitive
        object={scene}
        onClick={(event: {
          object: { name: string }
          stopPropagation: () => void
        }) => {
          if (event.object.name.startsWith('Lamp')) {
            event.stopPropagation()
            onLamp()
          }
        }}
      />
      {head &&
        createPortal(<DesertHat show={!corrected} paused={paused} />, head)}
    </>
  )
}

function Camera({ paused, corrected }: Pick<Props, 'paused' | 'corrected'>) {
  const travel = useTravel()
  const { camera, size } = useThree()
  useEffect(() => {
    camera.position.set(4.2, 4.4, 6)
    camera.lookAt(0, 1.18, -0.2)

    camera.updateProjectionMatrix()
  }, [camera, size])
  useFrame(({ pointer }, delta) => {
    if (paused) delta = 0
    camera.position.x = MathUtils.damp(
      camera.position.x,
      4.2 + pointer.x * 1.05,
      4,
      Math.min(delta, 0.075),
    )
    camera.position.y = MathUtils.damp(
      camera.position.y,
      4.4 + pointer.y * 0.55,
      4,
      Math.min(delta, 0.075),
    )

    const t = travel.current.depth
    const target: [number, number, number] = corrected
      ? [1.65, 1.6, -1.35]
      : [-0.7, 2.02, -1.25]
    camera.lookAt(
      target[0] * t,
      1.18 + (target[1] - 1.18) * t,
      -0.2 + (target[2] + 0.2) * t,
    )
    const w = size.width,
      h = size.height
    const portrait = w / h < 1.1 && h > 500
    const narrow = portrait && (h < 730 || w > 500)
    camera.zoom =
      Math.min(
        (w * (portrait ? 1 : 0.69)) / 6.65,
        (h * (portrait ? (narrow ? 0.52 : 0.59) : 0.94)) / 4.85,
      ) *
      (1 + 3.3 * t * t)
    camera.setViewOffset(
      w,
      h,
      portrait ? 0 : -0.155 * w * (1 - t),
      portrait ? h * (narrow ? 0.17 : 0.14) * (1 - t) : 0,
      w,
      h,
    )
    if (t > 0) {
      camera.updateMatrixWorld()
      const p = camera.position
        .clone()
        .set(...target)
        .project(camera)
      travel.current.aim((1 + p.x) / 2, (1 - p.y) / 2)
    }
  })
  return null
}

function Lighting({
  corrected,
  evening,
  paused,
}: Pick<Props, 'corrected' | 'evening' | 'paused'>) {
  const lamp = useRef<import('three').PointLight>(null)
  const sun = useRef<import('three').DirectionalLight>(null)
  useFrame((_, delta) => {
    if (sun.current)
      sun.current.intensity = MathUtils.damp(
        sun.current.intensity,
        evening ? (corrected ? 0.9 : 2.35) : 3.25,
        paused ? 1000 : 5,
        Math.min(delta, 0.05),
      )
    if (lamp.current)
      lamp.current.intensity = MathUtils.damp(
        lamp.current.intensity,
        evening ? 6 : 0,
        paused ? 1000 : 5,
        Math.min(delta, 0.05),
      )
  })
  return (
    <>
      <ambientLight intensity={evening ? 0.4 : 0.65} />
      <hemisphereLight args={['#fff1d3', '#768374', 1.05]} />
      <directionalLight
        ref={sun}
        position={[-3, 6, 5]}
        intensity={2.5}
        color="#ffe9c3"
      />
      <directionalLight position={[0, 3, -4]} color="#ffd19b" intensity={2.3} />
      <pointLight
        ref={lamp}
        position={corrected ? [1.65, 1.6, -1.35] : [2.4, 0.6, -1.35]}
        color="#ffb858"
        distance={5}
        decay={2}
      />
    </>
  )
}

export default function Cafe(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      resize={{ offsetSize: true, debounce: 0 }}
      orthographic
      camera={{ position: [4.2, 4.4, 6], zoom: 85 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
    >
      <AmbientFrames paused={props.paused} />
      <Camera corrected={props.corrected} paused={props.paused} />
      <Lighting
        corrected={props.corrected}
        evening={props.evening}
        paused={props.paused}
      />
      <Suspense fallback={null}>
        <Characters
          evening={props.evening}
          corrected={props.corrected}
          paused={props.paused}
          onReady={props.onReady}
          onLamp={props.onLamp}
        />
        <Garland
          show={props.corrected}
          paused={props.paused}
          lit={props.evening}
        />
        <group
          onClick={(event) => {
            event.stopPropagation()
            props.onSwap()
          }}
        >
          <Plate corrected={props.corrected} paused={props.paused} />
        </group>
        <DesertEnvironment
          show={!props.corrected}
          paused={props.paused}
          onSun={props.onSwap}
        />
        <ContactShadows
          position={[0, -0.04, 0]}
          opacity={0.3}
          scale={7}
          blur={2.5}
          far={3}
          resolution={256}
          key={Number(props.corrected)}
          frames={1}
        />
      </Suspense>
    </Canvas>
  )
}
