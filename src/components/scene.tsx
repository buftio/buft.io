'use client'
import { useTravel } from '@/components/world-travel'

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
import { waterLevel, projectAngle, projectPosition } from '@/lib/projects'
import { Lotuses } from './three/lotuses'
import { Embers, FireLights } from './three/fire'
import { Rock, Samurai } from './three/samurai'
import { Valley, ReflectionMaterial, Leaves } from './three/valley'
import { LakeLife } from './three/lake-life'
import { lakeSky } from './three/sunset'
import { Verge } from './three/verge'
import { Shallows } from './three/shallows'
import { Reeds } from './three/reeds'
import { GardenFrames } from './three/garden-frames'
import { Ripples } from './three/ripples'
import { advanceOrbit } from './three/rail-motion'

export type SceneProps = {
  progress: React.RefObject<number>
  active: number
  preview: number | null
  onPreview: (index: number | null) => void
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
  const travel = useTravel()
  const focus = useRef(new THREE.Vector3())
  const offsetEye = useRef(new THREE.Vector3())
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

    const aspect = size.width / size.height
    const mobile = (size.width < 700 || aspect <= 0.94) && size.height > 500
    const orbit = projectAngle(current.current.position)
    const home = mobile
      ? THREE.MathUtils.smoothstep(
          Math.cos(orbit - projectAngle(-1)),
          Math.cos(projectAngle(1)),
          1,
        )
      : 0
    const angle = orbit + home * 0.31
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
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

    const passage = travel.current
    const depth = still ? 0 : passage.depth
    if (depth > 0) {
      const angle = projectAngle(passage.lotus)
      const flower = focus.current.fromArray(projectPosition(passage.lotus))
      flower.y += 0.27
      const direction = desired.current.sub(camera.position).normalize()
      const eye = offsetEye.current.copy(flower).setY(waterLevel + 0.62)
      eye.x += Math.sin(angle) * 0.88
      eye.z += Math.cos(angle) * 0.88
      camera.position.lerp(eye, depth)
      direction.lerp(
        eye.copy(flower).sub(camera.position).normalize(),
        1 - (1 - depth) ** 2,
      )
      desired.current.add(camera.position)
      moving.current = true
    }
    camera.lookAt(desired.current)
    const zoom = 1 + depth ** 3 * 1.7
    if (camera.zoom !== zoom) {
      camera.zoom = zoom
      camera.updateProjectionMatrix()
    }
    if (depth > 0) {
      camera.updateMatrixWorld()
      const p = focus.current.project(camera)
      passage.aim((1 + p.x) / 2, (1 - p.y) / 2)
    }
  }, -1)
  return null
}

export function Scene(
  props: SceneProps & { stoneLink: RefObject<HTMLAnchorElement | null> },
) {
  const [visible, setVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  )

  const [sky] = useState(lakeSky)
  const [ripples] = useState(() => new Ripples())
  const travel = useTravel()
  const [live, setLive] = useState(false)
  useEffect(() => {
    if (live) travel.current.ready(null)
  }, [live, travel])
  const [dprLimit, lowerDpr] = useState(1.5)
  const behind = props.selected !== null
  const still = props.reduced || !live || behind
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
      <Suspense fallback={null}>
        <Valley
          sky={sky}
          ripples={ripples}
          reduced={still}
          night={props.night}
        />
        <Verge sky={sky} />
        <Shallows ripples={ripples} sky={sky} />
        <Reeds reduced={still} />
        {live && !behind && props.active === -1 && (
          <LakeLife reduced={props.reduced} ripples={ripples} />
        )}
        <mesh
          position={[-0.11, waterLevel, -0.36]}
          rotation-x={-Math.PI / 2}
          scale={7}
          renderOrder={-2}
        >
          <planeGeometry />
          <ReflectionMaterial ripples={ripples} stone reduced={still} />
        </mesh>
        <Leaves ripples={ripples} reduced={still} />
        <group
          rotation={[0, -Math.PI / 2, 0]}
          scale={1.22}
          position={[0, 0.46, 0]}
        >
          <group scale={1.55} position={[0, -0.32, 0]}>
            <Samurai sky={sky} reduced={still} onDraw={markCharacterDraw} />
          </group>
          <Rock
            sky={sky}
            link={props.stoneLink}
            reduced={still}
            ripples={ripples}
          />
        </group>
        <Embers reduced={still} />
        <Lotuses {...props} sky={sky} ripples={ripples} reduced={still} />
      </Suspense>
      <FireLights />
      <CameraRail {...props} moving={moving} />
      <GardenFrames
        visible={visible}
        moving={moving}
        reduced={props.reduced}
        behind={behind}
        lowerDpr={lowerDpr}
      />
    </Canvas>
  )
}
