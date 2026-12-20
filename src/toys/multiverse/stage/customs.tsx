import { itemGeometry } from '@/cameos/market/goods'
import { banner, gable, lantern } from '@/travel/river/buildings'
import {
  type Model,
  gold,
  ink,
  ivory,
  red,
  wood,
  half,
  random,
} from '@/three/clay/shaded/model'
import { has } from '../story/types'
import { Dust, SetPiece, Shade, up, type StageProps } from './craft'
import { cable, Floor, Horizon, rubble } from './ground'
import { skyTown, crate, grocer, registry } from './shops'
import { Conveyor, Tray, banks } from './customs/banks'
import { Crossing, street } from './customs/gate'
import { Office, paperwork } from './customs/office'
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

  for (const x of [-4.1, -0.7])
    for (const z of [2.39, 4.21]) {
      m.drum('#ac5f3c', [x, 0.071, z], 0.154, 0.122)
      m.drum(gold, [x, 0.659, z], 0.102, 0.066)
    }
  m.rod(wood, [-3.82, 0.094, 3.81], [-3.14, 0.094, 3.557], 0.044)
  m.rod(ink, [-3.887, 0.107, 3.673], [-3.749, 0.107, 3.948], 0.095)
  for (let i = 0; i < 4; i++)
    m.drum(
      gold,
      [-3.453 + i * 0.118, 0.039, 3.32 + 0.197 * rnd()],
      0.042,
      0.071,
    )
  street(m)
  banks(m)
  paperwork(m)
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
  lantern(m, [7.989, 2.73, 3.91], 0.71)
  m.box('#2a6d77', [2.37, 0.64, -3.2], [1.78, 1.28, 1.42])
  gable(m, [2.37, 2.56, -3.5], 2.26, 1.76, 0.64, '#218079', gold)
  for (const d of [-1, 1])
    m.rod(
      wood,
      [2.37 + d * 0.81, 0, -3.44],
      [2.37 + d * 0.81, 2.67, -3.44],
      0.093,
    )
  m.box(gold, [2.37, 1.33, -3.2], [1.99, 0.15, 1.68])
  m.box('#673534', [2.328, 1.474, -2.779], [1.03, 0.165, 0.816])
  m.box(gold, [2.328, 1.613, -2.779], [0.78, 0.143, 0.669])
  m.drum(ink, [2.328, 1.741, -2.779], 0.374, 0.164)
  m.ring(gold, [2.328, 1.827, -2.779], 0.341, up)
  m.ring(gold, [2.37, 0.848, -2.48], 0.299)
  m.drum(ink, [2.37, 0.848, -2.476], 0.244, 0.044, up)
  for (let i = 0; i < 12; i++)
    m.put(itemGeometry('gray'), ivory, [1.8, 1.43 + i * 0.065, -3.39])
  lantern(m, [2.787, 2.383, -2.62], 0.68)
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
  m.rod(wood, [-4.4, 0, -7.95], [-4.4, 5.4, -7.95], 0.088)
  cable(m, [-4.4, 5.1, -7.95], [0, 6.7, -10], 9, 1.07)
  cable(m, [-11.91, 5.86, -1.53], [-6.68, 4.09, -4.81], 10, 0.9)
  cable(m, [-11.91, 6, -1.53], [-4.4, 5.1, -7.95], 14, 1.16)
}
export function barrier(m: Model) {
  for (let i = 0; i < 8; i++)
    m.box(i % 2 ? ivory : red, [i * 0.39 + 0.195, 0, 0], [0.39, 0.185, 0.23])
  m.drum(gold, [0, 0, 0], 0.229, 0.41, [half, 0, 0])
}
function survey(m: Model) {
  m.put(itemGeometry('paper'), ivory, [-2.4, 0.22, 3.3], [1.36, 1.15, 1.15])
  m.drum(red, [-2.15, 0.277, 3.44], 0.097, 0.037)
  m.ring(gold, [-2.15, 0.3, 3.44], 0.064, up)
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
      <Crossing run={run} barrier={barrier} />
      <Office run={run} />
      <Tray run={run} />
      {!has(s, 'lot') && <SetPiece build={survey} />}
      <Shade x={-8.46} z={4.65} r={1.24} />
      <Shade x={-2.4} z={3.3} r={0.832} d={0.634} />
      <Shade x={-7} z={-4.32} r={3.54} d={2.31} />
      <Shade r={3.32} d={1.12} />
      <Shade x={6.84} z={3.2} r={2.41} d={1.33} />
      <Shade x={2.37} z={-3.2} r={1.7} />
      <Shade x={-2.98} z={-5.32} r={1.65} />
      <Dust run={run} />
    </>
  )
}
