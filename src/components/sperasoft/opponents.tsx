'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils, type Group } from 'three'
import { Base, Figure } from './figures'
import { BOOT } from './football'
import { at } from './stage'
import { squad, type Captain, type Point } from './types'
import { memo } from 'react'

export const Squad = memo(function Squad({ captain }: { captain: Captain }) {
  return (
    <>
      {squad.map(({ x, kit }) => (
        <group
          key={kit}
          position={at({ x, y: 168 }, -1.5)}
          scale={kit === captain ? 1.55 : 1.36}
        >
          <Base kit={kit} diameter={BOOT * 2} />
          <Figure kit={kit} />
        </group>
      ))}
    </>
  )
})

export function Footballer({
  point,
  kit,
  paused,
  active,
}: {
  point: Point
  kit: Captain | 'defender'
  paused: boolean
  active: boolean
}) {
  const body = useRef<Group>(null)
  const lastX = useRef(point.x)
  useFrame((_, delta) => {
    if (!body.current || paused) return
    const speed = (point.x - lastX.current) / Math.max(delta, 1 / 120)
    lastX.current = point.x
    const direction = kit === 'defender' ? 1 : -1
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
