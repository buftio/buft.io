'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import * as THREE from 'three'
import { projects, projectAngle } from '@/lib/projects'
import { Flower } from './three/flower'
import { Embers, FireLights } from './three/fire'
import { Rock, Samurai } from './three/samurai'
import { Valley, Reflection, Leaves } from './three/valley'
import { Reeds } from './three/reeds'
import { GardenFrames } from './three/garden-frames'
import { advanceOrbit } from './three/rail-motion'

export type SceneProps = {
  progress: React.RefObject<number>
  active: number
  covered: boolean
  night: boolean
  selected: number | null
  reduced: boolean
  onOpen: (index: number) => void
}

function CameraRail({
  progress,
  selected,
  reduced,
  moving,
}: SceneProps & { moving: RefObject<boolean> }) {
  const current = useRef({
    position: selected ?? progress.current,
    velocity: 0,
  })
  const desired = useRef(new THREE.Vector3())
  const parallax = useRef(0)
  useFrame(({ camera, size, pointer }, delta) => {
    const target = selected ?? progress.current
    const still = reduced || selected !== null
    if (still) {
      current.current.position = target
      current.current.velocity = 0
    } else advanceOrbit(current.current, target, delta, projectAngle(1))

    const offset = still ? 0 : pointer.x * 0.35
    parallax.current =
      still || Math.abs(parallax.current - offset) < 0.005
        ? offset
        : THREE.MathUtils.damp(
            parallax.current,
            offset,
            4,
            Math.min(delta, 0.05),
          )
    moving.current =
      current.current.position !== target || parallax.current !== offset

    const angle = projectAngle(current.current.position)
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    const aspect = size.width / size.height
    const mobile = (size.width < 700 || aspect <= 0.94) && size.height > 500
    const distance = mobile ? 14.7 : 12.4
    const shift = mobile ? 0.14 : -Math.min(3.45, aspect * 1.34)
    const clearance = mobile
      ? 0
      : THREE.MathUtils.clamp((900 - size.height) / 540, 0, 1)
    camera.position.set(
      sin * distance + cos * parallax.current,
      1.55 - clearance * 0.9,
      cos * distance - sin * parallax.current,
    )
    desired.current.set(
      sin * 1.2 + cos * shift,
      mobile ? -1.24 : 0.27 - clearance * 0.29,
      cos * 1.2 - sin * shift,
    )
    camera.lookAt(desired.current)
  }, -1)
  return null
}

const flowerStages = Math.ceil(projects.length / 3)

export function Scene(props: SceneProps) {
  const [visible, setVisible] = useState(() => !document.hidden)
  const [stage, setStage] = useState(0)
  const [live, setLive] = useState(false)
  const [dprLimit, lowerDpr] = useState(1.5)
  const still = props.reduced || !live
  const moving = useRef(false)
  const drawn = useRef(false)
  const markCharacterDraw = useCallback(() => {
    if (drawn.current) return
    drawn.current = true
    setLive(true)
  }, [])

  useEffect(() => {
    const update = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    if (!visible || stage >= flowerStages) return
    const frame = requestAnimationFrame(() => setStage(stage + 1))
    return () => cancelAnimationFrame(frame)
  }, [stage, visible])

  return (
    <Canvas
      className={`garden-canvas${live ? ' is-live' : ''}`}
      style={{ position: 'absolute', pointerEvents: live ? 'auto' : 'none' }}
      frameloop={visible ? 'demand' : 'never'}
      dpr={[1, dprLimit]}
      camera={{ position: [-6.5, 2.5, 10], fov: 43 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      }}
    >
      <color attach="background" args={['#10090b']} />
      <ambientLight intensity={0.36} color="#e5d2c9" />
      <hemisphereLight args={['#b9d6ff', '#382015', 0.7]} />
      <directionalLight
        position={[-3, 6, 5]}
        intensity={props.night ? 1 : 2.2}
        color={props.night ? '#86acff' : '#f3c59b'}
      />
      <directionalLight
        position={[4, 4, -5]}
        intensity={3.5}
        color={props.night ? '#82c8ff' : '#ffaf78'}
      />
      <Suspense fallback={null}>
        <Valley reduced={still} night={props.night} />
        <Reeds reduced={still} />
        <mesh rotation-x={-Math.PI / 2} position-y={-1.54} renderOrder={-10}>
          <planeGeometry args={[32, 32]} />
          <meshBasicMaterial colorWrite={false} />
        </mesh>
        <group position={[-0.11, 0, -0.36]}>
          <Reflection stone reduced={still} />
        </group>
        <Leaves reduced={still} />
        <group
          rotation={[0, -Math.PI / 2, 0]}
          scale={1.22}
          position={[0, 0.46, 0]}
        >
          <group scale={1.55} position={[0, -0.32, 0]}>
            <Samurai reduced={still} onDraw={markCharacterDraw} />
          </group>
          <Rock />
        </group>
      </Suspense>
      <FireLights />
      {stage > 0 && <Embers reduced={still} />}
      {projects.slice(0, stage * 3).map((project, index) => (
        <Flower
          key={project.id}
          project={project}
          index={index}
          active={props.active === index}
          near={Math.abs(index - Math.max(0, props.active)) <= 1}
          open={props.selected === index}
          reduced={still}
          onOpen={() => props.onOpen(index)}
        />
      ))}
      <CameraRail {...props} moving={moving} />
      <GardenFrames
        visible={visible}
        moving={moving}
        reduced={props.reduced}
        behind={props.covered || props.selected !== null}
        lowerDpr={lowerDpr}
      />
    </Canvas>
  )
}
