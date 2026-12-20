import * as T from 'three'
import { DeskLamp } from '@/cameos/hiring/lamp'
import { candidates } from '@/lib/hiring/candidates'
import { Applicant } from '../desk/applicant'
import { DeskCat } from '../desk/ginger'
import { Portraits } from '../desk/portraits'
import { appointments, ClockHand } from '../desk/study'
import { fileIndex, paperStacks } from '../story/desk'
import {
  type Model,
  type XYZ,
  gold,
  mint,
  pine,
  copper,
  ivory,
  red,
  ink,
  wood,
  half,
  random,
} from '@/three/clay/shaded/model'
import { lantern } from '@/travel/river/buildings'
import { has, number } from '../story/types'
import { Dust, Halo, SetPiece, Shade, up, type StageProps } from './craft'
import { Floor, Gate, Horizon } from './ground'
import { skyTown } from './shops'
import { Seal } from './seal'
import { Moth } from './visits'

export function deskTable(m: Model, [x, y, z]: XYZ, w: number, d: number) {
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const k = x + (w * 0.5 - 0.19) * s,
        p = z + (d * 0.5 - 0.19) * t
      m.drum('#553042', [k, y / 2, p], 0.115, y)
      for (const h of [0.16, y - 0.19]) m.drum(gold, [k, h, p], 0.156, 0.071)
    }
  m.box('#542739', [x, y - 0.21, z], [w - 0.12, 0.29, d - 0.12])
  m.box(copper, [x, y - 0.119, z], [w, 0.16, d])
  m.box('#934639', [x, y - 0.039, z], [w + 0.04, 0.085, d + 0.04])
}
export function files(m: Model, [x, y, z]: XYZ, seed: number, n: number) {
  const rnd = random(seed)
  for (let j = 0; j < n; j++) {
    const turn = 0.27 * (rnd() - 0.5)
    m.box(
      j % 2 ? '#bd8150' : '#e79839',
      [x, y + j * 0.087, z],
      [0.76, 0.084, 0.91],
      [0, turn, 0],
    )
    m.box(
      ivory,
      [x, y + j * 0.087 + 0.039, z],
      [0.737, 0.047, 0.874],
      [0, turn, 0],
    )
  }
  for (let j = 0; j < 4; j++)
    m.box(
      ink,
      [x - 0.043, y + n * 0.087 - 0.02, z + j * 0.096 - 0.32],
      [0.48, 0.018, 0.022],
    )
  m.drum(red, [x + 0.133, y + n * 0.087 - 0.014, z + 0.192], 0.138, 0.04)
}
function shelves(m: Model) {
  const rnd = random(419)
  m.box('#4a2533', [0, 2.6, 0], [4.1, 5.21, 0.69])
  for (let i = 0; i < 5; i++) {
    const y = i * 1.016
    m.box(wood, [0, y + 0.11, 0.17], [4.13, 0.16, 1.09])
    for (let j = 0; j < 17; j++) {
      const x = (j - 8) * 0.219
      const h = 0.46 + rnd() * 0.36
      const color = [red, pine, mint, '#612543', '#ba8859', ink, '#987142'][
        Math.floor(rnd() * 7)
      ]
      m.box(color, [x, y + 0.21 + h * 0.5, 0.519], [0.2, h, 0.316])
      for (const a of [0.09, h - 0.081])
        m.box(gold, [x, y + 0.21 + a, 0.681], [0.19, 0.033, 0.021])
      m.box(ivory, [x, y + 0.21 + h * 0.57, 0.684], [0.096, 0.136, 0.021])
    }
  }
  for (const d of [-1, 1])
    m.box('#68313b', [d * 1.976, 2.63, 0.35], [0.22, 5.3, 0.94])
  m.box(copper, [0, 5.22, 0.1], [4.3, 0.118, 1.19])
}
export function hall(m: Model, open = false) {
  const rnd = random(75)
  for (const d of [-1, 1]) {
    const x = d * 4.54
    m.box('#773945', [x, 0.31, -3.6], [1.5, 0.623, 1.32])
    m.box('#286176', [x, 0.65, -3.6], [1.63, 0.31, 1.42])
    m.box('#286176', [x, 1.31, -4.13], [1.62, 1.65, 0.4])
    for (const s of [-1, 1]) {
      m.rod(
        gold,
        [x + s * 0.726, 1.142, -3.85],
        [x + s * 0.726, 1.142, -2.85],
        0.05,
      )
      m.drum('#85402f', [x + s * 0.726, 0.84, -2.85], 0.098, 0.72)
      m.oval(gold, [x + s * 0.726, 1.193, -2.85], [0.106, 0.119, 0.106])
    }
    m.box('#682b3b', [x, 0.65, -6.67], [6.23, 1.31, 0.54])
    m.box('#b07549', [x, 1.36, -6.67], [6.47, 0.19, 0.96])
    m.put(new T.TorusGeometry(2.74, 0.255, 8, 36, Math.PI), '#7d4440', [
      x,
      4.007,
      -6.71,
    ])
    m.put(new T.TorusGeometry(2.74, 0.043, 8, 36, Math.PI), gold, [
      x,
      4.007,
      -6.45,
    ])
    for (let j = -3; j <= 3; j++) {
      if (open && d === 1 && Math.abs(j) < 2) continue
      const h = 4 + Math.sqrt(2.72 ** 2 - (j * 0.708) ** 2)
      m.rod(
        '#502d3e',
        [x + j * 0.708, 1.37, -6.67],
        [x + j * 0.708, h, -6.67],
        0.046,
      )
    }
    for (let j = 0; j < 3; j++)
      if (!open || d === -1)
        m.box('#562939', [x, 2.37 + j * 0.8, -6.68], [5.5, 0.085, 0.16])
    for (const v of [-1, 1]) {
      m.box('#603440', [x + v * 2.78, 2.13, -6.7], [0.41, 4.26, 0.58])
      lantern(m, [x + v * 2.74, 3.06, -6.24], 1.12)
    }
    m.box('#681934', [d * 1.69, 0.013, 0.48], [0.12, 0.012, 14.21])
    m.box('#eca153', [d * 1.48, 0.012, 0.48], [0.063, 0.016, 14.22])
    for (let j = 0; j < 26; j++)
      m.box(
        j % 2 ? '#fdc174' : '#ee8041',
        [d * 1.223, 0.016, j * 0.521 - 5.81],
        [0.23, 0.026, 0.23],
        [0, Math.PI / 4, 0],
      )
  }
  m.box('#902540', [0, 0.004, 0.48], [3.32, 0.009, 14.22])
  for (let i = 0; i < 9; i++)
    m.box(
      '#b83b44',
      [0, 0.014, i * 1.52 - 5.76],
      [1.077, 0.021, 1.077],
      [0, Math.PI / 4, 0],
    )
  deskTable(m, [0, 1.29, -0.85], 5.22, 2.03)
  deskTable(m, [-4.85, 1.17, 2.67], 2.3, 1.58)
  deskTable(m, [6.39, 1.25, 2.86], 2.95, 1.58)
  files(m, [-4.85, 1.181, 2.67], 772, 2)
  files(m, [6.47, 1.29, 2.86], 851, 6)
  files(m, [0.48, 1.29, -0.62], 638, 6)
  files(m, [1.59, 1.29, -1.14], 639, 3)
  m.drum(ink, [-0.57, 1.45, -1.06], 0.173, 0.32)
  m.ring(gold, [-0.57, 1.61, -1.06], 0.144, up)
  m.rod(wood, [-0.57, 1.42, -1.06], [-0.15, 2.29, -1.06], 0.026)
  for (let i = 0; i < 10; i++)
    m.oval(
      ivory,
      [-0.31 + i * 0.029, 2.03 + i * 0.046, -1.061],
      [0.125, 0.055, 0.029],
      [0, 0, 0.11 + i * 0.065],
    )
  for (let i = 0; i < 15; i++) {
    const x = 4.42 + rnd() * 3.2,
      z = 1.45 + rnd() * 2.5
    m.box('#f7c98a', [x, 0.031, z], [0.41, 0.012, 0.61], [0, rnd() * 4, 0])
  }
  for (let j = 0; j < 4; j++) {
    const x = -6.83 + (j % 2) * 0.86,
      z = 2.43 + Math.floor(j / 2) * 0.85
    m.drum('#513c47', [x, 0.49, z], 0.345, 0.98)
    for (let i = 0; i < 7; i++)
      m.drum(
        ivory,
        [x + 0.18 * Math.cos(i), 1.12 + rnd() * 0.2, z + 0.18 * Math.sin(i)],
        0.073,
        0.82,
        [0, 0.31, (rnd() - 0.5) * 0.44],
      )
  }
}

function registry(m: Model) {
  hall(m, true)
  appointments(m)
  files(m, [1.76, 1.565, -1.14], 938, 9)
  for (const [x, z, seed, count] of paperStacks)
    files(m, [x, 0.062, z], seed, count)
  files(m, [5.56, 1.28, 2.57], 77, 4)
  files(m, [7.53, 1.28, 2.68], 349, 11)
}
export function Desk({ run }: StageProps) {
  const s = run.view.save
  const ready = number(s, 'file') >= candidates.length
  const reviewing = run.view.panel === 'book'
  return (
    <>
      <Floor type="wood" color="#79473d" />
      <Horizon air="#ff974b" top="#652445" sun="#ffdd91" offset={0.53} />
      <SetPiece build={registry} />
      <Portraits run={run} />
      <ClockHand run={run} />
      {has(s, 'denial2') && !ready && (
        <Applicant run={run} index={fileIndex(s)} key={fileIndex(s)} />
      )}
      {run.view.beat === 'hire' && <Seal run={run} />}
      <SetPiece build={skyTown} position={[2, -2.49, 1.77]} scale={1.02} />
      <Gate at={[0, 0, -5.51]} open={has(s, 'samuel') || has(s, 'aiko')} />
      {paperStacks.map(([x, z]) => (
        <Shade key={x} x={x} z={z} r={0.76} />
      ))}
      {[-1, 1].map((d) => {
        const id = d === 1 ? 'aiko' : 'samuel'
        return (
          <group key={d}>
            <SetPiece
              build={shelves}
              position={[d * 9.18, 0, -5.11]}
              rotation-y={-d * 1.26}
            />
            <SetPiece
              build={shelves}
              position={[d * 9.69, 0, -0.62]}
              rotation-y={-d * half}
            />
            <SetPiece
              build={shelves}
              position={[d * 10.09, 0, 3.83]}
              rotation-y={-d * half}
            />
            <Shade x={4.52 * d} z={-3.5} r={1.61} />
            <Halo
              at={[4.52 * d, 3.31, -6.52]}
              color="#ffab56"
              size={5.57}
              strength={0.86}
            />
            {ready && (!has(s, id) || (reviewing && s.work.hire === id)) && (
              <Applicant
                seat={d}
                index={candidates.findIndex((c) => c.id === id)}
                run={run}
              />
            )}
          </group>
        )
      })}
      <group position={[-6.08, 0.19, -2]} scale={1.22}>
        <DeskLamp lit={s.flame} toggle={() => run.seek('lampdesk')} />
      </group>
      {s.flame && (
        <>
          <Halo at={[-2.44, 2.23, -0.31]} size={2.08} strength={0.71} />
          <pointLight
            position={[-1.45, 2.57, 0]}
            color="#ffad47"
            intensity={10}
            distance={6.7}
          />
        </>
      )}
      {s.doors[3] && s.flame && (
        <group position={[-2.02, 2.76, -0.3]} scale={0.39}>
          <Moth run={run} free />
        </group>
      )}
      <DeskCat run={run} />
      <Shade x={0} z={-0.85} r={3.61} d={1.74} />
      <Shade x={-4.85} z={2.67} r={1.99} d={1.26} />
      <Shade x={6.39} z={2.86} r={2.23} d={1.22} />
      <Dust run={run} high={7} span={21} count={510} color="#ffe191" />
    </>
  )
}
