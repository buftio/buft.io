import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import {
  gold,
  ink,
  ivory,
  mint,
  pine,
  random,
  type Model,
} from '@/three/clay/shaded/model'
import { has } from '../../story/types'
import { SetPiece, tau, type StageProps, up } from '../craft'
import { Bead } from './glass'

function bench(m: Model) {
  m.box(pine, [-4.45, 1.181, 1.72], [2.03, 0.042, 1.158])
  for (const z of [1.2, 2.245])
    m.rod(gold, [-5.41, 1.21, z], [-3.49, 1.21, z], 0.016)
  for (const x of [-5.41, -3.49])
    m.rod(gold, [x, 1.21, 1.2], [x, 1.21, 2.245], 0.016)
  for (let i = 0; i < 3; i++) {
    const x = -4.45 + (i - 1) * 0.414
    m.ring(gold, [x, 1.224, 1.943], 0.172, up)
    m.drum(ink, [x, 1.213, 1.943], 0.168, 0.02)
    m.ring('#ba6b3b', [x, 1.224, 1.474], 0.117, up)
  }
  for (let i = 0; i < 5; i++)
    m.box(
      i % 2 ? ivory : '#e9b778',
      [-3.071, 1.211 + 0.047 * i, 1.87],
      [0.642, 0.044, 0.733],
      [0, 0.11 * i, 0],
    )
  for (let i = 0; i < 4; i++)
    m.box(
      ink,
      [-3.044, 1.428, 1.69 + 0.11 * i],
      [0.306, 0.011, 0.018],
      [0, 0.44, 0],
    )
  m.drum('#3d2756', [-3.037, 1.293, 0.943], 0.217, 0.28)
  m.ring(gold, [-3.037, 1.424, 0.943], 0.209, up)
  for (let i = -1; i < 2; i++) {
    m.rod(gold, [-3.037, 1.36, 0.943], [-3.037 + 0.22 * i, 2, 0.943], 0.025)
    m.oval(
      ivory,
      [-3.037 + 0.25 * i, 2.02, 0.943],
      [0.059, 0.149, 0.025],
      [0, 0, -0.32 * i],
    )
  }
}
function panes(m: Model) {
  bench(m)
  const rnd = random(611)
  for (let j = -2; j <= 2; j++) {
    const x = j * 4.32
    for (let i = -2; i <= 2; i++) {
      const a = x + 0.67 * i,
        h = 3.1 + 0.38 * Math.cos(i * 1.8 + j)
      m.rod('#bb663c', [a, 4.11, -8.42], [a, h, -8.42], 0.013)
      m.put(
        new T.OctahedronGeometry(0.152),
        [mint, '#ff916a', '#e9b241'][Math.abs(i + j) % 3],
        [a, h, -8.42],
        [0.89, 1.95, 0.89],
        undefined,
        0.79,
      )
      m.bulb([a, h - 0.31, -8.42], 0.04, 0.57)
    }
    m.box('#583440', [x, 1.083, -8.314], [4.3, 0.14, 0.653])
    for (let i = 0; i < 8; i++) {
      const a = x + rnd() * 3.9 - 1.95
      const y = 1.52 + rnd() * 0.91
      m.rod('#437553', [a - 0.1, 1.1, -8.06], [a, y, -7.79], 0.023)
      m.oval(
        ['#ee6e69', ivory, gold][i % 3],
        [a, y, -7.79],
        [0.091, 0.126, 0.089],
        [0.34, 0, rnd() - 0.5],
      )
    }
  }
  for (const r of [2.32, 2.43, 5.02, 5.16, 8.13]) {
    m.put(
      new T.TorusGeometry(r, 0.024, 5, 128),
      r === 5.02 ? mint : '#bd8654',
      [4.15, 0.007, -1.83],
      undefined,
      up,
      0.83,
    )
  }
  for (let i = 0; i < 60; i++) {
    const a = (i * tau) / 60
    m.box(
      i % 3 ? '#af7662' : gold,
      [4.15 + 4.855 * Math.sin(a), 0.012, -1.83 + 4.855 * Math.cos(a)],
      [0.053, 0.019, i % 3 ? 0.113 : 0.312],
      [0, a, 0],
      0.74,
      0,
    )
  }
  m.ring(gold, [-8.12, 1.084, 4.31], 0.658, up)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    m.oval(
      ivory,
      [-8.12 + 0.494 * Math.sin(a), 1.15, 4.31 + 0.494 * Math.cos(a)],
      [0.1, 0.087, 0.106],
      undefined,
      1.03,
    )
  }
}
function stair(m: Model) {
  for (const d of [-1, 1]) {
    m.rod(pine, [d * 0.425, 0, 0.24], [d * 0.425, 2.94, -0.42], 0.079)
    for (let i = 0; i < 9; i++)
      m.ring(gold, [d * 0.425, 0.182 + i * 0.31, 0.2 - i * 0.07], 0.095, up)
  }
  for (let i = 0; i < 9; i++)
    m.rod(
      '#94efea',
      [-0.411, 0.182 + i * 0.31, 0.2 - i * 0.07],
      [0.411, 0.182 + i * 0.31, 0.2 - i * 0.07],
      0.047,
      1.07,
    )
}

export function Workshop({ run }: StageProps) {
  const red = useRef<T.Group>(null)
  const ready = has(run.view.save, 'strand'),
    solved = has(run.view.save, 'isomer')
  useFrame((_, dt) => {
    if (!red.current) return
    const x = solved ? 0 : 0.414
    red.current.position.x = run.view.settings.reduced
      ? x
      : T.MathUtils.damp(red.current.position.x, x, 6, dt)
  })
  return (
    <>
      <SetPiece build={panes} />
      <SetPiece build={stair} position={[6.64, 0, -5.53]} />
      <group position={[-4.45, 1.365, 1.943]} visible={ready}>
        {[-1, 0, 1].map((i) => (
          <group key={i} position-x={i * 0.414}>
            <Bead />
          </group>
        ))}
        <group ref={red} position-z={-0.471} scale={0.78}>
          <Bead red />
        </group>
      </group>
    </>
  )
}
