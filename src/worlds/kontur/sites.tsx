'use client'

import { SetPiece } from '../../three/arrival'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import type { Group } from 'three'
import { FACTORY, type Game } from './factory'
import { sites, toWorld, type Site } from './map'
import { Bank } from './models/bank'
import { Border } from './models/border'
import { Business } from './models/business'
import { Customs } from './models/customs'
import { Lot } from './models/lot'
import { RocketSite } from './models/rocket'
import { Shop } from './models/shop'
import { TaxOffice } from './models/tax'
import { Toll } from './models/toll'
import { Handoff } from '../../components/paths/flight/handoff'
import { Workshop } from './models/workshop'

const back = (x: number) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2

function Bounce({
  game,
  site,
  reduced,
  children,
}: {
  game: RefObject<Game>
  site: Site
  reduced: boolean
  children: React.ReactNode
}) {
  const group = useRef<Group>(null)
  const born = useRef<number | null>(null)
  useFrame(() => {
    const g = group.current
    if (!g) return
    if (reduced) {
      g.scale.setScalar(1)
      return
    }
    born.current ??= game.current.time
    const grow = back(Math.min(1, (game.current.time - born.current) / 0.5))
    const since = game.current.time - (game.current.hit[site] ?? -9)
    const squash = since < 0.3 ? Math.sin((since / 0.3) * Math.PI) * 0.046 : 0
    g.scale.set(
      grow * (1 + squash * 0.6),
      grow * (1 - squash),
      grow * (1 + squash * 0.6),
    )
  })
  return <group ref={group}>{children}</group>
}

export function Sites({
  game,
  state,
  stamped,
  reduced,
}: {
  game: RefObject<Game>
  reduced: boolean
  stamped: boolean
  state: {
    registered: boolean
    minted: boolean
    banks: boolean
    rocket: number
    launched: boolean
  }
}) {
  const tall = useThree(({ size }) => size.width / size.height < 0.8)
  const stage = state.launched
    ? 'launched'
    : state.rocket >= FACTORY
      ? 'factory'
      : 'plot'
  return (
    <>
      <Border game={game} reduced={reduced} />
      {(Object.keys(sites) as Site[]).map((name) => {
        const s = sites[name]
        const [x, z] = toWorld(s.x + (s.w - 1) / 2, s.y + (s.h - 1) / 2)
        if (name === 'business' && !state.registered)
          return (
            <group key="lot" position={[x, 0, z]}>
              <SetPiece
                from={[0, 1.59, 0]}
                turn={[0, 0.21, 0]}
                start={0.31}
                end={1}
              >
                <Lot game={game} stamped={stamped} reduced={reduced} />
              </SetPiece>
            </group>
          )
        if (name === 'workshop' && !state.minted) return null
        return (
          <group
            key={name}
            position={[x, 0, z]}
            rotation-y={tall && name !== 'booth' ? Math.PI / 2 : 0}
          >
            <SetPiece
              from={[0, 2.68, 0]}
              start={0.04 + 0.27 * Math.min(1, (z + 7) / 14)}
              end={0.87 + 0.11 * Math.min(1, (z + 7) / 14)}
            >
              <Bounce game={game} reduced={reduced} site={name}>
                {name === 'shop' ? (
                  <>
                    <Handoff prop="fruit" position={[0, 1.66, -0.38]} />
                    <Shop game={game} reduced={reduced} />
                  </>
                ) : name === 'business' ? (
                  <Business game={game} reduced={reduced} />
                ) : name === 'tax' ? (
                  <TaxOffice
                    game={game}
                    reduced={reduced}
                    banks={state.banks}
                  />
                ) : name === 'bank' ? (
                  <Bank game={game} reduced={reduced} connected={state.banks} />
                ) : name === 'booth' ? (
                  <Customs game={game} reduced={reduced} />
                ) : name === 'workshop' ? (
                  <Workshop game={game} reduced={reduced} />
                ) : (
                  <RocketSite
                    key={stage === 'plot' ? 'pad' : 'gantry'}
                    game={game}
                    stage={stage}
                    reduced={reduced}
                  />
                )}
              </Bounce>
            </SetPiece>
            {name === 'booth' && <Toll game={game} />}
          </group>
        )
      })}
    </>
  )
}
