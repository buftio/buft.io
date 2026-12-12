'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import {
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  type Group,
} from 'three'
import { FACTORY, type Game } from './factory'
import { BORDER, H, W, sites, toWorld, type Site } from './map'
import { tints } from './items'
import { Bank } from './models/bank'
import { Border } from './models/border'
import { Business } from './models/business'
import { Customs } from './models/customs'
import { Lot } from './models/lot'
import { RocketSite } from './models/rocket'
import { Shop } from './models/shop'
import { TaxOffice } from './models/tax'
import { Toll } from './models/toll'
import { Workshop } from './models/workshop'

function grid(tint: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#817783'
  ctx.fillRect(0, 0, 64, 64)
  const glaze = ctx.createLinearGradient(0, 0, 0, 64)
  glaze.addColorStop(0, '#fff6dc')
  glaze.addColorStop(0.05, tint)
  glaze.addColorStop(0.93, tint)
  glaze.addColorStop(1, '#ae999a')
  ctx.fillStyle = glaze
  ctx.beginPath()
  ctx.roundRect(0.8, 0.8, 62.4, 62.4, 4)
  ctx.fill()
  ctx.strokeStyle = '#ffffff4a'
  ctx.lineWidth = 1.3
  ctx.stroke()
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}

export function Floor() {
  const home = useMemo(() => {
    const t = grid('#bcdadd')
    t.repeat.set(BORDER, H)
    return t
  }, [])
  const away = useMemo(() => {
    const t = grid('#f8d998')
    t.repeat.set(W - BORDER - 1, H)
    return t
  }, [])
  const [left] = toWorld(0, 0)
  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[left - 0.5 + BORDER / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[BORDER, H]} />
        <meshStandardMaterial map={home} roughness={1} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[left - 0.5 + BORDER + 1 + (W - BORDER - 1) / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[W - BORDER - 1, H]} />
        <meshStandardMaterial map={away} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, 0]}>
        <planeGeometry args={[80, 60]} />
        <meshStandardMaterial color="#789c8c" roughness={1} />
      </mesh>
    </>
  )
}

const back = (x: number) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2

function Bounce({
  game,
  site,
  children,
}: {
  game: RefObject<Game>
  site: Site
  children: React.ReactNode
}) {
  const group = useRef<Group>(null)
  const born = useRef<number | null>(null)
  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    born.current ??= clock.elapsedTime
    const grow = back(Math.min(1, (clock.elapsedTime - born.current) / 0.5))
    const since = game.current.time - (game.current.hit[site] ?? -9)
    const squash = since < 0.3 ? Math.sin((since / 0.3) * Math.PI) * 0.1 : 0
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
  reduced,
}: {
  game: RefObject<Game>
  reduced: boolean
  state: {
    registered: boolean
    minted: boolean
    banks: boolean
    rocket: number
    launched: boolean
  }
}) {
  const stage = state.launched
    ? 'launched'
    : state.rocket >= FACTORY
      ? 'factory'
      : 'plot'
  return (
    <>
      <Border game={game} />
      {(Object.keys(sites) as Site[]).map((name) => {
        const s = sites[name]
        const [x, z] = toWorld(s.x + (s.w - 1) / 2, s.y + (s.h - 1) / 2)
        if (name === 'business' && !state.registered)
          return (
            <group key="lot" position={[x, 0, z]}>
              <Lot game={game} reduced={reduced} />
            </group>
          )
        if (name === 'workshop' && !state.minted) return null
        return (
          <group key={name} position={[x, 0, z]}>
            <Bounce game={game} site={name}>
              {name === 'shop' ? (
                <Shop game={game} />
              ) : name === 'business' ? (
                <Business game={game} />
              ) : name === 'tax' ? (
                <TaxOffice game={game} banks={state.banks} />
              ) : name === 'bank' ? (
                <Bank game={game} connected={state.banks} />
              ) : name === 'booth' ? (
                <Customs game={game} />
              ) : name === 'workshop' ? (
                <Workshop game={game} />
              ) : (
                <RocketSite key={stage} game={game} stage={stage} />
              )}
            </Bounce>
            {name === 'booth' && <Toll game={game} />}
          </group>
        )
      })}
      {Object.values(sites).flatMap((s) =>
        s.ports.map((port) => {
          const [x, z] = toWorld(port.x, port.y)
          return (
            <mesh
              key={`${port.x},${port.y}`}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[x, 0.012, z]}
            >
              <ringGeometry args={[0.3, 0.42, 24]} />
              <meshBasicMaterial color={tints[port.kind]} />
            </mesh>
          )
        }),
      )}
    </>
  )
}
