'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { Base, Figure } from './figures'
import { BOOT } from './football'
import { at } from './stage'
import type { Point } from './types'

export function Opponent({
  point,
  reduced,
  celebrating,
  live,
}: {
  point: Point
  reduced: boolean
  celebrating: boolean
  live: boolean
}) {
  const body = useRef<Group>(null)
  const clock = useRef(0)
  const invalidate = useThree((s) => s.invalidate)
  useFrame((_, delta) => {
    const group = body.current
    if (!group || !live || reduced) return
    clock.current += Math.min(delta, 0.05)
    const t = clock.current
    group.rotation.z = celebrating
      ? Math.sin(t * 8) * 0.3
      : Math.sin(t * 2.6) * 0.06
    group.position.y = celebrating ? Math.abs(Math.sin(t * 8)) * 2 : 0
    invalidate()
  })
  return (
    <group position={at(point, -1.5)}>
      <Base kit="defender" diameter={BOOT * 2} />
      <group ref={body}>
        <Figure kit="defender" />
      </group>
    </group>
  )
}
