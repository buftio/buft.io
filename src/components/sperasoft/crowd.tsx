'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import {
  Color,
  Matrix4,
  Object3D,
  SphereGeometry,
  type InstancedMesh,
} from 'three'
import { clay } from '../marketdata/models/clay'
import { at } from './stage'
import { fans } from './fan-layout'

const IDLE_ARM = Math.PI - 0.35
const RAISED_ARM = 0.38
const ARM_LENGTH = 2
const SHOULDER = { x: 0.95, y: 2.1 }
const CHEER_RATE = 4
const PARTS = 7

const root = new Object3D()
const part = new Object3D()
const matrix = new Matrix4()
const tint = new Color()
const annoyedColor = new Color('#d94c3d')
const headwear = ['#442a38', '#ffe09e', '#20334f', '#a55336']
const seats = fans.map((fan) => ({
  ...fan,
  base: at(fan),
  skin: new Color(fan.skin),
}))
const shape = new SphereGeometry(0.5, 8, 5)

function place(
  mesh: InstancedMesh,
  index: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  depth: number,
  rotation = 0,
) {
  part.position.set(x, y, z)
  part.rotation.set(0, 0, rotation)
  part.scale.set(w, h, depth)
  part.updateMatrix()
  matrix.multiplyMatrices(root.matrix, part.matrix)
  mesh.setMatrixAt(index, matrix)
}

function pose(
  mesh: InstancedMesh,
  time: number,
  level: number,
  annoyed: number[],
  slump: boolean,
  dt = 0,
) {
  let repaint = false
  seats.forEach((fan, i) => {
    const start = i * PARTS
    const previous = annoyed[i]
    const remaining = Math.max(0, previous - dt)
    annoyed[i] = remaining
    const anger = Math.min(1, remaining * 2)
    if (previous > 0) {
      mesh.setColorAt(
        start,
        tint.copy(fan.skin).lerp(annoyedColor, anger * 0.75),
      )
      repaint = true
    }
    const mood = level * (1 - anger)
    const beat = time * fan.rate + fan.phase
    const idleBob = Math.sin(beat * 2) * 0.12
    const jump = mood
      ? Math.abs(Math.sin(time * 5.2 * fan.rate + fan.phase)) * 1.8
      : 0
    const lift = slump ? -0.65 : idleBob * (1 - mood) + jump * mood
    const lean =
      Math.sin(beat * 0.7) * 0.05 * (1 - mood) +
      Math.sin(time * 19 + fan.phase) * 0.13 * anger
    const swing = Math.sin(beat) * 0.12 * (1 - mood)
    const wave = mood ? Math.sin(time * 8 + fan.phase) * 0.22 * mood : 0
    root.position.set(fan.base[0], fan.base[1] + lift, 0)
    root.rotation.set(slump ? 0.35 : 0, 0, slump ? 0.12 : lean)
    root.scale.setScalar(fan.size)
    root.updateMatrix()
    const shake = Math.sin(time * 22) * 0.25 * anger
    const tilt = Math.sin(time * 18) * 0.2 * anger
    place(mesh, start, shake, 2.94, 0.1, 1.88, slump ? 1.46 : 1.87, 1.84, tilt)
    place(mesh, start + 1, 0, 1.22, 0, 2.12, 2.75, 1.82)
    place(
      mesh,
      start + 2,
      shake,
      3.49,
      0.34,
      1.99,
      1.16,
      1.53,
      tilt + (i % 2 ? -0.18 : 0.16),
    )
    const happyAngle =
      (slump ? Math.PI : IDLE_ARM) +
      (RAISED_ARM - IDLE_ARM) * mood +
      swing +
      wave
    for (let side = -1; side <= 1; side += 2) {
      const offset = (side + 1) / 2
      place(
        mesh,
        start + 3 + offset,
        shake + side * 0.34,
        2.79,
        0.94,
        0.29,
        0.39,
        0.31,
      )
      const protestAngle = side === 1 ? 0.8 + Math.sin(time * 17) * 0.4 : 2.15
      const angle = -side * (happyAngle * (1 - anger) + protestAngle * anger)
      place(
        mesh,
        start + 5 + offset,
        side * SHOULDER.x - Math.sin(angle) * (ARM_LENGTH / 2),
        SHOULDER.y + Math.cos(angle) * (ARM_LENGTH / 2),
        0,
        0.76,
        ARM_LENGTH + 0.49,
        0.76,
        angle,
      )
    }
  })
  mesh.instanceMatrix.needsUpdate = true
  if (repaint && mesh.instanceColor) mesh.instanceColor.needsUpdate = true
}

function paint(mesh: InstancedMesh) {
  seats.forEach((fan, i) => {
    const start = i * PARTS
    mesh.setColorAt(start, fan.skin)
    mesh.setColorAt(start + 1, tint.set(fan.shirt))
    mesh.setColorAt(
      start + 2,
      tint.set(i % 3 ? headwear[i % headwear.length] : fan.shirt),
    )
    mesh.setColorAt(start + 3, tint.set('#2d1d30'))
    mesh.setColorAt(start + 4, tint)
    mesh.setColorAt(start + 5, tint.set(fan.shirt))
    mesh.setColorAt(start + 6, tint)
  })
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
}

export function Crowd({
  cheering,
  slumping,
  reduced,
  pokes,
  live,
}: {
  cheering: boolean
  slumping: boolean
  reduced: boolean
  pokes: number[]
  live: boolean
}) {
  const crowd = useRef<InstancedMesh>(null)
  const cheer = useRef(cheering ? 1 : 0)
  const clock = useRef(0)
  const previousPokes = useRef(pokes)
  const annoyed = useRef<number[]>([])
  const invalidate = useThree((state) => state.invalidate)

  useLayoutEffect(() => {
    const mesh = crowd.current!
    paint(mesh)
    annoyed.current = fans.map(() => 0)
    return () => mesh.dispose()
  }, [])

  useLayoutEffect(() => {
    const mesh = crowd.current!
    pokes.forEach((count, i) => {
      if (count !== previousPokes.current[i]) annoyed.current[i] = 2.1
    })
    previousPokes.current = pokes
    if (reduced) cheer.current = cheering ? 1 : 0
    pose(
      mesh,
      reduced ? 0.13 : clock.current,
      cheer.current,
      annoyed.current,
      slumping,
    )
    invalidate()
    if (!reduced || !annoyed.current.some(Boolean)) return
    const timer = setTimeout(() => {
      pose(mesh, 0, cheer.current, annoyed.current, slumping, 2.1)
      invalidate()
    }, 2100)
    return () => clearTimeout(timer)
  }, [cheering, pokes, slumping, reduced, invalidate])

  useFrame((_, delta) => {
    const mesh = crowd.current
    if (!mesh || reduced || !live) return
    const dt = Math.min(delta, 0.05)
    clock.current += dt
    const target = cheering ? 1 : 0
    cheer.current +=
      Math.sign(target - cheer.current) *
      Math.min(Math.abs(target - cheer.current), dt * CHEER_RATE)
    pose(mesh, clock.current, cheer.current, annoyed.current, slumping, dt)
    invalidate()
  })

  return (
    <instancedMesh
      ref={crowd}
      args={[shape, clay('#ffffff', 'instanced'), fans.length * PARTS]}
      castShadow
      receiveShadow
      dispose={null}
    />
  )
}
