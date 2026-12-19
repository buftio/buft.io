'use client'
import { SetPiece } from '../../three/arrival'
import { useFirstFrame } from '../../three/canvas/first-frame'
import { useTravelCamera } from '../../three/travel-camera'
import { useTravel } from '../../travel/world-travel'

import { PreparedCanvas } from '../../three/canvas/prepared-canvas'
import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import {
  MathUtils,
  Vector3,
  type Group,
  type Fog,
  type PerspectiveCamera,
} from 'three'
import { Sparkles } from '@react-three/drei'
import { AmbientFrames } from '../../three/canvas/ambient-frames'
import { LabFloor } from './lab-floor'
import { Observatory } from './observatory'
import { Arena } from './arena'
import type { Game } from './defense'
import { isSolved, type Dock } from './dock'
import { Docking } from './docking'
import { Confetti, Flash } from './fx'
import { NightWatch } from './night-watch'
import { Delivery } from './delivery'
import { Air, Lab, Researchers } from './environment'
import { station, ARENA, PIG, stations, timeline, type Phase } from './layout'
import { Slim } from '../../three/clay/bake'
import { Patient, Pig } from './models'
import { CuriousPig } from './curious-pig'
import { Courier, type Launch } from './courier'
import { Pin, type PathPin } from '../../kit/pin'

type Props = {
  lamp: PathPin
  harbor: PathPin
  controls: RefObject<HTMLFieldSetElement | null>
  full: boolean
  matched: number[]
  launch: Launch | null
  phase: Phase
  dock: Dock
  game: RefObject<Game>
  reduced: boolean
  dragAngle: RefObject<number | null>
  onGameChange: () => void
  onReady: () => void
  onPig: (streak: number) => void
  onDelivered: () => void
}

function CameraRig({
  since,
  phase,
  reduced,
  full,
}: {
  since: RefObject<number>
  phase: Phase
  reduced: boolean
  full: boolean
}) {
  useTravelCamera()
  const travel = useTravel()
  const get = useThree((state) => state.get)
  const { width, height } = useThree((state) => state.size)
  const aspect = width / Math.max(1, height)
  const look = useRef(new Vector3(...stations.dock.target))
  const beacon = useMemo(() => new Vector3(), [])
  const aim = useMemo(() => new Vector3(), [])
  const first = useRef(true)
  const frame = useRef({ x: 0, y: 0, scale: 1 })
  const goal = useMemo(
    () => station(phase, aspect, full),
    [phase, aspect, full],
  )
  const above = useMemo(() => station('ready', aspect), [aspect])
  useLayoutEffect(() => {
    if (!width || !height) return
    const lens = get().camera as PerspectiveCamera
    lens.fov = goal.fov
    lens.updateProjectionMatrix()
  }, [aspect, get, goal.fov, width, height])
  useFrame(({ camera, invalidate, clock }, dt) => {
    const k =
      reduced || first.current
        ? 1
        : 1 -
          Math.exp(-Math.min(dt, 0.052) * (phase === 'flight' ? 2.55 : 2.25))
    first.current = false
    camera.position.lerp(goal.position, k)
    look.current.lerp(goal.target, k)
    const rise =
      phase === 'flight'
        ? MathUtils.smootherstep(
            clock.elapsedTime - since.current,
            timeline.flight.rise,
            timeline.flight.done,
          )
        : 0
    if (rise > 0) {
      camera.position.lerpVectors(goal.position, above.position, rise)
      look.current.lerpVectors(goal.target, above.target, rise)
    }
    const lens = camera as PerspectiveCamera
    const t = travel.current.focusAmount
    const { x, y, scale } = goal
    const view = frame.current
    view.x = MathUtils.lerp(view.x, x, k)
    view.y = MathUtils.lerp(view.y, y, k)
    view.scale = MathUtils.lerp(view.scale, scale, k)
    if (rise > 0) {
      view.scale = MathUtils.lerp(scale, above.scale, rise)
      view.x = x * (1 - rise)
      view.y = MathUtils.lerp(y, above.y, rise)
    }
    if (
      phase === 'play' ||
      (!reduced &&
        (phase === 'grail' ||
          phase === 'flight' ||
          camera.position.distanceToSquared(goal.position) > 0.00005 ||
          look.current.distanceToSquared(goal.target) > 0.00005 ||
          Math.abs(view.scale - scale) > 0.0005 ||
          Math.abs(view.x - x) + Math.abs(view.y - y) > 0.0005))
    )
      invalidate()
    const zoom = view.scale * (1 + 10 * travel.current.depth ** 2)
    if (
      t ||
      lens.zoom !== zoom ||
      lens.view?.fullWidth !== width ||
      lens.view.fullHeight !== height ||
      lens.view.offsetX !== width * view.x ||
      lens.view.offsetY !== height * view.y
    ) {
      lens.zoom = zoom
      lens.setViewOffset(
        width,
        height,
        width * view.x * (1 - t),
        height * view.y * (1 - t),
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
  const escape = useRef(-100)
  const pending = useRef(true)
  useLayoutEffect(() => {
    pending.current = true
  }, [phase])
  useFrame(({ clock }) => {
    if (!pending.current) return
    since.current = clock.elapsedTime
    if (phase === 'flight') escape.current = since.current
    pending.current = false
  }, -2)
  return { since, escape }
}

function Ready({ onReady }: { onReady: () => void }) {
  useFirstFrame(onReady)
  return null
}

function Scene({
  controls,
  lamp,
  harbor,
  matched,
  launch,
  full,
  phase,
  dock,
  game,
  reduced,
  dragAngle,
  onGameChange,
  onReady,
  onPig,
  onDelivered,
}: Props) {
  const { since, escape } = usePhaseClock(phase)
  const room = useRef<Group>(null)
  const night = useRef<Group>(null)
  const fog = useRef<Fog>(null)
  const arena =
    phase === 'ready' || phase === 'play' || phase === 'won' || phase === 'lost'
  const hand = useRef(new Vector3())
  const hip = useRef<Group>(null)
  const hurt = useRef(-10)
  useFrame(({ clock }) => {
    if (fog.current) {
      const lift =
        phase === 'flight'
          ? MathUtils.smootherstep(
              clock.elapsedTime - since.current,
              timeline.flight.rise,
              timeline.flight.done - 0.07,
            )
          : arena
            ? 1
            : 0
      fog.current.near = 9 + 14 * lift
      fog.current.far = 27 + 13 * lift
    }
    if (room.current) {
      const lift =
        phase === 'flight'
          ? MathUtils.smootherstep(
              clock.elapsedTime - since.current,
              timeline.flight.rise,
              timeline.flight.done - 0.07,
            )
          : 0
      room.current.scale.setScalar(Math.max(0.0001, 1 - lift))
      room.current.position.z = -5.4 * lift
      room.current.visible = lift < 1
    }
    if (phase === 'play' && game.current.time - game.current.hurt < 0.05)
      hurt.current = clock.elapsedTime
  })
  const pigHome = phase === 'dock' || phase === 'grail' || phase === 'papers'
  return (
    <>
      <CameraRig since={since} full={full} phase={phase} reduced={reduced} />
      <Ready onReady={onReady} />
      <color attach="background" args={['#11213e']} />
      <Observatory reduced={reduced} game={game} />
      {phase === 'dock' && !full && (
        <Pin link={harbor} position={[3.94, 2.08, -11]} />
      )}
      <AmbientFrames
        paused={
          reduced || phase === 'play' || phase === 'flight' || phase === 'grail'
        }
        fps={25}
      />
      <fog ref={fog} attach="fog" args={['#456996', 9, 27]} />
      <hemisphereLight args={['#bfdcff', '#b886df', 1.19]} />
      <directionalLight
        color="#76edff"
        position={[-6, 3, -8]}
        intensity={4.1}
      />
      <directionalLight
        color="#ffe4cf"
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
      {!arena && (
        <group ref={room}>
          <SetPiece
            from={[0, 0.48, 0]}
            turn={[0, -0.04, 0]}
            start={0.14}
            end={0.92}
          >
            <Docking
              controls={controls}
              dock={dock}
              phase={phase}
              reduced={reduced}
              dragAngle={dragAngle}
            />
          </SetPiece>
          <SetPiece from={[0, 0, -3.4]} start={0.03} end={0.74}>
            <Lab reduced={reduced} lamp={lamp} />
          </SetPiece>
          {(phase === 'grail' ||
            phase === 'papers' ||
            phase === 'flight' ||
            (phase === 'dock' && !reduced && isSolved(dock))) && (
            <Researchers phase={phase} matched={matched} reduced={reduced} />
          )}
        </group>
      )}
      <group ref={night}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[40, 48]} />
          <LabFloor />
        </mesh>
        {!reduced && <Air />}
        <group position={ARENA}>
          {(phase === 'won' || phase === 'lost') && (
            <Pin link={lamp} position={[-1.32, 1.62, 0]} />
          )}
          <Slim>
            <Patient
              pose={
                phase === 'won'
                  ? 'dance'
                  : phase === 'lost'
                    ? 'recline'
                    : phase === 'play'
                      ? 'scared'
                      : 'stand'
              }
              reach={phase === 'flight' ? { hand, since } : undefined}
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
          {launch && !pigHome && !reduced && (
            <Slim>
              <Pig position={PIG} since={escape} contact={hip} />
            </Slim>
          )}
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
        {launch && (
          <Delivery waiting={phase === 'papers'} room={room} night={night}>
            <group position={ARENA}>
              <NightWatch
                game={game}
                phase={phase}
                since={since}
                reduced={reduced}
              />
            </group>
            <Courier
              launch={launch}
              hand={hand}
              hip={hip}
              onDelivered={onDelivered}
              phase={phase}
              since={since}
              game={game}
              reduced={reduced}
            />
          </Delivery>
        )}
      </group>
    </>
  )
}

export default function World(props: Props) {
  return (
    <PreparedCanvas
      film="lab"
      shadows="percentage"
      frameloop="demand"
      dpr={[1, 1.5]}
      resize={{ offsetSize: true, debounce: 0, scroll: false }}
      camera={{ fov: 40, near: 0.1, far: 80, position: stations.dock.position }}
    >
      <Scene {...props} />
    </PreparedCanvas>
  )
}
