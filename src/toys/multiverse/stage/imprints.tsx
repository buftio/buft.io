import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as T from 'three'
import type { Model } from '@/three/clay/shaded/model'
import { pages } from '../story/imprints'
import { has } from '../story/types'
import { Halo, SetPiece, type StageProps } from './craft'

function trail(m: Model) {
  for (let i = 0; i < 7; i++) {
    const side = i % 2 ? 1 : -1
    const x = side * 0.114 + Math.sin(i * 0.86) * 0.14
    const z = 0.457 + i * 0.425
    const ink = i > 4 ? '#427484' : i > 1 ? '#69a9b7' : '#9cdee1'
    m.oval(
      ink,
      [x, 0.034, z],
      [0.091, 0.01, 0.122],
      [0, -side * 0.21, 0],
      i > 4 ? 0.8 : 2,
    )
    m.oval(
      ink,
      [x - 0.032 * side, 0.032, z + 0.168],
      [0.074, 0.011, 0.062],
      undefined,
      i > 4 ? 0.8 : 2,
    )
    for (let j = 0; j < 4; j++)
      m.oval(
        ink,
        [x + 0.04 * side * (j - 1), 0.034, z - 0.126 + 0.008 * j],
        [0.018, 0.009, 0.022],
        undefined,
        1,
      )
  }
}

function slip(m: Model, paper: string, ink: string) {
  m.box(paper, [0, 0.048, 0], [0.68, 0.033, 0.45], [0, 0, 0.01])
  m.box(ink, [-0.215, 0.068, -0.138], [0.185, 0.009, 0.045])
  for (let i = 0; i < 5; i++)
    m.box(
      ink,
      [-0.058 + 0.013 * i, 0.069, -0.067 + i * 0.052],
      [0.434 - 0.08 * Math.sin(i * 1.1), 0.009, 0.014],
    )
  m.oval('#ae3558', [0.175, 0.079, 0.096], [0.065, 0.016, 0.064])
}
function programme(m: Model) {
  slip(m, '#e9dfb8', '#313459')
  m.box('#42315a', [0.069, 0.071, -0.171], [0.34, 0.006, 0.056])
  for (const x of [-0.025, 0.12])
    m.oval('#ffc05a', [x, 0.079, -0.17], [0.023, 0.009, 0.024], undefined, 2)
}
function carbon(m: Model) {
  m.box('#704364', [-0.07, 0.026, 0.038], [0.693, 0.036, 0.45], [0, -0.2, 0])
  slip(m, '#bb93dc', '#593358')
}
function ticket(m: Model) {
  m.oval('#285069', [0, 0.031, 0.03], [0.76, 0.009, 0.54])
  m.box('#f28b53', [0, 0.059, 0], [0.74, 0.02, 0.37])
  for (const z of [-0.137, 0.137])
    m.box('#92253f', [0.015, 0.072, z], [0.55, 0.009, 0.035])
  m.box('#f9d295', [0.22, 0.073, 0], [0.026, 0.012, 0.29])
  for (const x of [-0.26, 0.289])
    m.oval('#241929', [x, 0.075, 0], [0.053, 0.015, 0.051])
}
function reply(m: Model) {
  slip(m, '#faf0e3', '#6e4e59')
  m.oval('#1c1734', [0.08, 0.074, -0.002], [0.2, 0.019, 0.126])
  for (let i = 0; i < 7; i++)
    m.oval(
      '#1c1734',
      [-0.11 + i * 0.027, 0.076, Math.sin(i * 7) * 0.15],
      [0.017, 0.012, 0.024],
    )
}
function cuff(m: Model) {
  for (let i = 0; i < 13; i++) {
    const x = -0.36 + i * 0.06
    const y = 0.063 + 0.033 * Math.cos(i * 0.87)
    m.box(
      '#70464e',
      [x, y, 0],
      [0.076, 0.044, 0.45 + Math.sin(i * 6.11) * 0.066],
    )
    m.box('#efba69', [x, y + 0.023, 0.139], [0.051, 0.008, 0.033])
    m.oval(
      '#89faf8',
      [x, y + 0.023, -0.055 + 0.044 * Math.sin(i * 1.85)],
      [0.012, 0.007, 0.016],
      undefined,
      2,
    )
  }
}
function slide(m: Model) {
  m.box('#7cd3da', [0, 0.041, 0], [0.74, 0.045, 0.31], undefined, 0.95)
  m.box('#a8cfc9', [-0.235, 0.066, 0], [0.163, 0.022, 0.28])
  m.oval('#bc4052', [0.107, 0.08, 0], [0.092, 0.027, 0.088])
  m.oval('#ffebc7', [0.128, 0.107, 0.012], [0.018, 0.009, 0.016], undefined, 2)
}
const objects = [programme, carbon, ticket, reply, cuff, slide]

export function Imprints({ run }: StageProps) {
  const { save } = run.view
  const page = pages[save.chapter]
  const read = has(save, 'copy-' + save.chapter)
  const glint = useRef<T.Group>(null)
  useFrame(() => {
    if (!glint.current || run.view.settings.reduced) return
    glint.current.position.y = 0.085 + Math.sin(run.t * 2.22) * 0.046
    glint.current.rotation.y = run.t * 0.73
  })
  if (!page || save.flame || !has(save, 'joined')) return null
  return (
    <group position={[page.at[0], 0.02, page.at[1]]} rotation-y={page.angle}>
      <SetPiece build={trail} />
      <SetPiece build={objects[save.chapter - 2]} rotation-y={-0.34} />
      {!read && (
        <group ref={glint}>
          <Halo at={[0, 0.19, 0]} size={1.7} color="#5ce1ff" strength={0.83} />
          <Halo
            at={[0.24, 0.28, 0.12]}
            size={0.23}
            color="#c3eeff"
            strength={1.1}
          />
          <Halo
            at={[-0.28, 0.16, -0.14]}
            size={0.17}
            color="#cefaff"
            strength={1.3}
          />
        </group>
      )}
    </group>
  )
}
