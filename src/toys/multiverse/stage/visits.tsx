import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { ball } from '@/travel/river/cargo'
import { silkmoth } from '@/travel/river/moth'
import { gold, red, ivory, ink, type Model } from '@/three/clay/shaded/model'
import {
  SetPiece,
  Shade,
  finishClay,
  release,
  up,
  type StageProps,
} from './craft'

function football(m: Model) {
  ball(m, [0, 0, 0], 0.383)
}
export function StrayBall({ run }: StageProps) {
  const ref = useRef<Group>(null)
  useFrame(() => {
    const g = ref.current
    if (!g) return
    const d = run.view.settings.reduced ? 0 : Math.sin(run.t * 1.29) * 0.39
    g.position.x = 5.26 + d
    g.rotation.z = -d / 0.383
  })
  return (
    <group position={[0, 0, 4.14]}>
      <group ref={ref} position={[5.26, 0.39, 0]}>
        <SetPiece build={football} />
      </group>
      <Shade x={5.26} r={0.8} d={0.39} />
    </group>
  )
}

export function Moth({ run, free = false }: StageProps & { free?: boolean }) {
  const moth = useMemo(() => silkmoth(finishClay), [])
  useEffect(() => () => release(moth.root), [moth])
  useFrame(() => {
    const t = run.view.settings.reduced ? 0 : run.t
    moth.fold(0.16 + 0.176 * (1 + Math.cos(t * (free ? 13 : 7))))
    if (free) {
      moth.root.position.set(
        1.38 * Math.cos(t * 1.58),
        0.54 * Math.sin(t * 2.31),
        0.89 * Math.sin(t * 1.58),
      )
      moth.root.rotation.set(0.51, -t * 1.58, 0.3 * Math.cos(t * 2.32))
    }
  })
  return <primitive object={moth.root} />
}

export function wetForm(m: Model) {
  for (let i = 0; i < 6; i++) {
    m.ring(
      gold,
      [0.134 * i, 0.42 - 0.112 * Math.sin(i * 0.54), 0],
      0.085,
      i % 2 ? up : undefined,
    )
  }
  m.box(ivory, [0.81, 0.36, 0], [0.72, 0.71, 0.042], [0, 0, -0.12])
  for (let i = 0; i < 4; i++)
    m.box(
      ink,
      [0.78, 0.602 - 0.061 * i, 0.031],
      [0.434, 0.019, 0.012],
      [0, 0, -0.12],
    )
  for (let i = 0; i < 3; i++)
    m.drum(red, [0.63 + i * 0.168, 0.217 - i * 0.02, 0.028], 0.071, 0.053, up)
}
export function shiftLetter(m: Model) {
  m.box('#cf832c', [0, 0, 0], [1.13, 0.09, 0.79])
  m.box(ivory, [0, 0.058, 0], [1.07, 0.033, 0.76])
  for (const i of [-1, 1]) {
    m.rod('#e1ba80', [i * 0.526, 0.082, -0.375], [0, 0.082, 0.05], 0.011)
  }
  m.drum(red, [0, 0.092, 0.05], 0.122, 0.049)
  m.ring(gold, [0, 0.115, 0.05], 0.078, up)
}
export function glassBead(m: Model) {
  m.oval('#cc2342', [0, 0, 0], [0.264, 0.264, 0.264], undefined, 0.68)
  m.ring(gold, [0, 0.168, 0.03], 0.21, [1.69, 0, 0])
  m.bulb([-0.096, 0.108, 0.218], 0.041, 0.79)
}
