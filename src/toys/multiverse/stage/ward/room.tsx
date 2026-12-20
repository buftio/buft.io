import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as T from 'three'
import { train } from '@/cameos/harbor/rail'
import { Practicals } from '@/three/props/practicals'
import {
  gold,
  half,
  ink,
  ivory,
  mint,
  pine,
  type Model,
} from '@/three/clay/shaded/model'
import { specimen } from '../../story/ward'
import { number, has } from '../../story/types'
import { Drift, SetPiece, up, type StageProps } from '../craft'

export function fittings(m: Model) {
  for (const side of [-1, 1]) {
    const x = side * 9.81
    m.box('#412646', [x, 3.13, -8.39], [1.19, 6.25, 0.47])
    for (let i = 0; i < 6; i++) {
      const offset = x + (i - 2.5) * 0.22
      m.drum(i % 2 ? '#572e58' : '#764064', [offset, 3.26, -8.07], 0.24, 6.37)
      m.drum(gold, [offset, 2.59, -8.07], 0.25, 0.104)
    }
    m.box('#25374b', [side * 10.26, 0.012, 0.08], [0.18, 0.02, 15.24])
  }
  m.box('#543551', [0, 6.29, -8.49], [20.36, 0.43, 0.41])
  m.box('#ffbe78', [0, 6.08, -8.28], [20.38, 0.06, 0.06])
  for (let j = -6; j <= 6; j++) {
    m.box(
      gold,
      [j * 1.52, 1.62, -8.38],
      [0.124, 0.124, 0.07],
      [0, 0, 0.785],
      1.75,
    )
  }
  m.box(ink, [0, 1.27, -11.63], [43, 0.45, 1.5])
  m.box('#dfab62', [0, 1.46, -10.83], [43, 0.076, 0.1])
  for (let i = -5; i <= 5; i++)
    m.box(pine, [4 * i, 0.21, -11.63], [0.51, 2.06, 0.65])
  for (const x of [-8.27, -6.19]) {
    const z = 3.27
    m.drum(ink, [x, 1.43, z], 0.235, 0.103)
    m.drum(gold, [x, 1.68, z], 0.039, 0.52)
    m.drum(mint, [x, 1.98, z], 0.34, 0.35, undefined, 0.19, 0.17)
    m.bulb([x, 1.82, z], 0.1, 0.52)
  }
  for (let i = 0; i < 3; i++) {
    m.box(
      i === 1 ? pine : '#a55749',
      [-7.52 + i * 0.03, 1.45 + 0.098 * i, 2.82],
      [0.89, 0.088, 0.43],
      [0, -0.11 + i * 0.09, 0],
    )
  }
  m.box('#321831', [5.94, 0.27, 2.6], [2.26, 0.52, 0.27])
  for (let i = 0; i < 9; i++) {
    const x = 5.06 + i * 0.22
    m.box('#e47837', [x, 0.28, 2.75], [0.098, 0.35, 0.046], undefined, 2)
    if (i % 3 === 1) m.glow([x, 0.43, 2.75], 0.73, '#fc9632')
  }
  for (let i = 0; i < 5; i++) {
    const x = 3.49 + 0.21 * Math.cos(i * 2.5),
      z = -2.48 + 0.15 * Math.sin(i * 2.5)
    m.drum(ivory, [x, 0.89 + i * 0.035, z], 0.08, 0.17 + i * 0.07)
    m.drum(ink, [x, 1.004 + i * 0.07, z], 0.016, 0.074)
  }
  m.drum(ink, [5.45, 0.714, 4.74], 0.036, 0.45)
  m.rod('#9c5338', [5.06, 0.9, 4.74], [5.85, 0.9, 4.74], 0.049)
  m.oval(gold, [5.45, 0.82, 4.74], [0.083, 0.081, 0.08])
  for (const side of [-1, 1]) {
    m.drum(pine, [side * 1.07, 0.59, 1.74], 0.113, 1.15)
    m.drum(ink, [side * 1.07, 1.12, 1.74], 0.43, 0.13)
    m.ring(gold, [side * 1.07, 1.13, 1.74], 0.404, up)
  }
}

function instrument(n: number, done: boolean) {
  const { cells } = specimen(n)
  const cx =
    (Math.max(...cells.map((c) => c[0])) +
      Math.min(...cells.map((c) => c[0]))) /
    2
  const cy = Math.max(...cells.map((c) => c[1])) / 2
  return (m: Model) => {
    m.drum('#192335', [0, 0, -0.11], 0.889, 0.115, [half, 0, 0])
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18
      m.box(
        i % 3 ? pine : gold,
        [0.775 * Math.sin(a), 0.775 * Math.cos(a), -0.034],
        [0.028, i % 3 ? 0.048 : 0.104, 0.026],
        [0, 0, -a],
        i % 3 ? 0 : 2,
      )
    }
    const scale = n === 1 ? 0.312 : 0.409
    for (const [x, y] of cells) {
      const a = (x - cx) * scale,
        b = (cy - y) * scale
      m.box(
        done ? '#6fffe0' : gold,
        [a, b, 0],
        [scale * 0.92, scale * 0.92, 0.096],
        undefined,
        2,
      )
      m.box(
        done ? pine : '#572d32',
        [a, b, 0.048],
        [scale * 0.73, scale * 0.73, 0.035],
      )
      if (!x && !y) m.bulb([a, b, 0.088], 0.069, 0.39)
    }
  }
}
export function Dial({ run }: StageProps) {
  const s = run.view.save
  const n = has(s, 'pig') ? 0 : Math.min(number(s, 'fit'), 2)
  const done = number(s, 'fit') === 3
  const build = useMemo(() => instrument(n, done), [n, done])
  return (
    <group position={[-6.76, 2.82, -2.05]}>
      <Drift run={run} strength={0.014}>
        <SetPiece build={build} />
      </Drift>
    </group>
  )
}

export function FirstTrain({ run }: StageProps) {
  const rail = useMemo(() => train(false), [])
  const engine = useRef<T.Group>(null)
  const start = useRef(run.t)
  useFrame(() => {
    const t = run.view.settings.reduced ? 2.82 : run.t - start.current
    engine.current!.position.x = -11.5 + 4.35 * t
    engine.current!.visible = t < 7.2
  })
  return (
    <group ref={engine} position={[0, 1.44, -11.63]} scale={2.38}>
      <mesh>
        <bufferGeometry {...rail.shell} />
        <meshBasicMaterial vertexColors />
      </mesh>
      <Practicals lights={rail.lights} />
    </group>
  )
}
