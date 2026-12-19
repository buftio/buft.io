'use client'

import { useFrame, useThree } from '@react-three/fiber'
import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react'
import type { Group, PlaneGeometry, CanvasTexture } from 'three'
import { StillLife } from '../../three/clay/sculpture'
import { colorsFor, initialDesign } from '../../components/marketdata/design'
import { Instanced, type Item } from '../../three/clay/primitives'
import { useRugTexture } from '../../components/marketdata/rug'
import { football, kid, shoe } from '../../components/paths/kickabout'
import { teamAtMatch, useMemory } from '../../components/paths/memory'
import { swatch } from '../../components/paths/weave'
import { Grass } from './floodlights'
import { FruitStall } from './fruit-stall'
import { at, rand } from './stage'
import type { SceneState } from './types'

const apron = { x: 54, y: 264.6 }
const fringe: Item[] = []
const frost: Item[] = []
for (const side of [-1, 1]) {
  for (let i = 0; i < 67; i++) {
    const x = 20.96 + i * 0.88
    const y = 221.5 + side * (30.52 + rand(i, 2) * 0.24)
    fringe.push({
      position: at({ x, y }, -1.449),
      scale: [0.44, 0.78 + rand(i, 3) * 0.45, 0.05],
      rotation: [0, 0, (rand(i, 4) - 0.5) * 0.42],
    })
    if (i < 7 || i > 59)
      frost.push({
        position: at({ x, y: y + side * 0.32 }, -1.404),
        scale: [1.49, 0.53 + rand(i, 7) * 0.77, 0.15],
      })
  }
  for (let i = 0; i < 9; i++)
    fringe.push({
      position: at(
        {
          x: apron.x + side * (19.1 + 0.42 * rand(i, 2)),
          y: apron.y - 1.65 + i * 0.41,
        },
        -0.35,
      ),
      scale: [1.24, 0.21, 0.17],
      rotation: [0, 0, (rand(i, 5) - 0.5) * 0.32],
    })
}

const WovenPitch = memo(function WovenPitch({
  snow,
  map,
  yarn,
}: {
  snow: boolean
  map: CanvasTexture
  yarn: string
}) {
  return (
    <>
      <Grass yarn={map} />
      <Instanced shape="slab" color={yarn} items={fringe} castShadow={false} />
      {snow && (
        <Instanced
          shape="bead"
          color="#d8eeff"
          items={frost}
          castShadow={false}
        />
      )}
      <mesh position={at(apron, -0.35)} rotation-z={Math.PI / 2} receiveShadow>
        <planeGeometry args={[3.7, 37.8]} />
        <meshStandardMaterial map={map} roughness={1} />
      </mesh>
    </>
  )
})

const travel = 0.72
const r = 0.142
type Time = RefObject<number>

function pulse(t: number, duration: number) {
  const p = t / duration
  return p > 0 && p < 1 ? 4 * p * (1 - p) : 0
}

function lift(time: number, side: number) {
  return pulse(time + (side > 0 ? 0.11 : 0.29), 0.46)
}

// The children handed their ball to the team. Both pairs of hands now
// hold a strip from the same loom, with a little slack between them.
function Scarf({
  map,
  play,
  cheer,
  reduced,
}: {
  map: CanvasTexture
  play: Time
  cheer: Time
  reduced: boolean
}) {
  const cloth = useRef<PlaneGeometry>(null)
  const last = useRef({ t: -1, left: 0, right: 0 })
  useLayoutEffect(() => {
    const uv = cloth.current!.attributes.uv
    const row = uv.count / 2
    for (let i = 0; i < uv.count; i++) {
      const x = ((i % row) * 5) / (row - 1)
      uv.setXY(i, i < row ? 1 : 0, 1 - Math.abs((x % 2) - 1))
    }
    uv.needsUpdate = true
    last.current.t = -1
  }, [])
  useFrame(() => {
    const t = reduced ? 3 : Math.min(3, play.current)
    const left = reduced ? 0 : lift(cheer.current, 1)
    const right = reduced ? 0 : lift(cheer.current, -1)
    const prior = last.current
    if (t === prior.t && left === prior.left && right === prior.right) return
    prior.t = t
    prior.left = left
    prior.right = right
    const vertices = cloth.current!.attributes.position
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i)
      const center = Math.max(0, 1 - (x / 0.86) ** 2)
      const end = Math.max(0, (Math.abs(x) - 1.29) / 0.22)
      const grip = Math.max(0, Math.min(1, 0.5 + x / 1.72))
      const wave = Math.sin(x * 6.4 - t * 8) * pulse(t, 3)
      const rise = 0.203 * (left * (1 - grip) + right * grip)
      const hem = (i >= vertices.count / 2 ? -1 : 1) * 0.187
      vertices.setY(
        i,
        0.305 + rise + hem + center * (0.05 * wave - 0.085) - 0.12 * end * end,
      )
      vertices.setZ(
        i,
        0.21 + center * (0.095 + 0.07 * wave) + 0.018 * Math.cos(x * 12),
      )
    }
    vertices.needsUpdate = true
  })
  return (
    <mesh name="supporters-scarf">
      <planeGeometry ref={cloth} args={[3.02, 0.374, 30, 1]} />
      <meshBasicMaterial map={map} />
    </mesh>
  )
}

function Child({
  side,
  joined,
  play,
  cheer,
  reduced,
}: {
  side: number
  joined: boolean
  play: Time
  cheer: Time
  reduced: boolean
}) {
  const scored = useMemory('goal')
  const build = useMemo(
    () => () => kid(side, scored, joined),
    [side, scored, joined],
  )
  const body = useRef<Group>(null)
  const leg = useRef<Group>(null)
  useFrame(() => {
    const t = play.current - (side > 0 ? 0 : 1.43)
    const draw = joined ? 0 : pulse(t - 0.05, 0.43)
    const kick = joined ? 0 : pulse(t - 0.37, 0.41)
    const jump = reduced ? 0 : lift(cheer.current, side)
    body.current!.position.y = 0.203 * jump - 0.031 * draw
    body.current!.rotation.z = side * (0.11 * kick - 0.09 * draw + 0.087 * jump)
    leg.current!.rotation.x = 0.61 * draw - 0.94 * kick - 0.48 * jump
  })
  return (
    <group
      position={[-side * 1.068, 0, 0]}
      rotation-y={joined ? 0 : side * 0.7}
    >
      <mesh position={[0, 0, -0.18]} scale={[0.24, 0.032, 0.13]}>
        <sphereGeometry args={[1, 10, 5]} />
        <meshBasicMaterial
          color="#35263a"
          transparent
          opacity={0.53}
          depthWrite={false}
        />
      </mesh>
      <group ref={body} scale-x={-1}>
        <StillLife build={build} />
        <group ref={leg} position={[-side * 0.139, 0.288, 0.041]}>
          <StillLife build={shoe} />
        </group>
      </group>
    </group>
  )
}

function ReturnPass({ play }: { play: Time }) {
  const ball = useRef<Group>(null)
  const shadow = useRef<Group>(null)
  useFrame(() => {
    const t = play.current
    const direction = t < 1.43 ? 1 : -1
    const u = Math.max(
      0,
      Math.min(1, (t - (direction === 1 ? 0.49 : 1.92)) / 0.89),
    )
    const h = 0.37 * pulse(u, 0.68) + 0.077 * pulse(u - 0.68, 0.32)
    const x = direction * travel * (2 * u * (1.21 - 0.21 * u) - 1)
    ball.current!.position.set(x, r + h, 0.18)
    ball.current!.rotation.z = -x / r
    shadow.current!.position.x = x
    shadow.current!.scale.setScalar(1 - h * 0.59)
  })
  return (
    <>
      <group ref={shadow} position={[0, 0.016, 0.14]}>
        <mesh scale={[0.171, 0.036, 0.04]}>
          <sphereGeometry args={[1, 12, 6]} />
          <meshBasicMaterial
            color="#32233c"
            transparent
            opacity={0.76}
            depthWrite={false}
          />
        </mesh>
      </group>
      <group ref={ball} rotation={[0.35, 0.52, 0]} scale={r}>
        <StillLife build={football} />
      </group>
    </>
  )
}

type Props = Pick<SceneState, 'snow' | 'reduced' | 'reaction'> & {
  live: boolean
  pokes: number[]
}
export const Concourse = memo(function Concourse({
  snow,
  reduced,
  reaction,
  live,
  pokes,
}: Props) {
  const [joined] = useState(teamAtMatch)
  const design = useMemo(() => swatch() ?? initialDesign, [])
  const map = useRugTexture(design)
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const play = useRef(3)
  const cheer = useRef(1)
  const lastPokes = useRef(pokes)

  useEffect(() => {
    if (reduced) return
    const stall = canvas
      .closest('.spera-world')
      ?.querySelector('.spera-fruit-stall')
    if (!stall) return
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.55) return
        play.current = 0
        cheer.current = -2.06
        invalidate()
        watch.disconnect()
      },
      { threshold: 0.55 },
    )
    watch.observe(stall)
    return () => watch.disconnect()
  }, [canvas, invalidate, reduced])

  useLayoutEffect(() => {
    if (reduced) {
      play.current = 0.76
      cheer.current = 1
    } else if (reaction === 'cheer') cheer.current = -0.46
    else if (lastPokes.current !== pokes) cheer.current = -2.28
    lastPokes.current = pokes
    invalidate()
  }, [pokes, reaction, reduced, invalidate])

  useFrame((_, delta) => {
    if (!live || reduced || (play.current >= 3 && cheer.current >= 1)) return
    const dt = Math.min(delta, 0.05)
    play.current += dt
    cheer.current += dt
    invalidate()
  }, -1)

  return (
    <>
      <WovenPitch map={map} snow={snow} yarn={colorsFor(design)[3]} />
      <group name="kickabout" position={at(apron, 3.4)} scale={10.5}>
        <Child
          joined={joined}
          side={1}
          play={play}
          cheer={cheer}
          reduced={reduced}
        />
        <Child
          joined={joined}
          side={-1}
          play={play}
          cheer={cheer}
          reduced={reduced}
        />
        {joined ? (
          <Scarf play={play} cheer={cheer} map={map} reduced={reduced} />
        ) : (
          <ReturnPass play={play} />
        )}
      </group>
      <FruitStall time={cheer} reduced={reduced} />
    </>
  )
})
