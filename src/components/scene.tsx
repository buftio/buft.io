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
import { advanceRail } from './three/rail-motion'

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
  const first = useRef(true)
  const framing = useRef({
    distance: 11.8,
    shift: -1.8,
    forward: 1.2,
    height: 2.5,
    lookY: -0.2,
    parallax: 0,
  })
  const entry = useRef({ project: selected, time: 1, from: 0 })
  useFrame(({ camera, size, pointer }, delta) => {
    const step = Math.min(delta, 0.05)
    if (entry.current.project !== selected)
      entry.current = {
        project: selected,
        time: 0,
        from: current.current.position,
      }
    entry.current.time = Math.min(1, entry.current.time + step / 1.1)
    const dive =
      selected === null
        ? 0
        : reduced
          ? 1
          : THREE.MathUtils.smootherstep(entry.current.time, 0, 1)
    const target = selected ?? progress.current
    if (reduced) {
      current.current.position = target
      current.current.velocity = 0
    } else if (selected !== null) {
      const { from, time } = entry.current
      current.current.position = THREE.MathUtils.lerp(
        from,
        selected,
        THREE.MathUtils.smootherstep(time, 0, 1),
      )
      current.current.velocity = 0
    } else advanceRail(current.current, target, delta)
    const a = projectAngle(current.current.position)
    const mobile =
      (size.width < 700 || size.width / size.height < 0.94) && size.height > 500
    const near = (from: number, to: number) =>
      THREE.MathUtils.lerp(from, to, dive)
    const open = selected !== null
    const distance = open ? near(mobile ? 11 : 9.6, 8.8) : mobile ? 14.7 : 12.4
    const shift = mobile
      ? 0.14
      : open
        ? near(3.6, 4.6)
        : -Math.min(3.45, (size.width / size.height) * 1.34)
    const forward = open ? near(1.2, 0) : 1.2
    const height = open ? near(2, 0.3) : 1.55
    const restY = mobile ? -1.24 : 0.52
    const lookY = open ? near(restY, -2.1) : restY
    const frame = framing.current
    moving.current =
      current.current.position !== target ||
      (selected !== null && entry.current.time < 1)
    const settle = (from: number, to: number) => {
      if (reduced || first.current || Math.abs(from - to) < 0.005) return to
      moving.current = true
      return THREE.MathUtils.damp(from, to, 3.5, step)
    }
    frame.distance = settle(frame.distance, distance)
    frame.shift = settle(frame.shift, shift)
    frame.forward = settle(frame.forward, forward)
    frame.height = settle(frame.height, height)
    frame.lookY = settle(frame.lookY, lookY)
    frame.parallax = settle(
      frame.parallax,
      !reduced && selected === null ? pointer.x * 0.35 : 0,
    )
    camera.position.set(
      Math.sin(a) * frame.distance + frame.parallax,
      frame.height,
      Math.cos(a) * frame.distance,
    )
    desired.current.set(
      Math.sin(a) * frame.forward + Math.cos(a) * frame.shift,
      frame.lookY,
      Math.cos(a) * frame.forward - Math.sin(a) * frame.shift,
    )
    camera.lookAt(desired.current)
    first.current = false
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
