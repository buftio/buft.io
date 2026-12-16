'use client'

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  Color,
  Float32BufferAttribute,
  IcosahedronGeometry,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  Vector3,
  type InstancedMesh,
} from 'three'
import { BALL_RADIUS, CENTRE } from './football'
import type { Orb, Point } from './types'

const resting: Orb[] = Array.from({ length: 24 }, (_, id) => ({
  id,
  spin: 0,
  x: 84 + (id % 4) * 2.5,
  y: 57 - Math.floor(id / 4) * 2.7,
}))

function stitchedBall() {
  const shape = new IcosahedronGeometry(BALL_RADIUS, 2)
  const count = shape.getAttribute('position').count
  const colors = new Float32BufferAttribute(new Float32Array(count * 3), 3)
  const ink = new Color('#211c32')
  const leather = new Color('#fff9e7')
  // Each face splits into nine triangles. Five neighboring corners form one pentagon.
  for (let i = 0; i < count; i += 3) {
    const triangle = (i / 3) % 9
    const patch = triangle === 0 || triangle === 4 || triangle === 8
    const { r, g, b } = patch ? ink : leather
    for (let k = 0; k < 3; k++) colors.setXYZ(i + k, r, g, b)
  }
  shape.setAttribute('color', colors)
  return shape.rotateX(0.55)
}
const ball = new Object3D()
const axis = new Vector3()
const step = new Quaternion()
const shape = stitchedBall()
const material = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.9,
})

export function Balls({
  orbs,
  open,
  match,
}: {
  orbs: Orb[]
  open: boolean
  match: Point | null
}) {
  const ref = useRef<InstancedMesh>(null)
  const previous = useRef<Point | null>(null)
  const roll = useMemo(() => new Quaternion(), [])
  useEffect(() => {
    const mesh = ref.current
    return () => mesh?.dispose()
  }, [])
  useLayoutEffect(() => {
    const mesh = ref.current!
    let index = 0
    function place(p: Point, spin: number | Quaternion, z: number) {
      ball.position.set(p.x - 50, 135 - p.y, z)
      if (typeof spin === 'number') ball.rotation.set(0, 0, spin)
      else ball.quaternion.copy(spin)
      ball.updateMatrix()
      mesh.setMatrixAt(index++, ball.matrix)
    }
    if (!open)
      for (let i = orbs.length; i < resting.length; i++)
        place(resting[i], i * 0.71, 0)
    for (const orb of orbs)
      place(orb, orb.spin + orb.id * 0.71, orb.held ? 6 : 0)
    if (match) {
      const from = previous.current
      if (!from || match === CENTRE) roll.identity()
      else {
        const dx = match.x - from.x
        const dy = match.y - from.y
        const distance = Math.hypot(dx, dy)
        if (distance) {
          axis.set(dy / distance, dx / distance, 0)
          roll.premultiply(step.setFromAxisAngle(axis, distance / BALL_RADIUS))
        }
      }
      place(match, roll, 0)
    }
    previous.current = match
    mesh.count = index
    mesh.instanceMatrix.needsUpdate = true
  }, [orbs, open, match, roll])
  return (
    <instancedMesh
      ref={ref}
      args={[shape, material, resting.length + 1]}
      frustumCulled={false}
      castShadow
      receiveShadow
      dispose={null}
    />
  )
}
