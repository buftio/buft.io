'use client'
import { AmbientFrames } from '../three/ambient-frames'
import { useFirstFrame } from '../three/first-frame'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useRef, useState, type RefObject } from 'react'
import { Rig } from './camera'
import { DeliveryGuide } from './guide'
import { step, type Game } from './factory'
import { Flood } from './flood'
import { Input, type Look } from './input'
import { Belts } from './items'
import { Orchard } from './models/orchard'
import { Rabbit, rabbitState } from './models/rabbit'
import { Mood, Scenery } from './models/scenery'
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
  onChange: () => void
  onSignal: (signal: Signal) => void
  onInspect: (look: Look) => void
  onReady: () => void
  inspecting: boolean
  reduced: boolean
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
  onChange,
  onSignal,
  inspecting,
  onInspect,
  onReady,
  reduced,
}: Props) {
  const [layout, setLayout] = useState(() => layoutOf(game.current))
  const tick = useRef(0)
  const rabbit = useRef(rabbitState())
  const invalidate = useThree((s) => s.invalidate)
  useFirstFrame(onReady)
  useFrame((_, dt) => {
    if (inspecting) return
    const state = game.current
    if (state.registered) invalidate()
    const before = state.version
    step(state, Math.min(dt, 0.05))
    tick.current += dt
    if (state.version !== before || tick.current > 0.25) {
      tick.current = 0
      if (state.version !== layout.version) setLayout(layoutOf(state))
      onChange()
    }
  })
  return (
    <>
      <AmbientFrames
        paused={inspecting || layout.registered}
        fps={25}
        keepOffscreen
      />
      <Rig game={game} reduced={reduced} />
      <DeliveryGuide game={game} guide={guide} reduced={reduced} />
      <Mood />
      <Scenery reduced={reduced} />
      <Orchard reduced={reduced} />
      <Rabbit rabbit={rabbit} reduced={reduced} />
      <Floor />
      <Belts belts={layout.belts} />
      <Sites game={game} state={layout} reduced={reduced} />
      <Input
        game={game}
        rabbit={rabbit}
        reduced={reduced}
        onSignal={onSignal}
        onInspect={onInspect}
      />
      {layout.launched && <Flood game={game} />}
    </>
  )
}

export default function World(props: Props) {
  return (
    <Canvas
      shadows="percentage"
      frameloop="demand"
      dpr={[1, 1.5]}
      resize={{ scroll: false, offsetSize: true, debounce: 0 }}
      camera={{ fov: 40, near: 0.1, far: 80, position: [0, 14, 10] }}
    >
      <Scene {...props} />
    </Canvas>
  )
}
