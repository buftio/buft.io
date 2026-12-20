import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { useMemo, useRef } from 'react'
import { type Model, random, ivory, ink } from '@/three/clay/shaded/model'
import { SetPiece, tau, up } from '../stage/craft'
import { Motes } from './effects'
import { ease, type Cue } from './take'

const brass = '#ffc776'
const scarlet = '#bd2442'
const navy = '#132950'
function patch(m: Model, x: number, y: number, z: number, r: number) {
  m.drum(navy, [x, y, z], r, 0.062, up, 0.38, r, 36)
  m.ring(brass, [x, y, z - 0.031], r)
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5
    const point = (a: number, k: number): [number, number, number] => [
      x + Math.sin(a) * r * k,
      y + Math.cos(a) * r * k,
      z - 0.053,
    ]
    m.rod(brass, point(a, 0.79), point(a + tau * 0.1, 0.354), 0.059 * r)
    m.rod(brass, point(a, 0.79), point(a - tau * 0.1, 0.354), 0.059 * r)
  }
}
function padding(m: Model) {
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.99
    m.box(scarlet, [x, 1.53, -0.193], [0.86, 2.917, 0.137])
    for (const y of [0.39, 2.346, 2.55])
      m.box(ivory, [x, y, -0.267], [0.873, 0.085, 0.028])
    patch(m, x, 1.45, -0.291, 0.302)
    for (const d of [-1, 1])
      m.rod(
        brass,
        [x + d * 0.413, 0.1, -0.262],
        [x + d * 0.413, 3.012, -0.262],
        0.016,
      )
  }
  for (const d of [-1, 1]) {
    const x = 6.68 + d * 1.75
    m.rod(navy, [x, 0, -6.52], [x, 4.027, -6.52], 0.17)
    for (const y of [0.443, 3.44, 3.809])
      m.ring(brass, [x, y, -6.52], 0.179, up)
    for (let z = -4; z >= -6; z--) {
      const ceiling = 1.58 + (-z - 4) * 1.24
      m.box(
        '#51283f',
        [x + 0.119 * d, ceiling * 0.5, z],
        [0.081, ceiling - 0.183, 0.813],
      )
      for (const k of [-1, 1])
        m.rod(
          '#a35d4d',
          [x + 0.165 * d, 0.16, z + 0.337 * k],
          [x + 0.165 * d, ceiling - 0.137, z - 0.337 * k],
          0.06,
        )
    }
  }
  m.box(navy, [6.68, 0.35, -6.557], [3.73, 0.665, 0.22])
  m.box(navy, [6.68, 3.76, -6.557], [3.82, 0.39, 0.22])
  for (const y of [0.596, 3.52, 3.898])
    m.box(brass, [6.68, y, -6.692], [3.8, 0.113, 0.063])
  for (let i = -5; i <= 5; i++)
    m.box(
      i % 2 ? '#7f1e38' : scarlet,
      [6.68 + i * 0.291, 2.014, -6.543],
      [0.29, 2.78, 0.128],
    )
  patch(m, 6.68, 2.067, -6.673, 1.129)
  for (let j = -4; j < 4; j++) {
    m.box(
      j % 2 ? '#298363' : '#267558',
      [0, -0.005, 1 + 2 * j],
      [15.96, 0.022, 1.992],
      undefined,
      0,
      0,
    )
  }
}
function terraces(m: Model) {
  const rnd = random(328)
  for (const d of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = (11.233 + i * 1.072) * d
      for (let j = -10; j < 11; j++) {
        if (rnd() < 0.21) continue
        const y = 0.923 + i * 0.592
        const kit = rnd() < 0.17 ? ivory : d > 0 ? scarlet : '#1385b7'
        const skin = ['#ffbc86', '#d07949', '#864433', '#ffc889'][
          Math.floor(rnd() * 4)
        ]
        m.oval(kit, [x, y, j], [0.223, 0.4, 0.27])
        m.oval(skin, [x - d * 0.14, y + 0.42, j], [0.196, 0.193, 0.218])
        m.oval(ink, [x - d * 0.112, y + 0.55, j], [0.227, 0.164, 0.232])
        if (rnd() < 0.37)
          m.bulb([x - d * 0.194, y + 0.602, j + 0.373], 0.064, 0.376)
      }
    }
  }
}
function supporters(m: Model) {
  const rnd = random(696)
  for (let k = 0; k < 5; k++)
    for (let i = -12; i <= 12; i++) {
      if (rnd() < 0.53 || !(i % 6)) continue
      const x = i * 1.01 + 0.28,
        y = 2.15 + 0.83 * k,
        z = 9.48 + 1.12 * k
      m.rod(ink, [x, y - 0.66, z], [x, y, z], 0.035)
      m.bulb(
        [x, y, z],
        0.049 + rnd() * 0.066,
        0.48,
        rnd() < 0.18 ? '#a9ddff' : ivory,
      )
    }
}
function shower(tint: string, seed: number) {
  const rnd = random(seed)
  const count = 410
  const pts = new Float32Array(count * 6)
  const geometry = new T.BufferGeometry()
  const uv = new T.BufferAttribute(pts, 3)
  geometry.setAttribute('position', uv)
  const tails = Array.from({ length: count }, (_, i) => {
    const d = i % 2 ? -1 : 1
    const x = (4.14 + 4.97 * rnd()) * d
    return {
      x,
      z: 8.06 + rnd() * 2,
      v: 2.8 + 6.77 * rnd(),
      speed: (rnd() - 0.41) * 4.15,
      start: 0.288 + rnd() * 0.48,
      side: 0.31 * rnd(),
    }
  })
  const update = (s: number) => {
    for (const [j, o] of tails.entries()) {
      const k = s - o.start
      for (let side = 0; side < 2; side++) {
        const t = k - side * 0.021
        const v = t > 0 ? t * (o.v - 5.11 * t) : -1
        uv.setXYZ(
          j * 2 + side,
          o.x + t * o.speed,
          v > 0 ? v : -1,
          o.z - t * o.side,
        )
      }
    }
    uv.needsUpdate = true
  }
  const color = new T.Color(tint).multiplyScalar(2.57)
  return { geometry, update, color }
}
export function Arena({ take: t }: Cue) {
  const crowd = useRef<T.Group>(null)
  const spray = useMemo(() => [shower('#ffa03d', 81), shower(ivory, 1)], [])
  useFrame(() => {
    const k = ease(t.s, 0.216, 0.329)
    crowd.current!.position.y = -2 * (1 - k) + 0.093 * Math.sin(t.s * 13)
    crowd.current!.visible = k > 0.278
    for (const v of spray) v.update(t.s)
  })
  return (
    <>
      <SetPiece build={padding} />
      <SetPiece build={terraces} />
      <group ref={crowd}>
        <SetPiece build={supporters} />
      </group>
      {spray.map(({ color, geometry }, i) => (
        <lineSegments key={i} geometry={geometry} frustumCulled={false}>
          <lineBasicMaterial
            color={color}
            transparent
            blending={T.AdditiveBlending}
            opacity={0.89}
            depthWrite={false}
          />
        </lineSegments>
      ))}
      {[-1, 1].map((d) => (
        <Motes
          key={d}
          take={t}
          at={[d * 6.95, 0.1, 7.79]}
          spread={[2.393, 0.111, 0.421]}
          flow={[d * 0.487, 6.1, -0.3]}
          density={605}
          power={4.51}
          speed={3.69}
          start={d < 0 ? 0.44 : 0.693}
          gravity={8.1}
          size={0.053}
          tint={d < 0 ? '#ffd467' : '#ffc05c'}
          span={1.65}
        />
      ))}
    </>
  )
}
