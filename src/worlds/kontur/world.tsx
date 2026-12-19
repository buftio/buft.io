'use client'
import { SetPiece } from '../../three/arrival'
import { useFirstFrame } from '../../three/canvas/first-frame'
import type { PathPin } from '../../components/paths/pin'

import { PreparedCanvas } from '../../three/canvas/prepared-canvas'
import { DisplayFrames } from '../../three/canvas/ambient-frames'
import { useTravel } from '../../components/world-travel'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Matrix4 } from 'three'
import { Rig } from './camera'
import { DeliveryGuide } from './guide'
import { LaunchSky } from './sky'
import { step, FACTORY, type Game } from './factory'
import { Flood } from './flood'
import { Input, type Look } from './input'
import { Belts } from './items'
import { releaseUnbaked } from './models/miniatures'
import { Orchard } from './models/orchard'
import { Rabbit, rabbitState } from './models/rabbit'
import { Mood } from './light'
import { Scenery } from './models/scenery'
import { Port } from './models/port'
import type { Dir } from './map'
import { Floor } from './board'
import { Sites } from './sites'

export type Signal =
  | 'sold'
  | 'denied'
  | 'back'
  | 'built'
  | 'coin'
  | 'broke'
  | 'lift'

type Props = {
  game: RefObject<Game>
  guide: RefObject<HTMLDivElement | null>
  port: PathPin
  onChange: () => void
  onSignal: (signal: Signal) => void
  onStamp: () => void
  onInspect: (look: Look) => void
  onReady: () => void
  stamped: boolean
  registered: boolean
  inspecting: boolean
  reduced: boolean
}

const settled = (seen: Matrix4, now: Matrix4) =>
  seen.elements.every((value, i) => Math.abs(value - now.elements[i]) < 1e-4)

function Pace({ stamped, paused }: { stamped: boolean; paused: boolean }) {
  const canvas = useThree((state) => state.gl.domElement)
  const travel = useTravel()
  const seen = useMemo(() => ({ view: new Matrix4(), lens: new Matrix4() }), [])
  const busy = useRef({ until: 0, pressed: false })
  useEffect(() => {
    if (stamped) busy.current.until = performance.now() + 1600
  }, [stamped])
  useEffect(() => {
    const state = busy.current
    const press = () => (state.pressed = true)
    const release = () => (state.pressed = false)
    canvas.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    return () => {
      canvas.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  }, [canvas])
  useFrame(({ camera, invalidate }) => {
    if (paused) return
    const moving =
      !settled(seen.view, camera.matrixWorld) ||
      !settled(seen.lens, camera.projectionMatrix)
    seen.view.copy(camera.matrixWorld)
    seen.lens.copy(camera.projectionMatrix)
    const { until, pressed } = busy.current
    const flying = !!travel.current.flight
    if (moving || pressed || flying || performance.now() < until) invalidate()
  })
  return null
}

const layoutOf = (game: Game) => ({
  version: game.version,
  belts: [...game.belts].map(([at, belt]): [number, Dir] => [at, belt.dir]),
  registered: game.registered,
  minted: game.minted,
  banks: game.banks,
  rocket: game.rocket,
  launched: game.launched,
})

function Scene({
  game,
  guide,
  port,
  onChange,
  onSignal,
  onStamp,
  inspecting,
  stamped,
  onInspect,
  onReady,
  reduced,
}: Props) {
  const [layout, setLayout] = useState(() => layoutOf(game.current))
  const tick = useRef(0)
  const rabbit = useRef(rabbitState())
  useFirstFrame(onReady)
  useEffect(() => releaseUnbaked, [])
  useFrame((_, dt) => {
    if (inspecting) return
    const state = game.current
    if (reduced && !state.registered) return
    step(state, Math.min(dt, 0.05))
    tick.current += dt
    if (state.version !== layout.version || tick.current > 0.19) {
      tick.current = 0
      if (state.version !== layout.version) setLayout(layoutOf(state))
      onChange()
    }
  }, -1)
  return (
    <>
      <Rig game={game} reduced={reduced} />
      <Pace stamped={stamped} paused={inspecting} />
      <DeliveryGuide game={game} guide={guide} reduced={reduced} />
      <Mood game={game} reduced={reduced} />
      <Scenery game={game} reduced={reduced} />
      <SetPiece from={[3.4, 0, -0.4]} start={0.06} end={0.87}>
        <Port
          link={port}
          game={game}
          reduced={reduced}
          playing={layout.registered}
        />
      </SetPiece>
      <Orchard game={game} reduced={reduced} />
      <Rabbit rabbit={rabbit} reduced={reduced} />
      <Floor />
      <Belts game={game} belts={layout.belts} reduced={reduced} />
      <Sites game={game} state={layout} stamped={stamped} reduced={reduced} />
      <Input
        game={game}
        rabbit={rabbit}
        reduced={reduced}
        onSignal={onSignal}
        onStamp={onStamp}
        onInspect={onInspect}
      />
      {!reduced && layout.rocket >= FACTORY && <LaunchSky game={game} />}
      {!reduced && layout.launched && <Flood game={game} />}
    </>
  )
}

export default function World(props: Props) {
  const paused = props.inspecting || (props.reduced && !props.registered)
  return (
    <PreparedCanvas
      film="town"
      shadows="percentage"
      frameloop="demand"
      dpr={[1, 1.5]}
      resize={{ scroll: false, offsetSize: true, debounce: 0 }}
      camera={{ fov: 40, near: 0.1, far: 80, position: [0, 14, 10] }}
    >
      <Scene {...props} />
      <DisplayFrames paused={paused} />
    </PreparedCanvas>
  )
}
