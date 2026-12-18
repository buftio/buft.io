'use client'
import { SetPiece } from '../three/arrival'
import { useFirstFrame } from '../three/first-frame'
import type { PathPin } from '../paths/pin'

import { PreparedCanvas } from '../three/prepared-canvas'
import { useFrame } from '@react-three/fiber'
import { useRef, useState, type RefObject } from 'react'
import { Rig } from './camera'
import { DeliveryGuide } from './guide'
import { LaunchSky } from './sky'
import { step, FACTORY, type Game } from './factory'
import { Flood } from './flood'
import { Input, type Look } from './input'
import { Belts } from './items'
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
      frameloop={paused ? 'demand' : 'always'}
      dpr={[1, 1.5]}
      resize={{ scroll: false, offsetSize: true, debounce: 0 }}
      camera={{ fov: 40, near: 0.1, far: 80, position: [0, 14, 10] }}
    >
      <Scene {...props} />
    </PreparedCanvas>
  )
}
