'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils, type Group } from 'three'
import { Base, Figure } from './figures'
import { BOOT } from './football'
import { at } from './stage'
import type { Point } from './types'

export function Footballer({
  point,
  kit,
  paused,
  active,
}: {
  point: Point
  kit: 'striker' | 'defender'
  paused: boolean
  active: boolean
}) {
  const body = useRef<Group>(null)
  const lastX = useRef(point.x)
  useFrame((_, delta) => {
    if (!body.current || paused) return
    const speed = (point.x - lastX.current) / Math.max(delta, 1 / 120)
    lastX.current = point.x
    const direction = kit === 'striker' ? -1 : 1
    const tilt = direction * MathUtils.clamp(speed * 0.005, -0.29, 0.29)
    body.current.rotation.z = active
      ? MathUtils.damp(body.current.rotation.z, tilt, 18, delta)
      : 0
  })
  return (
    <group position={at(point, -1.5)}>
      <Base kit={kit} diameter={BOOT * 2} />
      <group ref={body}>
        <Figure kit={kit} />
      </group>
    </group>
  )
}
