'use client'
import { useFirstFrame } from '../three/first-frame'
import { useTravelCamera } from '../three/travel-camera'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from 'react'
import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { Sparkles } from '@react-three/drei'
import { AmbientFrames } from '../three/ambient-frames'
import { LabFloor } from './lab-floor'
import { Observatory } from './observatory'
import { Arena } from './arena'
import type { Game } from './defense'
import { isSolved, type Dock } from './dock'
import { Docking } from './docking'
import { Confetti, Flash } from './fx'
import { Air, Lab, Researchers, Rug } from './environment'
import { ARENA, PIG, stations, timeline, type Phase } from './layout'
import { Slim } from './bake'
import { Patient, Pig } from './models'
import { CuriousPig } from './curious-pig'
import { RollSequence } from './syringe'

type Props = {
  controls: RefObject<HTMLFieldSetElement | null>
  full: boolean
  phase: Phase
  dock: Dock
  game: RefObject<Game>
  reduced: boolean
  dragAngle: RefObject<number | null>
  onGameChange: () => void
  onReady: () => void
  onPig: (streak: number) => void
}

function CameraRig({
  phase,
  reduced,
  full,
}: {
  phase: Phase
  reduced: boolean
  full: boolean
}) {
  const travel = useTravelCamera()
  const get = useThree((state) => state.get)
  const { width, height } = useThree((state) => state.size)
  const aspect = width / Math.max(1, height)
  const fov =
    aspect < 0.75
      ? MathUtils.radToDeg(
          2 * Math.atan((Math.tan(MathUtils.degToRad(20)) * 0.75) / aspect),
        )
      : 40
  const look = useRef(new Vector3(...stations.dock.target))
  const beacon = useMemo(() => new Vector3(), [])
  const aim = useMemo(() => new Vector3(), [])
  const first = useRef(true)
  const goal = useMemo(() => {
    const narrow = aspect < 1.15
    const lift = new Vector3(0, narrow && phase === 'dock' ? 0.2 : 0, 0)
    const target = new Vector3(...stations[phase].target)
    const position = new Vector3(...stations[phase].position)
      .sub(target)
      .multiplyScalar(narrow ? 1.45 : 1)
      .add(target)
      .add(lift)
    return { position, target: target.add(lift) }
  }, [phase, aspect])
  useLayoutEffect(() => {
    if (!width || !height) return
    const lens = get().camera as PerspectiveCamera
    lens.fov = fov
    lens.updateProjectionMatrix()
  }, [aspect, get, fov, width, height])
  useFrame(({ camera, invalidate }, dt) => {
    const k =
      reduced || first.current
        ? 1
        : 1 - Math.exp(-dt * (phase === 'roll' ? 3 : 1.8))
    first.current = false
    camera.position.lerp(goal.position, k)
    look.current.lerp(goal.target, k)
    if (
      phase === 'dock' &&
      !reduced &&
      camera.position.distanceToSquared(goal.position) > 0.001
    )
      invalidate()

    const lens = camera as PerspectiveCamera
    const t = travel.current.focusAmount
    const portrait = aspect < 1.15
    const offset = phase === 'dock' && !full
    const scale = offset
      ? portrait
        ? Math.min(0.79, aspect * 1.68)
        : Math.min(0.93, aspect / 1.96)
      : phase === 'dock'
        ? Math.min(0.93, Math.max(0.82, aspect / 1.42))
        : aspect < 0.75 && phase === 'roll'
          ? 0.85
          : 1
    const x =
      offset && !portrait
        ? -0.165
        : phase === 'dock'
          ? -0.04
          : aspect < 0.75 && phase === 'papers'
            ? 0.19
            : aspect < 0.75 && phase === 'roll'
              ? -0.065
              : 0
    const y =
      offset && portrait
        ? 0.18
        : aspect < 0.75 && phase === 'papers'
          ? -0.15
          : 0
    const zoom = scale * (1 + 10 * travel.current.depth ** 2)
    if (
      t ||
      lens.zoom !== zoom ||
      lens.view?.fullWidth !== width ||
      lens.view.fullHeight !== height ||
      lens.view.offsetX !== width * x ||
      lens.view.offsetY !== height * y
    ) {
      lens.zoom = zoom
      lens.setViewOffset(
        width,
        height,
        width * x * (1 - t),
        height * y * (1 - t),
        width,
        height,
      )
    }
    if (t > 0) {
      if (travel.current.matching) beacon.copy(look.current)
      else if (travel.current.skyline) beacon.set(-4.6, 2.6, -11)
      else beacon.set(3.8, 4.7, -11)
      camera.lookAt(aim.copy(look.current).lerp(beacon, t))
      camera.updateMatrixWorld()
      beacon.project(camera)
      travel.current.aim((1 + beacon.x) / 2, (1 - beacon.y) / 2)
    } else camera.lookAt(look.current)
  })
  return null
}

function usePhaseClock(phase: Phase) {
  const since = useRef(0)
  const pending = useRef(true)
  useEffect(() => {
    pending.current = true
  }, [phase])
  useFrame(({ clock }) => {
    if (!pending.current) return
    since.current = clock.elapsedTime
    pending.current = false
  }, -1)
  return since
}

function Ready({ onReady }: { onReady: () => void }) {
  useFirstFrame(onReady)
  return null
}

function Scene({
  controls,
  full,
  phase,
  dock,
  game,
  reduced,
  dragAngle,
  onGameChange,
  onReady,
  onPig,
}: Props) {
  const since = usePhaseClock(phase)
  const hurt = useRef(-10)
  useFrame(({ clock }) => {
    if (phase === 'play' && game.current.time - game.current.hurt < 0.05)
      hurt.current = clock.elapsedTime
  })
  const arena =
    phase === 'ready' || phase === 'play' || phase === 'won' || phase === 'lost'
  const pigHome = phase === 'dock' || phase === 'grail' || phase === 'papers'
  return (
    <>
      <CameraRig full={full} phase={phase} reduced={reduced} />
      <Ready onReady={onReady} />
      <color attach="background" args={['#11213e']} />
      {!arena && <Observatory reduced={reduced} />}
      {phase === 'dock' && <AmbientFrames paused={reduced} fps={25} />}
      <fog attach="fog" args={['#456996', 9, 27]} />
      <hemisphereLight args={['#caecff', '#b38ee0', 1.32]} />
      <directionalLight
        color="#76edff"
        position={[-5, 4, -9]}
        intensity={3.5}
      />
      <directionalLight
        color="#ffe8d7"
        shadow-normalBias={0.019}
        position={[6, 10, 6]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-12, 12, 12, -12, 1, 30]}
        />
      </directionalLight>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[40, 48]} />
        {arena ? (
          <meshStandardMaterial color="#5472a1" roughness={0.64} />
        ) : (
          <LabFloor />
        )}
      </mesh>
      {!reduced && <Air />}
      {!arena && (
        <Docking
          controls={controls}
          dock={dock}
          phase={phase}
          reduced={reduced}
          dragAngle={dragAngle}
        />
      )}
      {!arena && <Lab reduced={reduced} />}
      {(phase === 'grail' ||
        phase === 'papers' ||
        (phase === 'dock' && !reduced && isSolved(dock))) && (
        <Researchers phase={phase} />
      )}
      <group position={ARENA}>
        {arena && <Rug />}
        <Slim>
          <Patient
            pose={
              phase === 'won'
                ? 'dance'
                : phase === 'lost'
                  ? 'recline'
                  : phase === 'ready' || phase === 'play'
                    ? 'scared'
                    : 'stand'
            }
            hurt={hurt}
          />
        </Slim>
        {pigHome && (
          <CuriousPig
            phase={phase}
            dock={dock}
            reduced={reduced}
            onPoke={onPig}
          />
        )}
        {phase === 'roll' && (
          <Slim>
            <Pig position={PIG} since={since} delay={timeline.roll.hit} />
          </Slim>
        )}
        {phase === 'roll' && <RollSequence since={since} />}
        {arena && (
          <Arena
            game={game}
            playing={phase === 'play'}
            onChange={onGameChange}
          />
        )}
        {phase === 'won' && !reduced && (
          <>
            <Confetti
              position={[0, 1.3, 0]}
              count={110}
              repeat={1.7}
              life={1.7}
              speed={2.4}
              up={5.5}
              gravity={6}
              size={0.1}
            />
            <Sparkles
              count={60}
              scale={[4, 3, 4]}
              position={[0, 1.4, 0]}
              size={7}
              speed={0.6}
              color="#ffd36b"
            />
            <Flash position={[0, 1.2, 0]} size={2.2} life={0.9} />
          </>
        )}
      </group>
    </>
  )
}

export default function World(props: Props) {
  return (
    <Canvas
      shadows="percentage"
      frameloop={
        props.phase === 'dock' ||
        (props.reduced && props.phase !== 'play' && props.phase !== 'roll')
          ? 'demand'
          : 'always'
      }
      dpr={[1, 1.5]}
      resize={{ offsetSize: true, debounce: 0, scroll: false }}
      camera={{ fov: 40, near: 0.1, far: 80, position: stations.dock.position }}
    >
      <Scene {...props} />
    </Canvas>
  )
}
