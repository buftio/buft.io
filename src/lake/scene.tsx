'use client'
import { useTravel } from '@/travel/world-travel'
import { tuning } from '@/travel/worlds'

import { useFrame } from '@react-three/fiber'
import { SceneCanvas } from '@/three/canvas/scene-canvas'
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import * as THREE from 'three'
import {
  waterLevel,
  projectAngle,
  projectPosition,
  projects,
} from '@/lib/projects'
import type { Credits } from './lotus-credits'
import { useCreditPosition } from './credit-position'
import { Lotuses } from './lotus/lotuses'
import { Embers, FireLights } from './fire'
import { clearModels, Rock, Samurai } from './samurai'
import { clearPainting, Valley } from './valley'
import { ReflectionMaterial, type Echo } from './reflection-material'
import { Leaves } from './leaves'
import { frameOrder } from './order'
import { LakeLife } from './lake-life'
import { lakeSky } from './sunset'
import { Verge } from './verge'
import { Shallows } from './shallows'
import { Island } from './island'
import { Reeds } from './reeds'
import { GardenFrames } from './frames'
import { Ripples } from './ripples'
import {
  aboveWords,
  approachLotus,
  arrivalAngle,
  shortScreen,
  shoreRise,
} from './camera'
import { advanceOrbit } from './rail-motion'
import { LakeLight } from './lotus/lake-light'
import { lakeClear } from './lotus/launch'

export function clearLake() {
  clearModels()
  clearPainting()
}

export type SceneProps = {
  echo?: Echo
  credits: Credits
  visited: string[]
  progress: React.RefObject<number>
  active: number
  preview: number | null
  onPreview: (index: number | null) => void
  night: boolean
  paperBoat: boolean
  selected: number | null
  reduced: boolean
  onOpen: (index: number) => void
}

function CameraRail(
  props: SceneProps & {
    moving: RefObject<boolean>
    sky: ReturnType<typeof lakeSky>
  },
) {
  const { progress, selected, reduced, moving, sky } = props
  useCreditPosition(props)
  const current = useRef({
    position: selected ?? progress.current,
    velocity: 0,
  })
  const desired = useRef(new THREE.Vector3())
  const travel = useTravel()
  const focus = useRef(new THREE.Vector3())
  const offsetEye = useRef(new THREE.Vector3())
  const parallax = useRef(0)
  useFrame(({ camera, size, pointer, invalidate }, delta) => {
    const passage = travel.current
    const launch = passage.bloom
    const aspect = size.width / size.height
    launch?.advance(sky.time.value, aspect)
    const approach = launch?.approach
    const target = selected ?? progress.current
    const still = reduced || (selected !== null && approach === undefined)
    if (still) {
      current.current.position = target
      current.current.velocity = 0
    } else if (!launch)
      advanceOrbit(current.current, target, delta, projectAngle(1))

    const offset = launch ? parallax.current : still ? 0 : pointer.x * 0.35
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

    const mobile = aboveWords(size)
    const orbit = projectAngle(current.current.position)
    const home = THREE.MathUtils.smoothstep(
      Math.cos(orbit - projectAngle(-1)),
      Math.cos(projectAngle(1)),
      1,
    )
    sky.shore.value = shoreRise(size, home)
    // Lift from the water and slow to a stop at the home framing.
    const glide = (1 - sky.dawn.value) ** 2
    const lift = 1 - THREE.MathUtils.smoothstep(sky.dawn.value, 0, 0.19)
    const angle = orbit + home * arrivalAngle(size) - 0.094 * glide
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    const short = shortScreen(size)
    const room = home * short ** 2
    const distance =
      2.24 * glide +
      (mobile ? 14.7 + (1 - home) * (1.14 + 2.3 * short) + 3.06 * room : 12.4)
    const shift = mobile ? 0.14 : -Math.min(3.45, aspect * 1.34)
    const clearance = mobile
      ? 0
      : THREE.MathUtils.clamp((900 - size.height) / 540, 0, 1)
    camera.position.set(
      sin * distance + cos * parallax.current,
      1.55 - clearance * 0.9 - 1.1 * lift,
      cos * distance - sin * parallax.current,
    )
    desired.current.set(
      sin * 1.2 + cos * shift,
      mobile
        ? -1.24 - (1 - home) * (0.65 + 0.62 * short) - 1.37 * room
        : 0.27 - clearance * 0.29,
      cos * 1.2 - sin * shift,
    )

    const depth = still ? 0 : (approach ?? passage.depth)
    if (launch && launch.open < (launch.target ? 0.71 : lakeClear)) invalidate()
    if (depth > 0) {
      const angle = projectAngle(passage.lotus)
      const flower = focus.current.fromArray(projectPosition(passage.lotus))
      const direction = desired.current.sub(camera.position).normalize()
      const eye = offsetEye.current
      if (launch) {
        flower.y += 0.83 + launch.rise
        launch.face = approachLotus(
          camera.position,
          flower,
          direction,
          angle,
          aspect,
          depth,
        )
      } else {
        flower.y += tuning[projects[passage.lotus].id].lakeFocus ?? 0.873
        eye.copy(flower).setY(waterLevel + 1.13)
        eye.x += Math.sin(angle) * 0.88
        eye.z += Math.cos(angle) * 0.88
        camera.position.lerp(eye, depth)
      }
      direction.lerp(
        eye.copy(flower).sub(camera.position).normalize(),
        1 - (1 - (approach ?? passage.focusAmount)) ** 2,
      )
      desired.current.add(camera.position)
      moving.current = !launch
    }
    camera.lookAt(desired.current)
    const zoom = launch?.zoom ?? 1 + depth ** 3 * 1.7
    if (camera.zoom !== zoom) {
      camera.zoom = zoom
      camera.updateProjectionMatrix()
    }
    if (depth > 0 && !launch) {
      camera.updateMatrixWorld()
      const p = focus.current.project(camera)
      passage.aim((1 + p.x) / 2, (1 - p.y) / 2)
    }
  }, frameOrder.rail)
  return null
}

export function Scene(
  props: SceneProps & {
    skip: boolean
    finish: (done: boolean) => void
    stoneLink: RefObject<HTMLAnchorElement | null>
    visitor: RefObject<HTMLButtonElement | null>
  },
) {
  const [visible, setVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  )

  const [sky] = useState(lakeSky)
  const [ripples] = useState(() => new Ripples())
  const travel = useTravel()
  const [water, setWater] = useState(false)
  const [bloomed, setBloomed] = useState(false)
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
    <SceneCanvas
      data-assembling={props.skip || bloomed ? undefined : ''}
      film="lake"
      sun={sky.sun.value}
      className={`garden-canvas${water ? ' has-water' : ''}${live ? ' is-live' : ''}`}
      style={{ position: 'absolute', pointerEvents: water ? 'auto' : 'none' }}
      frameloop={visible ? 'demand' : 'never'}
      resize={{ scroll: true }}
      dpr={[1, dprLimit]}
      camera={{ position: [-6.5, 2.5, 10], fov: 43 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
    >
      <ambientLight intensity={0.36} color="#e5d2c9" />
      <hemisphereLight args={['#b9d6ff', '#382015', 0.7]} />
      <Suspense fallback={null}>
        <Valley
          sky={sky}
          ripples={ripples}
          reduced={props.reduced || behind}
          skip={props.skip || props.active !== -1}
          finish={props.finish}
          island={live}
          onBloom={setBloomed}
          onDraw={water ? undefined : () => setWater(true)}
          night={props.night}
        />
        <Verge sky={sky} />
        <Shallows ripples={ripples} sky={sky} />
        {live && !behind && props.active === -1 && (
          <LakeLife
            reduced={props.reduced}
            ripples={ripples}
            paper={props.paperBoat}
          />
        )}
        <Leaves ripples={ripples} reduced={still} />
        <Suspense fallback={null}>
          <Island sky={sky}>
            <Reeds sky={sky} />
            <mesh
              position={[-0.11, waterLevel, -0.36]}
              rotation-x={-Math.PI / 2}
              scale={7}
              renderOrder={-2}
            >
              <planeGeometry />
              <ReflectionMaterial
                arrival={sky.arrival}
                ripples={ripples}
                stone
                reduced={still}
              />
            </mesh>
            <group
              rotation={[0, -Math.PI / 2, 0]}
              scale={1.22}
              position={[0, 0.46, 0]}
            >
              <group scale={1.55} position={[0, -0.32, 0]}>
                <Samurai
                  sky={sky}
                  visitor={props.visitor}
                  ripples={ripples}
                  reduced={still}
                  onDraw={markCharacterDraw}
                />
              </group>
              <Rock
                sky={sky}
                link={props.stoneLink}
                reduced={still}
                ripples={ripples}
              />
            </group>
          </Island>
        </Suspense>
        <Embers sky={sky} reduced={still} />
        <Lotuses {...props} sky={sky} ripples={ripples} reduced={still} />
      </Suspense>
      <FireLights />
      <CameraRail {...props} sky={sky} moving={moving} />
      <LakeLight reduced={props.reduced || behind} />
      <GardenFrames
        visible={visible}
        moving={moving}
        reduced={props.reduced}
        behind={behind}
        lowerDpr={lowerDpr}
      />
    </SceneCanvas>
  )
}
