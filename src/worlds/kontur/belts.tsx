'use client'

import { useFrame } from '@react-three/fiber'
import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import {
  CanvasTexture,
  InstancedMesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  RepeatWrapping,
} from 'three'
import { geo } from '../../three/clay/primitives'
import { itemMaterial } from './models/kit'
import { itemGeometry, itemHeight } from '@/cameos/market/goods'
import { nextRoute, linkCost } from './routes'
import { SPEED, isOpen, type Game, type Item } from './factory'
import { DIRS, key, cellOf, sites, toWorld, type Dir, type Kind } from './map'

export const tints: Record<Kind, string> = {
  potato: '#b08a5a',
  tomato: '#e0533d',
  bear: '#7a5236',
  van: '#6f7d4a',
  banana: '#f2d14b',
  grapes: '#7d4fa3',
  monkey: '#a87a52',
  car: '#e23b2e',
  paper: '#fbfbf7',
  gray: '#9aa0a8',
  gold: '#f2bf3a',
  diamond: '#7fe3ff',
}
const kinds = Object.keys(tints) as Kind[]

// This chunk starts loading during the incoming trip. Build one conveyor
// model per frame so opening the town doesn't have to make all twelve at once.
if (typeof window !== 'undefined') {
  let next = 0
  requestAnimationFrame(function prepare() {
    itemGeometry(kinds[next++])
    if (next < kinds.length) requestAnimationFrame(prepare)
  })
}

const itemScale = ({ kind, n }: Item) => {
  if (kind === 'van' || kind === 'car') return 1.08
  if (kind === 'diamond') return 0.9 + n * 0.044
  if (kind === 'gold' || kind === 'gray' || kind === 'paper') return 1.25
  return 1.34
}
export const heightOf = (item: Item) => itemHeight[item.kind] * itemScale(item)
const output = (
  site: 'business' | 'shop' | 'tax',
  dx: number,
  y: number,
  dz: number,
  tall: boolean,
) => {
  const { x, y: row, w, h } = sites[site]
  const [cx, cz] = toWorld(x + (w - 1) / 2, row + (h - 1) / 2)
  return { x: cx + (tall ? dz : dx), y, z: cz + (tall ? -dx : dz) }
}
const outlets = [false, true].map((tall) => ({
  printer: output('business', 0.43, 0.81, 0.62, tall),
  drawer: output('shop', 0.51, 0.76, 0.8, tall),
  mint: output('tax', 0, 0.55, 0.84, tall),
}))
const CAP = 320

export type Placed = {
  item: Item
  x: number
  y: number
  z: number
  yaw: number
}

/** Where every visible item sits right now: riding a belt, waiting in a pile, or in the player's hand. */
export function eachItem(
  game: Game,
  reduced: boolean,
  hand: { x: number; z: number } | null,
  visit: (placed: Placed) => void,
  tall = false,
) {
  const { printer, drawer, mint } = outlets[tall ? 1 : 0]
  for (const [at, belt] of game.belts) {
    const [cx, cz] = toWorld(...cellOf(at))
    const [dx, dz] = DIRS[belt.dir]
    for (const item of belt.items) {
      const [fx, fz] = DIRS[item.entry ?? belt.dir]
      const p = item.p,
        q = 1 - p
      visit({
        item,
        x: cx + 0.5 * (dx * p * p - fx * q * q),
        z: cz + 0.5 * (dz * p * p - fz * q * q),
        y: 0.1,
        yaw: -Math.atan2(fz * q + dz * p, fx * q + dx * p),
      })
    }
  }
  for (const [at, pile] of game.piles) {
    if (!pile.length || game.belts.has(at)) continue
    const [cx, cz] = toWorld(...cellOf(at))
    const base = [0, 0, 0, 0]
    pile.forEach((item, i) => {
      const paper = item.kind === 'paper'
      const split = item.kind === 'diamond'
      const slot = split ? i % 4 : 0
      const x = cx + (split ? (slot % 2 ? 0.22 : -0.22) : 0)
      const z = cz + (split ? (slot > 1 ? 0.22 : -0.22) : 0)
      const y = 0.012 + base[slot]
      base[slot] += heightOf(item)
      const source = paper ? printer : item.kind === 'gold' ? mint : drawer
      const flight =
        reduced || item.emitted === undefined
          ? 0
          : Math.max(0, 1 - (game.time - item.emitted) / 0.45)
      const arc = flight * (1 - flight)
      visit({
        item,
        x: x + (source.x - x) * flight,
        z: z + (source.z - z) * flight + (paper ? 0.8 : 0.95) * arc,
        y: y + (source.y - y) * flight + (paper ? 0.85 : 1.55) * arc,
        yaw: paper
          ? Math.sin(item.id * 7.3) * 0.16 + arc
          : item.id * 1.7 + arc * 3,
      })
    })
  }
  if (game.held && hand)
    visit({ item: game.held.item, x: hand.x, z: hand.z, y: 0.6, yaw: 0 })
}

const dummy = new Object3D()

export function Items({
  game,
  reduced,
  hand,
  lit,
}: {
  game: RefObject<Game>
  reduced: boolean
  hand: RefObject<{ x: number; z: number } | null>
  lit: RefObject<number | null>
}) {
  const meshes = useRef<Partial<Record<Kind, InstancedMesh | null>>>({})
  const counts = useRef<Partial<Record<Kind, number>>>({})
  useFrame(({ size }) => {
    for (const kind of kinds) counts.current[kind] = 0
    eachItem(
      game.current,
      reduced,
      hand.current,
      ({ item, x, y, z, yaw }) => {
        const mesh = meshes.current[item.kind]
        const n = counts.current[item.kind]!
        if (!mesh || n >= CAP) return
        const held = game.current.held?.item === item
        const glow = held ? 1.17 : item.id === lit.current ? 1.1 : 1
        dummy.position.set(x, y + (glow > 1 ? 0.06 : 0), z)
        dummy.rotation.set(0, yaw, 0)
        dummy.scale.setScalar(glow * itemScale(item))
        dummy.updateMatrix()
        mesh.setMatrixAt(n, dummy.matrix)
        counts.current[item.kind] = n + 1
      },
      size.width / size.height < 0.8,
    )
    for (const kind of kinds) {
      const mesh = meshes.current[kind]
      if (!mesh) continue
      mesh.count = counts.current[kind]!
      if (mesh.count) {
        mesh.instanceMatrix.clearUpdateRanges()
        mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
        mesh.instanceMatrix.needsUpdate = true
      }
    }
  })
  return (
    <>
      {kinds.map((kind) => (
        <instancedMesh
          key={kind}
          ref={(mesh) => {
            meshes.current[kind] = mesh
          }}
          args={[itemGeometry(kind), itemMaterial, CAP]}
          castShadow
          frustumCulled={false}
        />
      ))}
    </>
  )
}

function arrows(plan = false) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = plan ? '#1f7264' : '#3a4150'
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = plan ? '#dcab4c' : '#4a5366'
  ctx.fillRect(0, 0, 6, 64)
  ctx.fillRect(58, 0, 6, 64)
  ctx.strokeStyle = plan ? '#ffee97' : '#8fa6c9'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(18, 40)
  ctx.lineTo(32, 26)
  ctx.lineTo(46, 40)
  ctx.stroke()
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}

let belt: MeshStandardMaterial | undefined
const beltMaterial = () =>
  (belt ??= new MeshStandardMaterial({ map: arrows(), roughness: 0.9 }))

export const turnOf = (dir: Dir) => -(dir - 3) * (Math.PI / 2)

export function BeltTile({
  material = beltMaterial(),
  lifted = false,
}: {
  material?: MeshStandardMaterial
  lifted?: boolean
}) {
  return (
    <mesh
      geometry={geo.slab}
      material={material}
      scale={[0.94, 0.1, 0.94]}
      castShadow={lifted}
      receiveShadow
    />
  )
}

let preview: MeshBasicMaterial | undefined
const markings = () =>
  (preview ??= new MeshBasicMaterial({
    map: arrows(true),
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  }))

const BELTS = 200

export function Belts({
  game,
  belts,
  reduced,
}: {
  game: RefObject<Game>
  belts: [number, Dir][]
  reduced: boolean
}) {
  const mesh = useRef<InstancedMesh>(null)
  const drawing = useRef<InstancedMesh>(null)
  const since = useRef(new Map<number, number>())
  const placing = useRef(false)
  const shown = useRef('')
  const update = useCallback(
    (time: number) => {
      const instances = mesh.current
      if (!instances) return
      let animated = false
      belts.forEach(([at, dir], i) => {
        const start = since.current.get(at)
        const travel =
          start === undefined
            ? 1
            : Math.min(1, Math.max(0, (time - start) / 0.24))
        if (travel < 1) animated = true
        const [x, z] = toWorld(...cellOf(at))
        dummy.position.set(x, 0.05 + Math.sin(travel * Math.PI) * 0.088, z)
        dummy.rotation.set(0, turnOf(dir), 0)
        const width = 0.94 * (1 - (1 - travel) ** 3)
        dummy.scale.set(width, 0.1, width)
        dummy.updateMatrix()
        instances.setMatrixAt(i, dummy.matrix)
      })
      placing.current = animated
      instances.count = belts.length
      instances.instanceMatrix.needsUpdate = true
    },
    [belts],
  )
  useLayoutEffect(() => {
    const times = since.current
    let delay = 0
    const g = game.current
    for (const at of times.keys()) if (!g.belts.has(at)) times.delete(at)
    for (const [at] of belts) {
      if (times.has(at)) continue
      const active = !reduced && !g.belts.get(at)?.fixed
      times.set(at, active ? g.time + delay : -1)
      if (active) delay += 0.045
    }
    update(g.time)
  }, [belts, game, reduced, update])

  useFrame(() => {
    const g = game.current
    beltMaterial().map!.offset.y = -((g.time * SPEED) % 1)
    if (placing.current) update(g.time)
    const plan = drawing.current
    if (!plan) return
    const route = nextRoute(g)
    plan.visible =
      !!route &&
      !g.held &&
      (route.id !== 'imports' || isOpen(g)) &&
      g.tiles >= linkCost(g, route)
    if (!route || !plan.visible) return
    const id = route.id + g.version
    if (shown.current === id) return
    shown.current = id
    let n = 0
    for (const [x, y, dir] of route.path) {
      if (g.belts.has(key(x, y))) continue
      const [px, pz] = toWorld(x, y)
      dummy.position.set(px, 0.018, pz)
      dummy.rotation.set(0, turnOf(dir), 0)
      dummy.scale.set(0.9, 0.02, 0.9)
      dummy.updateMatrix()
      plan.setMatrixAt(n++, dummy.matrix)
    }
    plan.count = n
    plan.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <instancedMesh
        ref={mesh}
        args={[geo.slab, beltMaterial(), BELTS]}
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={drawing}
        name="planned-belt"
        args={[geo.slab, markings(), 12]}
        frustumCulled={false}
      />
    </>
  )
}
