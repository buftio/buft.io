import { memo, useMemo } from 'react'
import { Clay, Instanced, type Item } from '../../three/clay/primitives'
import { Vector2 } from 'three'
import { Beads } from './figures'
import { at } from './stage'
import { CUP, jump, rail, LIP, RING_TIME } from './course'
import type { Point, SceneState } from './types'

const pine = '#174953',
  ember = '#ca4d2f',
  trim = '#f3ac40',
  paper = '#fff2cf',
  wood = '#7c4236',
  indigo = '#33293c'
const oak = '#ae6040'
const p = (x: number, y: number) => ({ x, y })
const plank = (
  a: Point,
  b: Point,
  color: string,
  width: number,
  z: number,
  depth = width,
): Item => ({
  position: at(p((a.x + b.x) / 2, (a.y + b.y) / 2), z),
  rotation: [0, 0, Math.atan2(a.y - b.y, b.x - a.x)],
  scale: [Math.hypot(a.x - b.x, a.y - b.y) + 0.025, width, depth],
  color,
})
const piece = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
): Item => ({ position: at(p(x, y), z), scale: [w, h, d], color })

const joinery: Item[] = []
const studs: Item[] = []
const light: Item[] = []
function tower(x: number, top: number, w: number, h: number) {
  const l = x - w / 2,
    r = x + w / 2
  const n = Math.ceil((h - top) / 6.6)
  for (let i = 0; i < n; i++) {
    const y = top + ((h - top) * i) / n
    const next = top + ((h - top) * (i + 1)) / n
    joinery.push(
      plank(p(l, y), p(r, next), oak, 0.67, -1.3),
      plank(p(r, y), p(l, next), wood, 0.62, -1.8),
      piece(x, y, -0.8, w + 0.94, 0.58, 2, trim),
    )
    for (const side of [l, r])
      studs.push({ position: at(p(side, y), 0.35), scale: 0.59, color: paper })
  }
  for (const side of [l, r])
    joinery.push(
      piece(side, (top + h) / 2, -0.53, 0.87, h - top, 1.5, pine),
      piece(side, h - 0.7, -0.5, 1.9, 1.4, 2.7, indigo),
    )
}
tower(8, 32.5, 7, 60.8)
tower(19, 46, 5.2, 60.8)
tower(29, 54.75, 6, 60.8)
tower(CUP.x, 52, 11.4, 60.8)
for (let i = 0; i < 5; i++) {
  joinery.push(piece(8, 31.8 + i * 0.55, -2, 9, 0.52, 2, i % 2 ? trim : wood))
}
for (const sign of [-1, 1]) {
  const x = CUP.x + sign * 7.5
  studs.push({ position: at(p(x, 36.28), -1.7), scale: 1.02, color: trim })
  joinery.push(
    piece(x, 43.4, -2, 0.65, 14, 1, pine),
    plank(p(x, 48), p(85 + sign * 2.95, 55.5), ember, 1.56, 0.1, 3.1),
    plank(
      p(85 + sign * 2.95, 55.5),
      p(85 + sign * 2.67, 61),
      pine,
      1.22,
      0.05,
      2.7,
    ),
  )
  for (let k = 0; k < 3; k++)
    light.push({
      position: at(p(85 + sign * (7.6 - k * 1.6), 48.1 + k * 2.62), 1.85),
      scale: 1,
      color: paper,
    })
}
joinery.push(
  piece(CUP.x, 45, -4, 15, 6, 0.8, '#182746'),
  piece(CUP.x, 50, -4, 11, 4, 0.8, '#182746'),
  piece(CUP.x, 36.8, -2, 0.68, 3.8, 0.6, wood),
  piece(CUP.x, 38.65, -1.38, 1.1, 0.62, 0.64, trim),
  piece(CUP.x, 51.8, -2, 10.8, 0.55, 1, pine),
)
for (let x = 8; x < 75; x += 3.7) {
  joinery.push(piece(x, 66, -1, 2.9, 0.56, 0.83, wood))
  studs.push({ position: at(p(x, 65.5), -0.65), scale: 0.51, color: trim })
}
joinery.push(piece(41.3, 66.4, -1, 68, 0.54, 1, indigo))
for (const x of [6.1, 9.9])
  joinery.push(piece(x, 48, -2.8, 0.5, 34, 0.64, wood))
for (let i = 0; i < 6; i++) {
  const x = 12 + i * 4
  const y = rail(x, 0).y + 3
  joinery.push(plank(p(x, 61), p(x, y), wood, 0.52, -1, 1.1))
}

function deck(lift: number) {
  const rails: Item[] = []
  const rivets: Item[] = []
  let last: Point | undefined
  let lastRim: Point | undefined
  for (let i = 0; i <= 35; i++) {
    const x = 8 + 1.2 * i
    const q = rail(x, lift)
    const slope = (rail(x + 0.001, lift).y - rail(x - 0.001, lift).y) / 0.002
    const len = Math.hypot(1, slope)
    const rim = p(q.x - (1.64 * slope) / len, q.y + 1.64 / len)
    const foot = p(q.x - (2.64 * slope) / len, q.y + 2.64 / len)
    if (last && lastRim) {
      rails.push(
        plank(last, foot, i % 4 === 0 ? oak : pine, 1.95, 0.09, 2.5),
        plank(lastRim, rim, trim, 0.65, 0.9, 1.83),
      )
    }
    if (i % 3 === 0)
      rivets.push({ position: at(foot, 1.45), scale: 0.42, color: paper })
    last = foot
    lastRim = rim
  }
  const handle = rail(LIP, lift)
  rails.push(
    plank(p(46, 60.5), p(handle.x, handle.y + 2), indigo, 1, -1.6, 2),
    plank(p(40, 60.5), p(46, rail(46, lift).y + 2.25), ember, 1.32, -1, 1.5),
  )
  return { rails, rivets }
}

const Trestle = memo(function Trestle() {
  return (
    <>
      <Instanced items={joinery} shape="slab" />
      <Beads items={studs} />
      <Beads lit items={light} />
      <Clay
        shape="cylinder"
        size={[6, 2.1, 6]}
        color={indigo}
        rotation={[Math.PI / 2, 0, 0]}
        position={at(p(8, 37), 1.6)}
      />
      <Clay
        shape="torus"
        size={4.4}
        color={trim}
        position={at(p(8, 37), 2.9)}
      />
      <Clay shape="bead" size={2} color={paper} position={at(p(8, 37), 3.24)} />
    </>
  )
})
const profile = [
  [0, -0.45],
  [4.9, -0.45],
  [5.24, -0.35],
  [5.4, -0.09],
  [5.37, 0.23],
  [5.1, 0.45],
  [4.56, 0.55],
  [4.49, 0.77],
  [4.79, 0.92],
  [4.75, 1.15],
  [4.22, 1.5],
  [3.69, 2.34],
  [3.35, 3.55],
  [3.2, 5.12],
  [2.97, 5.99],
  [2.49, 6.73],
  [1.76, 7.27],
  [0.95, 7.55],
  [0, 7.67],
].map(([radius, height]) => new Vector2(radius, height))

function pennants(wave: number) {
  const flags: Item[] = []
  for (const side of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const x = CUP.x + side * (8.11 + k * 0.84)
      const y = 38 + k * (0.17 + wave * 0.34)
      flags.push(
        piece(
          x,
          y,
          -1.9,
          0.91,
          2.8 - k * 0.475,
          0.42,
          k === 1 ? paper : side < 0 ? ember : pine,
        ),
      )
    }
  }
  return flags
}

const Bell = memo(function Bell({ t }: { t: number }) {
  const age = RING_TIME - t
  const decay = (t / RING_TIME) ** 2
  const clapper = Math.sin(age * 25) * 0.95 * decay
  const swing = Math.sin(Math.max(0, age - 0.06) * 18) * 0.29 * decay
  const wave = Math.sin(Math.max(0, age - 0.14) * 34) * 1.7 * decay
  return (
    <>
      <Instanced items={pennants(wave)} shape="slab" />
      <Clay
        shape="cylinder"
        size={[15, 0.8, 15]}
        color="#182746"
        position={at(p(CUP.x, 42), -4.1)}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <mesh position={at(p(CUP.x, 42), -2.7)}>
        <torusGeometry args={[7.5, 0.43, 6, 24, Math.PI]} />
        <meshStandardMaterial color={pine} />
      </mesh>
      <group position={at(CUP, -1.8)}>
        <Clay shape="torus" size={2.6} color={trim} position={[0, 8.55, 0]} />
        <group position={[0, 8.55, 0]} rotation={[0, 0, swing]}>
          <group position={[0, -5.6, 0]} rotation={[0, 0, clapper]}>
            <Clay
              shape="cylinder"
              size={[0.58, 4.5, 0.58]}
              color="#b76628"
              position={[0, -2.25, 0]}
            />
            <Clay
              shape="sphere"
              size={2.4}
              color="#ffb733"
              position={[0, -4.5, 0]}
            />
          </group>
          <mesh castShadow position={[0, -8.55, 0]} scale={[1, 1, 0.36]}>
            <latheGeometry args={[profile, 32]} />
            <meshStandardMaterial
              color="#ffb735"
              metalness={0.34}
              roughness={0.27}
              emissive="#e47710"
              emissiveIntensity={0.22}
            />
          </mesh>
        </group>
      </group>
    </>
  )
})
const ReturnNet = memo(function ReturnNet({ impact }: { impact: number }) {
  const threads: Item[] = []
  for (let i = 0; i < 12; i++) {
    const y = (k: number) =>
      56.8 + Math.sin((Math.PI * k) / 12) * (2.7 + impact * 2.2)
    const x = (k: number) => 53 + 2 * k
    threads.push(
      plank(
        p(x(i), y(i)),
        p(x(i + 1), y(i + 1)),
        i % 2 ? paper : ember,
        0.44,
        1,
      ),
      plank(p(x(i), y(i)), p(x(i) + 1, y(i) + 2), oak, 0.28, 0),
      plank(p(x(i), y(i)), p(x(i) - 1, y(i) + 2), oak, 0.28, 0),
    )
  }
  return <Instanced items={threads} shape="slab" castShadow={false} />
})
const Lip = memo(function Lip({ lift, show }: { lift: number; show: boolean }) {
  const { rails, rivets } = useMemo(() => deck(lift), [lift])
  const { flight, impact, goal } = jump(lift)
  const guide = Array.from({ length: goal ? 10 : 9 }, (_, i) => ({
    position: at(flight((impact * (i + 1)) / 10), 4),
    scale: i === 9 ? 1.4 : 0.98 - i * 0.035,
    color: paper,
  }))
  const shadow = guide.map<Item>(({ position: [x, y], scale }) => ({
    position: [x, y, 3],
    scale: scale + 0.55,
    color: indigo,
  }))
  return (
    <>
      <Instanced items={rails} shape="slab" />
      <Beads items={rivets} />
      {show && (
        <>
          <Instanced shape="bead" items={shadow} castShadow={false} />
          <Beads lit items={guide} />
        </>
      )}
    </>
  )
})
export function SkiJump({ state }: { state: SceneState }) {
  return (
    <>
      <Trestle />
      <Lip lift={state.lift} show={state.jump === 'adjusting'} />
      <Bell t={state.reduced ? 0 : state.bell} />
      <ReturnNet impact={state.impact} />
    </>
  )
}
