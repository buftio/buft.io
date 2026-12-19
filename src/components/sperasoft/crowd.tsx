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
import { clay } from '../../three/clay/primitives'
import { at } from './stage'
import { fans } from './fan-layout'
import type { SceneState } from './types'

const IDLE_ARM = Math.PI - 0.35
const RAISED_ARM = 0.38
const ARM_LENGTH = 2
const SHOULDER = { x: 0.95, y: 2.1 }
const CHEER_LENGTH = 1.15
const POKE_LENGTH = 1.1
const LAP = 1.6
const JUMP = 0.48
const LATE = LAP + JUMP
const CAP_DELAY = 0.16
const CAP_FLIGHT = 0.56
const PARTS = 7
type Wave = { age: number; starter: number; direction: number }

const root = new Object3D()
const part = new Object3D()
const matrix = new Matrix4()
const tint = new Color()
const annoyedColor = new Color('#d94c3d')
const headwear = ['#442a38', '#ffe09e', '#20334f', '#a55336']
const seats = fans.map((fan) => ({
  ...fan,
  home: fan.x < 50,
  base: at(fan),
  skin: new Color(fan.skin),
}))
const shape = new SphereGeometry(0.5, 8, 5)

function arc(elapsed: number, duration: number) {
  const t = elapsed / duration
  return t > 0 && t < 1 ? 4 * t * (1 - t) : 0
}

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
  reaction: SceneState['reaction'],
  annoyed: number[],
  wave: Wave | null,
  dt = 0,
) {
  let repaint = false
  seats.forEach((fan, i) => {
    const start = i * PARTS
    const previous = annoyed[i]
    const remaining = Math.max(0, previous - dt)
    annoyed[i] = remaining
    const anger = Math.min(1, remaining * 2.8)
    const fidget = POKE_LENGTH - remaining
    if (previous > 0) {
      mesh.setColorAt(
        start,
        tint.copy(fan.skin).lerp(annoyedColor, anger * 0.75),
      )
      repaint = true
    }
    const happy = fan.home ? reaction === 'cheer' : reaction === 'slump'
    const row = reaction === 'cheer' ? (fan.y - 197) / 49 : (246 - fan.y) / 49
    const startCheer = happy
      ? 0.07 + row * 0.43 + fan.phase * 0.009
      : fan.phase * 0.028
    const progress = Math.min(1, Math.max(0, time - startCheer) * 7)
    let jump = 0
    let cap = 0
    if (wave) {
      if (i === wave.starter) {
        // The instigator finally catches on after everyone else sits down.
        jump = arc(wave.age - LATE, JUMP)
        cap = arc(wave.age - LATE - CAP_DELAY, CAP_FLIGHT)
      } else {
        const distance = (fan.lap - seats[wave.starter].lap) * wave.direction
        jump = arc(wave.age - ((1 + distance) % 1) * LAP, JUMP)
      }
    }
    const mood = Math.max(happy ? progress : 0, jump) * (1 - anger)
    const slump =
      !happy && reaction !== 'neutral' ? progress * (1 - anger) * (1 - jump) : 0
    const hop = Math.min(1, Math.max(0, time - startCheer) * 2.2 * fan.rate)
    const lift = mood * (4 * hop * (1 - hop) * 1.6 + jump * 1.6) - slump * 0.55
    const lean =
      Math.sin(fan.phase) * 0.08 + Math.sin(fidget * 15) * 0.09 * anger
    const swing = Math.sin(fan.phase) * 0.12 * (1 - mood)
    const cheer = Math.sin(hop * Math.PI * 2) * 0.24 * mood
    root.position.set(fan.base[0], fan.base[1] + lift, 0)
    root.rotation.set(slump * 0.35, 0, lean + slump * 0.09)
    root.scale.setScalar(fan.size)
    root.updateMatrix()
    const shake = Math.sin(fidget * 19) * 0.23 * anger
    const tilt = Math.sin(fidget * 16) * 0.18 * anger
    place(mesh, start, shake, 2.94, 0.1, 1.88, 1.87 - slump * 0.4, 1.84, tilt)
    place(mesh, start + 1, 0, 1.22, 0, 2.12, 2.75, 1.82)
    place(
      mesh,
      start + 2,
      shake + fan.aisle * cap * 1.98,
      3.49 + cap * 1.45,
      0.34,
      1.99,
      1.16,
      1.53,
      tilt + (i % 2 ? -0.18 : 0.16) + cap * 0.52,
    )
    const happyAngle =
      IDLE_ARM + slump * 0.35 + (RAISED_ARM - IDLE_ARM) * mood + swing + cheer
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
      const protestAngle = side === 1 ? 0.8 + Math.sin(fidget * 17) * 0.4 : 2.15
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
      tint.set(
        i % 3
          ? headwear[i % headwear.length]
          : fan.home
            ? '#228dee'
            : '#d94940',
      ),
    )
    mesh.setColorAt(start + 3, tint.set('#2d1d30'))
    mesh.setColorAt(start + 4, tint)
    mesh.setColorAt(start + 5, tint.set(fan.shirt))
    mesh.setColorAt(start + 6, tint)
  })
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
}

export function Crowd({
  reaction,
  reduced,
  pokes,
  live,
}: {
  reaction: SceneState['reaction']
  reduced: boolean
  pokes: number[]
  live: boolean
}) {
  const crowd = useRef<InstancedMesh>(null)
  const clock = useRef(CHEER_LENGTH)
  const previousPokes = useRef(pokes)
  const annoyed = useRef<number[]>([])
  const wave = useRef<Wave | null>(null)
  const invalidate = useThree((state) => state.invalidate)

  useLayoutEffect(() => {
    const mesh = crowd.current!
    paint(mesh)
    annoyed.current = fans.map(() => 0)
    return () => mesh.dispose()
  }, [])

  useLayoutEffect(() => {
    clock.current = reduced || reaction === 'neutral' ? CHEER_LENGTH : 0
    wave.current = null
  }, [reaction, reduced])

  useLayoutEffect(() => {
    const mesh = crowd.current!
    pokes.forEach((count, i) => {
      if (count === previousPokes.current[i]) return
      annoyed.current[i] = POKE_LENGTH
      if (!reduced)
        wave.current = { age: 0, starter: i, direction: count % 2 ? 1 : -1 }
    })
    previousPokes.current = pokes
    pose(mesh, clock.current, reaction, annoyed.current, wave.current)
    invalidate()
    if (!reduced || !annoyed.current.some(Boolean)) return
    const timer = setTimeout(() => {
      pose(mesh, CHEER_LENGTH, reaction, annoyed.current, null, POKE_LENGTH)
      invalidate()
    }, POKE_LENGTH * 1000)
    return () => clearTimeout(timer)
  }, [reaction, pokes, reduced, invalidate])

  useFrame((_, delta) => {
    const mesh = crowd.current
    if (!mesh || reduced || !live) return
    if (
      !wave.current &&
      clock.current >= CHEER_LENGTH &&
      !annoyed.current.some(Boolean)
    )
      return
    const dt = Math.min(delta, 0.05)
    clock.current = Math.min(CHEER_LENGTH, clock.current + dt)
    if (wave.current) {
      wave.current.age += dt
      if (wave.current.age >= LATE + CAP_DELAY + CAP_FLIGHT) wave.current = null
    }
    pose(mesh, clock.current, reaction, annoyed.current, wave.current, dt)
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
