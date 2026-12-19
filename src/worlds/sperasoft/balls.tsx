'use client'

import { useFrame } from '@react-three/fiber'
import { useTravelCamera } from '../../three/travel-camera'
import { useTravel } from '../../travel/world-travel'
import { stitchedBall, landingHeight } from '../../cameos/kickabout/ball'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  Vector3,
  type InstancedMesh,
} from 'three'
import { BALL_RADIUS, CENTRE } from './football'
import { CHANNEL, SPARES, type Orb, type Point } from './types'

const resting: Orb[] = Array.from({ length: SPARES }, (_, index) => ({
  id: index + 1,
  x: CHANNEL[0].x,
  y: CHANNEL[0].y - index * 3.9,
  spin: 0,
}))

const ball = new Object3D()
const axis = new Vector3()
const step = new Quaternion()
const shape = stitchedBall(BALL_RADIUS)
const prize = stitchedBall(BALL_RADIUS, true)
const material = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.9,
})

const gilding = new MeshStandardMaterial({
  vertexColors: true,
  metalness: 0.14,
  roughness: 0.29,
  emissive: '#ed852a',
  emissiveIntensity: 0.21,
})

export function Balls({
  orbs,
  open,
  match,
  jumper,
  gilded,
}: {
  orbs: Orb[]
  open: boolean
  match: Point | null
  jumper: Orb | null
  gilded: boolean
}) {
  useTravelCamera()
  const travel = useTravel()
  const flying = useRef(false)
  const ref = useRef<InstancedMesh>(null)
  const gold = useRef<InstancedMesh>(null)
  const previous = useRef<Point | null>(null)
  const roll = useMemo(() => new Quaternion(), [])
  useEffect(() => {
    const mesh = ref.current
    const hero = gold.current
    return () => {
      mesh?.dispose()
      hero?.dispose()
    }
  }, [])
  useLayoutEffect(() => {
    const mesh = ref.current!
    let index = 0
    const hero = gold.current!
    hero.count = 0
    function place(
      p: Point,
      spin: number | Quaternion,
      z: number,
      isGold = false,
      scale = 1,
    ) {
      ball.position.set(p.x - 50, 135 - p.y, z)
      if (typeof spin === 'number') ball.rotation.set(0, 0, spin)
      else ball.quaternion.copy(spin)
      ball.scale.setScalar(scale)
      ball.updateMatrix()
      if (isGold) {
        hero.setMatrixAt(0, ball.matrix)
        hero.count = 1
        hero.instanceMatrix.needsUpdate = true
      } else mesh.setMatrixAt(index++, ball.matrix)
    }
    if (jumper) place(jumper, jumper.spin, 2.25, true, 1.22)
    for (const orb of open ? orbs : resting) {
      if (orb.id === 0) {
        const arch = Math.max(0, 1 - Math.abs(orb.x - 78.5) / 4.5)
        place(orb, orb.spin, 2 + arch * 5, true, 1.18 + arch * 0.28)
      } else
        place(
          orb,
          orb.spin + orb.id * 0.71,
          orb.held || (orb.loose && orb.y > 241) ? 10 : 0,
        )
    }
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
      place(match, roll, 0, gilded, gilded ? 1.12 : 1)
    }
    previous.current = match
    mesh.count = index
    mesh.instanceMatrix.needsUpdate = true
  }, [orbs, open, match, roll, jumper, gilded])
  useFrame(({ camera }) => {
    const pass = travel.current.pass
    const active = pass && match === CENTRE && !gilded
    if (!active && !flying.current) return
    flying.current = Boolean(active)
    if (match !== CENTRE || gilded) return
    const mesh = ref.current!
    const t = pass?.time ?? 1
    const lift = landingHeight(t)
    const scale = active
      ? Math.max(1, pass.size / (camera.zoom * BALL_RADIUS))
      : 1
    ball.position.set(0, 135 - CENTRE.y, lift * 6)
    ball.rotation.set(4.8 * (t - 1), 0.53 * (1 - t), 2.7 * (t - 1))
    ball.scale.setScalar(1 + (scale - 1) * lift)
    ball.updateMatrix()
    mesh.setMatrixAt(mesh.count - 1, ball.matrix)
    mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <instancedMesh
        args={[prize, gilding, 1]}
        ref={gold}
        frustumCulled={false}
        castShadow
        dispose={null}
      />
      <instancedMesh
        ref={ref}
        args={[shape, material, resting.length + 1]}
        frustumCulled={false}
        castShadow
        receiveShadow
        dispose={null}
      />
    </>
  )
}
