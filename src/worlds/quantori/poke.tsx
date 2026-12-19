'use client'

import { useCursor } from '@react-three/drei'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useRef, useState, type ReactNode } from 'react'
import type { Group } from 'three'
import type { V3 } from './layout'

const STREAK = 1.5
// The canvas listens passively. Mark the original press so the parent figure
// can still track a drag without treating a pig tap as a dial turn.
const pokes = new WeakSet<Event>()
export const isPoke = (event: Event) => pokes.has(event)

/** Makes whatever is inside hop when tapped, a little higher with every tap in a row. */
export function Poke({
  enabled,
  reduced,
  position,
  onPoke,
  children,
}: {
  enabled: boolean
  reduced: boolean
  position: V3
  onPoke: (streak: number) => void
  children: ReactNode
}) {
  const ref = useRef<Group>(null)
  const taps = useRef({ count: 0, at: -10, start: 0 })
  const [hovered, hover] = useState(false)
  const canvas = useThree((s) => s.gl.domElement)
  useCursor(hovered, 'pointer', '', canvas)
  useFrame(() => {
    const group = ref.current
    if (!group || !taps.current.count) return
    const t = performance.now() / 1000 - taps.current.at
    if (reduced || t >= 0.55) {
      group.position.y = 0
      group.scale.setScalar(1)
      return
    }
    const { start, count } = taps.current
    const prep = start > 0 ? 0 : 0.075
    const p = Math.min(1, Math.max(0, (t - prep) / 0.36))
    const height = 0.12 + Math.min(count, 10) * 0.035
    group.position.y =
      start * (1 - p) + 4 * p * (1 - p) * (height - start * 0.5)
    const squash =
      t < prep
        ? Math.sin((t / prep) * Math.PI) * 0.12
        : p < 1
          ? -Math.sin(p * Math.PI) * 0.06
          : Math.sin(Math.PI * Math.min(1, (t - prep - 0.36) / 0.11)) * 0.09
    group.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5)
  })
  const poke = (event: ThreeEvent<PointerEvent>) => {
    if (!enabled) return
    event.stopPropagation()
    pokes.add(event.nativeEvent)
    const run = taps.current
    const now = performance.now() / 1000
    run.count = now - run.at < STREAK ? run.count + 1 : 1
    run.start = ref.current?.position.y ?? 0
    run.at = now
    onPoke(run.count)
  }
  return (
    <group position={position}>
      <group
        name="pig-poke"
        ref={ref}
        onPointerDown={poke}
        onPointerOver={() => {
          if (enabled) hover(true)
        }}
        onPointerOut={() => hover(false)}
      >
        {children}
      </group>
    </group>
  )
}
