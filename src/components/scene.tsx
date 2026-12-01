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
import { projects, projectAngle, projectPosition } from '@/lib/projects'
import { Flower } from './three/flower'
import { FireCircle, FireLights } from './three/fire'
import { Rock, Samurai } from './three/samurai'
import { GardenBloom } from './three/garden-bloom'
import { GardenFrames } from './three/garden-frames'
import { advanceRail } from './three/rail-motion'

export type SceneProps = {
  progress: React.RefObject<number>
  active: number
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
    const mobile = size.width < 700
    const near = (from: number, to: number) =>
      THREE.MathUtils.lerp(from, to, dive)
    const open = selected !== null
    const distance = open
      ? near(mobile ? 11 : 9.6, mobile ? 8.8 : 8.8)
      : mobile
        ? 14.8
        : 11.8
    const shift = mobile ? 0 : open ? near(3.6, 4.6) : -1.8
    const forward = open ? near(1.2, 0) : 1.2
    const height = open ? near(2, 0.3) : 2.5
    const restY = mobile ? -2 : -0.2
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
      !reduced && selected === null ? pointer.x * 0.1 : 0,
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
  })
  return null
}

function FlowerLights({ active, reduced }: SceneProps) {
  const lights = useRef<THREE.PointLight[]>([])
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    lights.current.forEach((light, i) => {
      if (!light) return
      const index = Math.max(0, active) + i - 1
      const inside = index >= 0 && index < projects.length
      const [x, y, z] = projectPosition(inside ? index : Math.max(0, active))
      const target = inside ? (i === 1 && active >= 0 ? 4 : 1.2) : 0
      if (reduced) {
        light.position.set(x, y + 0.5, z)
        light.intensity = target
        return
      }
      light.position.x = THREE.MathUtils.damp(light.position.x, x, 5, step)
      light.position.z = THREE.MathUtils.damp(light.position.z, z, 5, step)
      light.position.y = y + 0.5
      light.intensity = THREE.MathUtils.damp(light.intensity, target, 5, step)
    })
  })
  return (
    <>
      {[0, 1, 2].map((i) => (
        <pointLight
          key={i}
          ref={(node) => {
            if (node) lights.current[i] = node
          }}
          color="#ff7b26"
          distance={3}
        />
      ))}
    </>
  )
}

const flowerStages = Math.ceil(projects.length / 3)

export function Scene(props: SceneProps) {
  const [visible, setVisible] = useState(() => !document.hidden)
  const [stage, setStage] = useState(0)
  const [live, setLive] = useState(false)
  const [dprLimit, lowerDpr] = useState(1.5)
  const still = props.reduced || !live
  const moving = useRef(false)
  const revealed = useRef(false)
  const characterDrawn = useRef(false)
  const markCharacterDraw = useCallback(() => {
    characterDrawn.current = true
  }, [])

  useEffect(() => {
    const update = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    if (!visible || stage > flowerStages) return
    const frame = requestAnimationFrame(() => setStage(stage + 1))
    return () => cancelAnimationFrame(frame)
  }, [stage, visible])

  const showLive = () => {
    if (!characterDrawn.current || revealed.current) return
    revealed.current = true
    setLive(true)
  }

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
      <fog attach="fog" args={['#10090b', 13, 34]} />
      <ambientLight intensity={0.36} color="#e5d2c9" />
      <hemisphereLight args={['#b9d6ff', '#382015', 0.7]} />
      <directionalLight position={[-3, 6, 5]} intensity={2.2} color="#f3c59b" />
      <directionalLight position={[4, 4, -5]} intensity={1.2} color="#8b99ba" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.15, 0]}>
        <circleGeometry args={[35, 80]} />
        <meshStandardMaterial
          color="#10090b"
          roughness={0.82}
          metalness={0.2}
        />
      </mesh>
      <Suspense fallback={null}>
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
      {stage > 0 && <FireCircle reduced={still} />}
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
      <FlowerLights {...props} reduced={still} />
      <CameraRail {...props} moving={moving} />
      <GardenFrames
        visible={visible}
        moving={moving}
        reduced={props.reduced}
        behind={props.selected !== null}
        lowerDpr={lowerDpr}
      />
      <GardenBloom enabled={stage > flowerStages} onDraw={showLive} />
    </Canvas>
  )
}
