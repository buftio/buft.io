import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import {
  type Model,
  gold,
  copper,
  ink,
  ivory,
  red,
  pine,
  half,
} from '@/three/clay/shaded/model'
import { SetPiece, up, tau, type StageProps } from '../stage/craft'

export function appointments(m: Model) {
  // A brass arch and rays over the night lift.
  m.box('#462133', [0, 2.92, -6.8], [3.31, 5.84, 0.55])
  for (const d of [-1, 1]) {
    const x = d * 4.54
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI) / 8
      m.rod(
        copper,
        [x, 4.02, -6.55],
        [x + Math.cos(a) * 2.68, 4.02 + Math.sin(a) * 2.68, -6.55],
        0.025,
      )
    }
    m.ring(gold, [x, 4.02, -6.54], 0.31)
    m.oval(gold, [x, 4.02, -6.54], [0.17, 0.17, 0.086], undefined, 1.8)
    m.box(gold, [x, 4.02, -6.55], [5.45, 0.05, 0.08])
    m.box('#552e34', [x, 0.51, -6.34], [5.47, 0.71, 0.19])
    m.box(copper, [x, 0.94, -6.33], [5.42, 0.044, 0.25])
    m.rod(gold, [1.45 * d, 0.21, -6.349], [1.45 * d, 5.89, -6.349], 0.05)
    for (const j of [-1, 1]) {
      m.box('#612134', [x + j * 0.66, 1.46, -4.06], [0.085, 1.6, 0.39])
      m.oval(gold, [x + j * 0.66, 2.26, -4.06], [0.071, 0.098, 0.071])
    }
    for (let i = -2; i <= 2; i++)
      m.oval('#53a3a2', [x + 0.245 * i, 1.95, -3.93], [0.039, 0.039, 0.025])
  }
  m.drum(ink, [0, 4.54, -6.48], 1.21, 0.35, up, 0, 1.21, 48)
  m.drum('#ffe9a3', [0, 4.54, -6.28], 1.055, 0.044, up, 1.62, 1.055, 48)
  m.ring(gold, [0, 4.54, -6.22], 1.14)
  m.ring(copper, [0, 4.54, -6.22], 0.09)
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    m.box(
      ink,
      [0.902 * Math.sin(a), 4.54 + 0.902 * Math.cos(a), -6.234],
      [0.043, i % 3 ? 0.126 : 0.195, 0.056],
      [0, 0, -a],
    )
  }
  m.rod(ink, [0, 4.54, -6.2], [-0.49, 4.85, -6.2], 0.052)
  m.rod(ink, [0, 4.54, -6.2], [0.34, 5.31, -6.2], 0.035)

  // The register's yellow flag and a ribbon leading to the matching receipt.
  m.box(pine, [6.45, 1.82, 2.86], [1.44, 0.116, 0.98])
  for (const d of [-1, 1]) {
    m.box(
      ivory,
      [6.45 + 0.341 * d, 1.89, 2.86],
      [0.677, 0.08, 0.95],
      [0, 0, 0.045 * d],
    )
    for (let i = 0; i < 7; i++)
      m.box(
        i === 4 ? red : ink,
        [6.45 + 0.331 * d, 1.935, 2.55 + i * 0.098],
        [0.491, 0.014, 0.015],
        [0, 0, 0.045 * d],
      )
  }
  m.box('#fff640', [7.13, 1.957, 2.95], [0.374, 0.026, 0.13], undefined, 1.7)
  m.box(red, [6.423, 1.948, 3.11], [0.062, 0.017, 0.77])
  m.drum('#7c2634', [5.69, 1.356, 3.21], 0.14, 0.224)
  m.ring(gold, [5.69, 1.47, 3.21], 0.113, up)
  for (const d of [-1, 1]) {
    const x = d * 2.08
    m.box('#572237', [x, 0.68, -0.85], [0.826, 0.94, 1.6])
    for (let i = 0; i < 3; i++) {
      const y = 0.362 + i * 0.295
      m.box('#8d3e32', [x, y, -0.03], [0.761, 0.253, 0.057])
      m.box(gold, [x, y, 0.03], [0.299, 0.069, 0.075])
    }
  }
  m.box('#465051', [0.66, 0.09, -2.5], [1.77, 0.18, 1.06])
  m.box(copper, [0.66, 0.134, -2.5], [1.81, 0.056, 1.084])
  m.drum(ink, [-4.28, 1.23, 2.26], 0.163, 0.133)
  m.rod(copper, [-4.28, 1.29, 2.26], [-4.28, 1.54, 2.26], 0.056)
  m.oval(red, [-4.28, 1.58, 2.26], [0.115, 0.132, 0.115], undefined, 0.47)
}
export function ClockHand({ run }: StageProps) {
  const pivot = useRef<Group>(null)
  useFrame(() => {
    pivot.current!.rotation.z = run.view.settings.reduced
      ? 0
      : (-Math.floor(run.t) * tau) / 60
  })
  return (
    <group position={[0, 4.54, -6.139]} ref={pivot}>
      <SetPiece build={secondHand} />
    </group>
  )
}
function secondHand(m: Model) {
  m.box(red, [0, 0.32, 0], [0.027, 1.22, 0.029])
  m.drum(copper, [0, 0, 0], 0.087, 0.047, [half, 0, 0])
}
