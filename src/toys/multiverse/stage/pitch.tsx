import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as T from 'three'
import { kid, shoe } from '@/cameos/kickabout/kickabout'
import { stitchedBall } from '@/cameos/kickabout/ball'
import { ball } from '@/travel/river/cargo'
import {
  gold,
  ink,
  ivory,
  mint,
  random,
  red,
  type Model,
} from '@/three/clay/shaded/model'
import { has, number, owns } from '../story/types'
import { trajectory } from '../story/pitch'
import {
  Dust,
  ease,
  Figurine,
  Halo,
  SetPiece,
  Shade,
  up,
  type StageProps,
} from './craft'
import { cable, Floor, Gate, Horizon } from './ground'

const kitA = '#2287b1',
  kitB = '#bd3747'
export function grandstand(m: Model, full = true, festive = true) {
  const rnd = random(94)
  for (let row = 0; row < 6; row++) {
    const z = -10 - row * 1.12,
      y = 0.28 + row * 0.83
    m.box('#433553', [0, y, z], [28, 0.99, 1.28])
    m.box(row % 2 ? kitA : kitB, [0, y + 0.44, z + 0.15], [27.9, 0.16, 1])
    for (let j = -13; j <= 13; j++) {
      if (Math.abs(j) % 6 === 0) continue
      const x = j * 1.01,
        shirt = j < 0 ? kitA : kitB
      m.box(shirt, [x, y + 0.88, z - 0.15], [0.8, 0.84, 0.29])
      m.box(shirt, [x, y + 0.55, z + 0.16], [0.8, 0.23, 0.78])
      if (!full || rnd() < 0.26) continue
      const skin = ['#c38260', '#925037', '#ffc892', '#f9a462'][
        Math.floor(rnd() * 4)
      ]
      const top = rnd() < 0.25 ? gold : rnd() < 0.31 ? ivory : shirt
      const a = y + 0.93 + 0.12 * rnd()
      m.oval(top, [x, a, z + 0.25], [0.29, 0.4, 0.21])
      m.oval(skin, [x, a + 0.47, z + 0.32], [0.254, 0.26, 0.226])
      m.oval(ink, [x, a + 0.605, z + 0.28], [0.269, 0.155, 0.238])
      m.box(top, [x, a + 0.68, z + 0.32], [0.56, 0.16, 0.43])
      for (const d of [-1, 1])
        m.oval(ink, [x + d * 0.082, a + 0.45, z + 0.529], [0.032, 0.04, 0.023])
    }
  }
  for (const x of [-13, -7, 0, 7, 13]) {
    m.rod(ink, [x, 0, -16], [x, 8, -16], 0.093)
    m.rod(ink, [x, 4.2, -16], [x, 7, -12], 0.085)
    m.box(x < 0 ? kitA : kitB, [x + 0.77, 7.35, -16], [1.53, 0.94, 0.068])
    m.box(ivory, [x + 0.77, 7.35, -15.96], [1.53, 0.12, 0.02])
  }
  if (!festive) return
  cable(m, [-13, 7, -12], [0, 7, -12], 15, 1.2)
  cable(m, [0, 7, -12], [13, 7, -12], 15, 1.2)
}
export function ground(m: Model, netDepth = 0) {
  for (const d of [-1, 1]) {
    m.box(ivory, [d * 8, 0.012, 0], [0.066, 0.028, 16])
    m.box(ivory, [0, 0.012, d * 8], [16, 0.028, 0.066])
    m.box(ivory, [0, 0.012, 4.13 * d], [7.91, 0.028, 0.059])
    for (const e of [-1, 1])
      m.box(ivory, [3.94 * e, 0.012, 6.1 * d], [0.064, 0.028, 3.82])
    for (let i = 0; i < 5; i++) {
      const x = d * (11.42 + i * 1.07)
      m.box('#45384e', [x, i * 0.59, 0], [1.14, 0.92, 21])
      m.box(d < 0 ? kitA : kitB, [x, i * 0.59 + 0.34, 0], [1.1, 0.37, 21])
      for (let j = -10; j <= 10; j++)
        m.box(
          d < 0 ? '#23648c' : '#ac394d',
          [x, i * 0.59 + 0.82, j],
          [0.4, 0.8, 0.83],
        )
    }
    m.box(ink, [d * 1.86, 1.96, -6.39], [0.19, 4, 0.2])
  }
  for (const z of [-6, -5, -4]) {
    m.box(
      kitB,
      [6.68, 0.78 + (-z - 4) * 0.62, z],
      [3.7, 1.58 + (-z - 4) * 1.24, 1.05],
    )
    const y = 1.58 + (-z - 4) * 1.24
    m.box('#ad8558', [6.68, y, z], [3.71, 0.085, 1.08])
    m.box('#712039', [6.68, y - 0.26, z + 0.526], [3.55, 0.34, 0.042])
    for (const offset of [-1.36, -0.534, 0.534, 1.36]) {
      const x = 6.68 + offset
      m.box('#b52f46', [x, y + 0.12, z], [0.71, 0.166, 0.72])
      m.box(
        '#8e2339',
        [x, y + 0.461, z - 0.315],
        [0.71, 0.78, 0.154],
        [-0.091, 0, 0],
      )
      m.box('#f9c67d', [x, y + 0.64, z - 0.215], [0.19, 0.083, 0.036])
      m.box('#ee9a75', [x, y - 0.236, z + 0.562], [0.22, 0.066, 0.039])
    }
  }
  for (let j = -4; j <= 4; j++)
    m.rod(
      '#ccd5bb',
      [j * 0.432, 0, -7.5 - netDepth],
      [j * 0.432, 3.87, -6.4 - netDepth],
      0.021,
    )
  if (netDepth)
    for (const d of [-1, 1])
      m.rod(
        ink,
        [d * 1.86, 3.87, -6.4],
        [d * 1.86, 3.87, -6.4 - netDepth],
        0.058,
      )
  for (let j = 0; j < 9; j++)
    m.rod(
      ivory,
      [-1.88, j * 0.43, -7.5 + j * 0.123 - netDepth],
      [1.88, j * 0.43, -7.5 + j * 0.123 - netDepth],
      0.016,
    )
  if (!netDepth) m.box(ivory, [0, 3.93, -6.36], [4.22, 0.22, 0.27])
  m.box(ivory, [0, 0.012, 0], [15.96, 0.028, 0.066])
  m.drum(ivory, [0, 0.025, 5.5], 0.231, 0.045)
  m.put(
    new T.TorusGeometry(2.6, 0.041, 6, 84),
    ivory,
    [0, 0.016, 0],
    undefined,
    up,
  )
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.99
    m.box('#612536', [x, 1.55, 0], [0.97, 3.1, 0.34])
    m.box(kitB, [x, 1.62, 0.17], [0.91, 2.88, 0.18])
    m.box('#eee0bb', [x, 2.41, 0.27], [0.96, 0.199, 0.07])
    m.ring('#f2ab4a', [x, 1.3, 0.292], 0.26)
    m.box('#dca249', [x, 0.22, 0.21], [0.97, 0.14, 0.22])
  }
  for (const x of [-7, 6.6]) {
    const z = x < 0 ? -1 : -2
    m.drum(ink, [x, 2.6, z], 0.106, 5.2)
    m.drum(kitA, [x, 0.4, z], 0.28, 0.8)
    for (const d of [-1, 1])
      m.rod(ink, [x, 3.5, z], [x + 1.42 * d, 4.9, z], 0.078)
    m.box('#2a2239', [x, 5.62, z], [3.5, 1.77, 0.33])
    for (let j = 0; j < 9; j++)
      m.box('#a19484', [x, 1.21 + j * 0.374, z + 0.17], [0.46, 0.047, 0.12])
    for (let i = -2; i <= 2; i++)
      for (const d of [-1, 1]) {
        m.drum(
          '#cf9d61',
          [x + i * 0.64, 5.62 + d * 0.421, z + 0.18],
          0.296,
          0.24,
          up,
        )
        m.drum(
          '#49445e',
          [x + i * 0.64, 5.62 + d * 0.421, z + 0.33],
          0.239,
          0.12,
          up,
        )
      }
  }
  m.box(ink, [-4.78, 0.6, -2], [1.68, 1.22, 0.82])
  m.box('#975439', [-4.78, 1.19, -2], [1.8, 0.21, 0.98])
  m.box(mint, [-4.78, 1.33, -2.07], [1.3, 0.14, 0.68])
  for (let i = 0; i < 6; i++)
    m.box(
      i % 2 ? ivory : gold,
      [-5.43 + 0.23 * i, 1.44, -1.8],
      [0.08, 0.18, 0.084],
    )
  for (const x of [-5.16, -4.46]) {
    m.rod(ink, [x, 1.41, -2], [x, 1.84, -2.24], 0.042)
    m.oval(red, [x, 1.84, -2.24], [0.096, 0.096, 0.096])
  }
  m.bulb([-4.8, 1.64, -2], 0.052, 0.76, '#54dee7')
  m.box('#aa2039', [-6.8, 0.36, 2], [1.36, 0.7, 0.7], undefined, 0, 2)
  m.ring(ink, [-6.8, 0.675, 2], 0.336)
  m.box(ivory, [-6.8, 0.36, 2.346], [0.85, 0.19, 0.053])
  m.box('#b87252', [7.3, 0.65, 2.85], [1.16, 0.19, 2.96])
  for (const z of [1.7, 4]) m.box('#413341', [7.3, 0.3, z], [0.89, 0.6, 0.24])
  for (let j = 0; j < 3; j++)
    m.oval(
      '#e88632',
      [-6.01 + j * 0.2, 0.14, 2.5 + j * 0.2],
      [0.156, 0.145, 0.151],
    )
}
function bell(m: Model) {
  m.drum(gold, [0, -1.09, 0], 0.67, 1, undefined, 0.45, 0.386)
  m.oval(gold, [0, -0.64, 0], [0.41, 0.372, 0.41])
  m.ring('#e98b22', [0, -1.58, 0], 0.69, up)
  m.ring(ink, [0, -1.38, 0], 0.606, up)
  m.oval(ink, [0, -1.76, 0], [0.27, 0.251, 0.24])
  m.rod(ink, [0, -0.62, 0], [0, 0, 0], 0.065)
}
export function flares(m: Model) {
  for (const x of [-7, 6.6]) {
    const z = x < 0 ? -1 : -2
    for (let i = -2; i <= 2; i++)
      for (const d of [-1, 1])
        m.bulb(
          [x + i * 0.64, 5.62 + d * 0.421, z + 0.422],
          0.21,
          1.88,
          '#fff6db',
        )
  }
}
export function matchBall() {
  return stitchedBall(0.24)
}
function redKid() {
  return kid(-1, true)
}
function blueKid() {
  return kid(1, false)
}
function spare(m: Model) {
  ball(m, [6.68, 3.128, -4.75], 0.25)
}
function Shot({ run }: StageProps) {
  const s = run.view.save
  const a = number(s, 'tilt', 50),
    v = number(s, 'power', 12)
  const kick = useMemo(() => trajectory(a, v, 1), [a, v])
  const ball = useRef<T.Group>(null),
    post = useRef<T.Group>(null),
    lights = useRef<T.Group>(null)
  useFrame(() => {
    if (!ball.current || !post.current || !lights.current) return
    const t = run.view.beat === 'kick' ? run.beatTime : 7
    const x = 11.5 * T.MathUtils.clamp((t - 0.38) / 2.22, 0, 1),
      r = Math.max(0, t - 2.6)
    ball.current.position.set(
      0,
      r ? Math.max(0.23, kick.y(x) - 3.43 * r * r) : kick.y(x),
      5.5 - x + 0.83 * r,
    )
    ball.current.rotation.x = -x * 3.5
    ball.current.visible = has(s, 'editor') && !run.view.settings.reduced
    post.current.rotation.x = run.view.settings.reduced
      ? 0
      : Math.sin(8 * r) * 0.8 * Math.exp(-1.53 * r)
    lights.current.visible = has(s, 'bell') && r > 0
    if (lights.current.visible)
      lights.current.scale.y = 0.994 + 0.006 * ease(r, 0, 0.12)
  })
  return (
    <>
      <group ref={ball}>
        <Figurine build={matchBall} />
      </group>
      <group ref={post} position={[0, 3.91, -6]}>
        <SetPiece build={bell} />
      </group>
      <group ref={lights}>
        <SetPiece build={flares} />
        <pointLight
          position={[-5, 5.2, 0]}
          color="#ffe9b7"
          distance={17}
          intensity={104}
        />
        <pointLight
          position={[4.62, 5.2, -2]}
          color="#c2f4ff"
          distance={16}
          intensity={115}
        />
        <Halo at={[0, 2.51, -6]} size={4} strength={1} />
      </group>
    </>
  )
}
export function Pitch({ run }: StageProps) {
  const s = run.view.save
  return (
    <>
      <Horizon air="#3a5f87" top="#101539" sun="#ffc889" />
      <Floor type="moss" color="#2d7c5c" />
      <SetPiece build={ground} />
      <SetPiece build={grandstand} />
      <Shot run={run} />
      <Gate at={[-7.75, 0, -6.3]} open={has(s, 'bell')} />
      <Figurine build={shoe} position={[-6.26, 0.78, 2]} scale={1.8} />
      <Figurine
        build={redKid}
        position={[7.28, 0.74, 2.8]}
        rotation-y={-1.07}
        scale={1.28}
      />
      {s.doors[0] && (
        <Figurine
          build={blueKid}
          position={[7.28, 0.74, 3.62]}
          rotation-y={-1.34}
          scale={1.11}
        />
      )}
      {!owns(s, 'Match ball') && !has(s, 'bell') && <SetPiece build={spare} />}
      <Shade x={-6.8} z={2} r={1.18} />
      <Shade x={-4.8} z={-2} r={1.64} />
      <Shade r={2.1} d={0.61} />
      <Dust run={run} color="#74c8f9" count={268} />
    </>
  )
}
