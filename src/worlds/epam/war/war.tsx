'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type * as THREE from 'three'
import type { SlideMeta } from '../slide-data'
import { remember } from '../../../kit/memory'
import { Tumors } from '../tumors'
import { SWEEP } from '../journey'
import { Base } from './base'
import { field } from '../lands/threat'
import { Corruption, fieldTexture } from './corruption'
import { Comets } from './comets'
import { Fireworks } from './fireworks'
import { DEPOSITS } from '../../../lib/dawnhold/sites.ts'
import { FirstBuild, NextLight, Question, isWhy, type Ask } from './ask'
import {
  build,
  charge,
  economy,
  relink,
  MINE,
  POST,
  spotAt,
} from '../../../lib/dawnhold/build.ts'
import { aimFog, clearFog, fog, fogTexture, paintFog } from './fog'
import { Buildings, type Ghost } from './buildings'
import { Deposits } from './deposits'
import { createCrowd, headcount, syncCrowd } from './crowd'
import type { Terrain } from './terrain'
import {
  CELL,
  observe,
  reveal,
  step,
  warriors,
} from '../../../lib/dawnhold/sim.ts'
import { warOf } from './warm'
import { Network } from './network'
import { Villagers } from './villagers'
import { Warriors } from './warriors'

const well = DEPOSITS.find((site) => site.id === 'first-well')!
// Just inside Dawnhold's eastern edge of light, on clear tissue facing the Maw.
const firstLight = { x: 17728, y: 19750 }
const secondLight = { x: 19829, y: 21891 }
const DT = 0.1
const REPORT = 0.25
const OPEN = 1e9
const ASK_MS = 2400

export type Tap = { x: number; y: number; at: number; grab: number }
export type Status = {
  contained: number
  tumors: number
  time: number
  won: number | null
  corrupted: number
  warriors: number
  crowd: number
  fallen: number
  shownFallen: number
  shownEaten: number
  villagers: number
  lost: number
  fat: number
  income: number
  mines: number
  lighthouses: number
}
export function War({
  meta,
  land,
  scan,
  tap,
  onTap,
  reduced,
  onStatus,
  paused,
  visiting,
  showFolk,
  onCompiled,
}: {
  meta: SlideMeta
  land: Terrain
  scan: number
  tap: Tap | null
  onTap: (x: number, y: number, scale: number) => void
  reduced: boolean
  paused: boolean
  visiting: boolean
  showFolk: boolean
  onCompiled: () => void
  onStatus: (status: Status) => void
}) {
  const [war] = useState(() => {
    const game = warOf(meta, land)
    relink(game)
    return game
  })
  const [crowd] = useState(() => createCrowd())
  const texture = useMemo(() => fieldTexture(war), [war])
  const light = useMemo(() => fogTexture(war), [war])
  const fogged = useRef(-1)
  const dawn = useRef(-OPEN)
  const ghosts = useRef<Ghost[]>([])
  const [ask, setAsk] = useState<Ask | null>(null)
  const asking = useRef<{ next?: Ask | null; shown: Ask | null }>({
    shown: null,
  })
  const version = useRef(0)
  const clock = useRef({ last: -1, debt: 0, reported: 0 })
  const sweep = useRef({
    scan: 0,
    at: 0,
    sent: true,
    first: false,
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  })

  useEffect(() => {
    if (!tap) return
    const made = build(war, tap.x, tap.y, tap.grab)
    if (made === 'post') remember('lantern')
    if (!isWhy(made)) {
      asking.current.next = null
      return
    }
    const spot = spotAt(war, tap)
    const at = spot ?? tap
    ghosts.current.push({ x: at.x, y: at.y, mine: !!spot })
    asking.current.next = {
      x: at.x,
      y: at.y,
      mine: !!spot,
      why: made,
      cost: spot ? MINE : POST,
      at: tap.at,
    }
  }, [tap, war])

  useEffect(() => () => texture.dispose(), [texture])

  const camera = useThree((state) => state.camera)
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const root = useRef<THREE.Group>(null)
  useEffect(() => {
    const group = root.current
    if (!group) return
    let live = true
    const finish = () => {
      if (live) onCompiled()
    }
    gl.compileAsync(group, camera, scene).then(finish, finish)
    return () => {
      live = false
    }
  }, [gl, camera, scene, onCompiled])
  useEffect(() => {
    field.war = war
    field.tumors = meta.tumors
    aimFog(war, light)
    return () => {
      if (field.war === war) {
        field.war = null
        field.tumors = []
      }
      clearFog()
      light.dispose()
    }
  }, [war, light, meta])

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production')
      Object.assign(window, { epamWar: { war, crowd, camera } })
  }, [war, crowd, camera])

  useFrame((state, delta) => {
    const now = state.clock.elapsedTime
    if (!scan || visiting) {
      clock.current.last = now
      if (visiting) fog.uFogOn.value = 0
      return
    }
    const q = asking.current
    const stale = q.shown && performance.now() - q.shown.at > ASK_MS
    if (q.next !== undefined || stale) {
      q.shown = q.next ?? null
      q.next = undefined
      setAsk(q.shown)
    }
    const c = clock.current
    if (c.last < 0) c.last = now
    if (!paused) c.debt += Math.min(0.5, now - c.last)
    c.last = now
    while (c.debt >= DT) {
      step(war, DT)
      economy(war, DT)
      c.debt -= DT
      version.current++
    }
    if (sweep.current.scan !== scan) {
      const free = sweep.current.scan === 0
      const camera = state.camera as THREE.OrthographicCamera
      const width = free ? meta.width : state.size.width / camera.zoom
      const height = free ? meta.height : state.size.height / camera.zoom
      sweep.current = {
        scan,
        at: now,
        sent: !free && !charge(war),
        first: free,
        left: free ? 0 : camera.position.x - width / 2,
        top: free ? 0 : -camera.position.y - height / 2,
        width,
        height,
      }
    }
    for (let left = Math.min(0.5, delta); left > 1e-4; left -= 0.1)
      syncCrowd(crowd, war, Math.min(0.1, left))
    if (sweep.current.first && !paused && !sweep.current.sent)
      sweep.current.at = now - 2 * SWEEP
    const t = reduced ? 1 : (now - sweep.current.at) / SWEEP
    if (sweep.current.scan && !sweep.current.sent) {
      const { left, top, width, height } = sweep.current
      reveal(war, left, top, left + width * Math.min(1, t), top + height)
      observe(war, 0)
      if (dawn.current < OPEN) dawn.current = t >= 1 ? OPEN : left + width * t
      field.dawn = Math.max(field.dawn, dawn.current)
      version.current++
      if (t >= 1) sweep.current.sent = true
    }
    if (fogged.current !== version.current) {
      fogged.current = version.current
      paintFog(war, light)
    }
    fog.uFogOn.value = Math.min(1, fog.uFogOn.value + delta)
    if (c.reported === 0 || (!paused && now - c.reported >= REPORT)) {
      c.reported = now
      onStatus({
        contained: war.contained.filter((v) => v >= 1).length,
        tumors: war.tumors,
        time: war.time,
        won: war.won,
        corrupted: war.corrupted * ((CELL * meta.mpp) / 1000) ** 2,
        warriors: warriors(war),
        crowd: headcount(crowd),
        fallen: war.fallen,
        shownFallen: crowd.fallen,
        shownEaten: crowd.eaten,
        villagers: war.folkTotal,
        lost: war.folkLost,
        fat: war.fat,
        income: war.income,
        mines: war.mines.length,
        lighthouses: war.squads.length,
      })
    }
  })

  const post = war.mines.length > 0
  const site = post ? firstLight : well
  const price = post ? POST : MINE
  const lead =
    scan > 0 && !paused && !ask && war.fat >= price && war.won == null
  return (
    <group ref={root} visible={!!scan}>
      <Villagers
        visible={showFolk}
        meta={meta}
        war={war}
        texture={texture}
        dawn={dawn}
        reduced={reduced}
      />
      <group visible={!visiting}>
        <Tumors meta={meta} sweep={sweep} reduced={reduced} />
        <Corruption
          war={war}
          texture={texture}
          version={version}
          dawn={dawn}
          reduced={reduced}
        />
        <Network war={war} mpp={meta.mpp} dawn={dawn} reduced={reduced} />
        <Deposits war={war} dawn={dawn} reduced={reduced} />
        <Buildings war={war} dawn={dawn} ghosts={ghosts} reduced={reduced} />
        {lead &&
          post &&
          war.squads.length === 1 &&
          war.squads[0].x === firstLight.x &&
          war.squads[0].y === firstLight.y && (
            <NextLight
              {...secondLight}
              cost={POST}
              onBuild={() => {
                if (war.squads.length === 1)
                  onTap(secondLight.x, secondLight.y, camera.zoom)
              }}
            />
          )}
        {lead && !war.squads.length && (
          <FirstBuild
            x={site.x}
            y={site.y}
            post={post}
            cost={price}
            onBuild={() => {
              if (!war.squads.length && war.mines.length > 0 === post)
                onTap(site.x, site.y, camera.zoom)
            }}
          />
        )}
        {ask && !visiting && <Question key={ask.at} ask={ask} />}
        <Warriors crowd={crowd} mpp={meta.mpp} dawn={dawn} />
        <Base war={war} dawn={dawn} reduced={reduced} />
        <Comets war={war} />
        <Fireworks war={war} reduced={reduced} />
      </group>
    </group>
  )
}
