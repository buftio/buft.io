'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Object3D, type InstancedMesh } from 'three'
import { clay, geo } from '../../three/clay/primitives'
import { at, rand } from './stage'

const colors = ['#ffd66b', '#228dee', '#f3e6cf']
const pieces = Array.from({ length: 22 }, (_, i) => ({
  row: ((i % 5) - 2) * 4.9,
  across: 6.5 + rand(i, 71) * 7,
  along: (rand(i, 72) - 0.5) * 9,
  air: 0.73 + rand(i, 73) * 0.54,
  spin: (rand(i, 74) - 0.5) * 16,
  color: colors[i % colors.length],
}))

export function Celebration({ reduced }: { reduced: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  const age = useRef(0)
  const dummy = useMemo(() => new Object3D(), [])
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    const confetti = mesh.current!
    pieces.forEach((piece, i) =>
      confetti.setColorAt(i, clay(piece.color).color),
    )
    if (confetti.instanceColor) confetti.instanceColor.needsUpdate = true
    invalidate()
    return () => confetti.dispose()
  }, [invalidate])
  useFrame((_, delta) => {
    const confetti = mesh.current
    if (!confetti || age.current >= 1.3) return
    age.current = reduced ? 1.3 : age.current + Math.min(delta, 0.05)
    pieces.forEach((piece, i) => {
      const u = Math.min(1, age.current / piece.air)
      dummy.position.set(
        piece.across * u,
        piece.row + piece.along * u,
        1.5 - 2.75 * u + 13 * piece.air * u * (1 - u),
      )
      dummy.rotation.set(
        Math.sin(u * Math.PI) * piece.spin,
        0,
        i + piece.spin * u,
      )
      dummy.scale.set(0.92, 0.43, 0.09)
      dummy.updateMatrix()
      confetti.setMatrixAt(i, dummy.matrix)
    })
    confetti.instanceMatrix.needsUpdate = true
    if (age.current < 1.3) invalidate()
  })
  return (
    <instancedMesh
      ref={mesh}
      position={at({ x: 15.8, y: 221.5 })}
      args={[geo.box, clay('#ffffff', 'goal-confetti'), pieces.length]}
      castShadow
      frustumCulled={false}
      dispose={null}
    />
  )
}
