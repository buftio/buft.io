import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { itemGeometry } from '@/cameos/market/goods'
import { banner, gable, lantern } from '@/travel/river/buildings'
import {
  type Model,
  gold,
  ink,
  ivory,
  red,
  pine,
  wood,
  half,
  random,
} from '@/three/clay/shaded/model'
import { has, number, owns } from '../story/types'
import {
  Dust,
  Figurine,
  Halo,
  SetPiece,
  Shade,
  up,
  type StageProps,
} from './craft'
import { cable, Floor, Gate, Horizon, rubble } from './ground'
import { skyTown, crate, grocer, registry, local } from './shops'

import { StrayBall } from './visits'
function booths(m: Model) {
  const rnd = random(705)
  rubble(m, 175, 25, 19, ['#ad7d68', '#643f41', '#ddab7e'])
  for (const x of [-4.1, -0.7])
    for (const z of [2.39, 4.21]) {
      m.rod(wood, [x, 0, z], [x, 0.97, z], 0.081)
      m.oval(gold, [x, 0.93, z], [0.102, 0.089, 0.1])
      m.rod(ivory, [x, 0.69, z], [x === -4.1 ? -0.7 : -4.1, 0.69, z], 0.019)
      m.rod(ivory, [x, 0.71, z], [x, 0.71, z === 2.39 ? 4.21 : 2.39], 0.022)
    }
  m.box('#50353a', [-2.4, 0.1, 3.3], [0.86, 0.181, 0.64])
  m.put(itemGeometry('paper'), ivory, [-2.4, 0.22, 3.3], [1.36, 1.15, 1.15])
  m.box(wood, [-8.46, 0.76, 4.65], [0.92, 1.5, 0.86])
  m.box(gold, [-8.46, 1.51, 4.65], [1.11, 0.22, 1.02])
  m.box(ink, [-8.46, 1.627, 4.65], [0.5, 0.023, 0.14])
  m.ring(gold, [-8.46, 0.93, 5.1], 0.264)
  m.drum(ink, [-8.46, 0.93, 5.1], 0.226, 0.083, up)
  for (let i = 0; i < 20; i++) {
    const x = -8.46 + i * 0.86,
      z = 4.65 - i * 0.513
    m.box('#6e4c46', [x, 0.018, z], [0.827, 0.045, 0.327], [0, 0.539, 0])
    m.box('#fabe65', [x, 0.048, z], [0.589, 0.012, 0.082], [0, 0.539, 0])
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.724
    m.box(pine, [x, 0.55, 0], [0.722, 1.1, 1.18])
    for (const k of [-1, 1]) {
      m.drum(gold, [x, 0.91, k * 0.605], 0.22, 0.056, up)
      m.drum(ink, [x, 0.91, k * 0.645], 0.162, 0.072, up)
    }
    m.box('#2a2b42', [x, 1.11, 0], [0.706, 0.093, 1.22])
    for (let k = -2; k <= 2; k++)
      m.box('#9e6854', [x + k * 0.141, 1.176, 0], [0.079, 0.06, 1.213])
  }
  for (const i of [-1, 0, 1]) {
    const x = i * 1.71
    m.box(i === 0 ? red : pine, [x, 1.44, -0.55], [0.72, 0.57, 0.32])
    m.ring(gold, [x, 1.47, -0.387], 0.208)
    m.bulb([x, 1.48, -0.34], 0.068, 0.61)
  }
  for (const d of [-1, 1]) {
    const x = 8.28 + d * 1.64
    m.box(wood, [x, 0.44, -5.43], [0.68, 0.84, 0.74])
    banner(m, [x, 0.85, -5.43], 2.25, red)
    for (let j = 0; j < 7; j++) {
      const pos = 8.28 + d * (j * 0.84 + 2.51)
      m.box('#714339', [pos, 0.64, -6], [0.792, 1.41, 0.23])
      m.box('#dda86e', [pos, 1.18, -6], [0.873, 0.184, 0.29])
    }
  }
  for (const d of [-1, 1])
    m.rod(
      wood,
      [6.83 + d * 1.3, 0.12, 2.68],
      [6.83 + d * 1.3, 3.31, 2.68],
      0.062,
    )
  for (let i = -4; i <= 4; i++) {
    const x = 6.83 + i * 0.333
    const tint = i % 2 ? '#d83543' : '#a32038'
    m.box(tint, [x, 3.36, 3.166], [0.345, 0.134, 1.98], [0.191, 0, 0])
    m.box(tint, [x, 3.04, 4.126], [0.33, 0.32, 0.087])
    m.oval(tint, [x, 2.903, 4.121], [0.16, 0.143, 0.052])
    m.box('#f4bd60', [x, 3.098, 4.181], [0.331, 0.072, 0.037])
  }
  m.box('#ba4545', [6.83, 0.74, 3.21], [2.39, 1.47, 1.6])
  m.box('#fed38a', [6.83, 1.482, 3.21], [2.68, 0.17, 1.87])
  m.box('#b42e3d', [6.83, 1.608, 3.21], [0.74, 0.127, 0.57])
  m.drum(ink, [6.83, 1.812, 3.21], 0.089, 0.43)
  m.oval(wood, [6.83, 2.017, 3.21], [0.201, 0.187, 0.203])
  local(m, [5.83, 0, 2.15], 1.46, red)
  local(m, [-6.44, 0, -2.68], 1.43, pine)
  m.box('#2a6d77', [2.37, 0.64, -3.2], [1.78, 1.28, 1.42])
  gable(m, [2.37, 2.18, -3.5], 2.26, 1.76, 0.64, '#218079', gold)
  for (const d of [-1, 1])
    m.rod(
      wood,
      [2.37 + d * 0.81, 0, -3.44],
      [2.37 + d * 0.81, 2.29, -3.44],
      0.093,
    )
  m.box(gold, [2.37, 1.33, -3.2], [1.99, 0.15, 1.68])
  for (let i = 0; i < 12; i++)
    m.put(itemGeometry('gray'), ivory, [1.8, 1.43 + i * 0.065, -3.39])
  lantern(m, [2.37, 2.04, -2.62], 0.68)
  for (let i = 0; i < 27; i++) {
    const a = i * 2.4,
      s = 1 + rnd() * 0.52,
      r = 0.91 * (1 - i / 27)
    m.put(
      itemGeometry('diamond'),
      ivory,
      [-2.98 + Math.sin(a) * r, i * 0.102, -5.32 + Math.cos(a) * r],
      [s, s, s],
      [0.2, a, -0.16],
    )
  }
  for (const x of [-11.91, 11.45]) {
    m.rod(ink, [x, 0, -1.53], [x, 6, -1.53], 0.09)
    for (let j = 0; j < 10; j++) crate(m, [x, 0, j * 1.24 - 5.2], 1.07)
  }
  cable(m, [-11.91, 6, -1.53], [-4.4, 5.1, -7.95], 14, 1.16)
}
export function barrier(m: Model) {
  for (let i = 0; i < 8; i++)
    m.box(i % 2 ? ivory : red, [i * 0.39 + 0.195, 0, 0], [0.39, 0.185, 0.23])
  m.drum(gold, [0, 0, 0], 0.229, 0.41, [half, 0, 0])
}
function goldCoin() {
  return itemGeometry('gold')
}
function Conveyor({ run }: StageProps) {
  const g = useRef<Group>(null),
    post = useRef<Group>(null)
  const s = run.view.save
  const route = useMemo(
    () =>
      String(s.work.belt ?? '')
        .split(',')
        .map(Number),
    [s.work.belt],
  )
  useFrame(() => {
    if (!g.current || !post.current) return
    const x = run.view.settings.reduced ? 0.45 : (run.age * 0.21) % 1
    g.current.position.set(-2.36 + 4.72 * x, 1.244, -0.045)
    g.current.rotation.y = x * route.length
    post.current.rotation.z = number(s, 'toll') > 0 ? 1.46 : 0
  })
  return (
    <>
      <group ref={post} position={[6.7, 1.28, -5.12]}>
        <SetPiece build={barrier} />
      </group>
      <group ref={g} visible={has(s, 'belt')}>
        <Figurine build={goldCoin} scale={1.55} />
      </group>
    </>
  )
}
export function Customs({ run }: StageProps) {
  const s = run.view.save
  return (
    <>
      <Horizon air="#ec8a6b" top="#382348" />
      <Floor color="#a66b51" />
      <SetPiece build={booths} />
      <SetPiece build={skyTown} />
      <SetPiece build={registry} position={[-7, -0.62, -4.81]} scale={1.25} />
      <SetPiece
        build={grocer}
        position={[10.54, -0.53, -1.58]}
        rotation-y={-0.98}
      />
      <SetPiece
        build={registry}
        position={[9.64, -0.54, 4.52]}
        rotation-y={-1.84}
      />
      <SetPiece
        build={grocer}
        position={[-10.41, -0.56, 1.02]}
        rotation-y={1.14}
      />
      <Conveyor run={run} />
      {s.doors[1] && <StrayBall run={run} />}
      <Gate at={[8.28, 0, -5.62]} open={number(s, 'toll') > 0} />
      <Shade x={-7} z={-4.32} r={3.54} d={2.31} />
      <Shade r={3.32} d={1.12} />
      <Shade x={6.84} z={3.2} r={2.41} d={1.33} />
      <Shade x={2.37} z={-3.2} r={1.7} />
      <Shade x={-2.98} z={-5.32} r={1.65} />
      {has(s, 'filed') && !owns(s, 'One gold') && !number(s, 'toll') && (
        <>
          <Figurine
            build={goldCoin}
            position={[2.5, 1.43, -2.83]}
            scale={1.52}
          />
          <Halo at={[2.5, 1.57, -2.83]} size={1.91} />
        </>
      )}
      <Dust run={run} />
    </>
  )
}
