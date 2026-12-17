'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Ripples } from './ripples'
import type { LakeSky } from './sunset'
import { projectAngle, projectPosition, type Project } from '@/lib/projects'
import { useTravel } from '../world-travel'
import { miniature } from './miniatures/collection'

const radius = 1.35
// The first lotus is already open to 0.83 on arrival. The wake belongs to the next lift.
const rippleAt = 0.87
const follow = (
  value: number,
  target: number,
  delta: number,
  speed: number,
  reduced: boolean,
) =>
  reduced || Math.abs(target - value) < 0.001
    ? target
    : THREE.MathUtils.damp(value, target, speed, Math.min(delta, 0.05))

export function Flower({
  ripples,
  project,
  index,
  active,
  preview,
  onPreview,
  home,
  open,
  reduced,
  onOpen,
  sky,
  motion,
  blooms,
}: {
  ripples: Ripples
  project: Project
  index: number
  active: boolean
  preview: boolean
  onPreview: (index: number | null) => void
  home: boolean
  open: boolean
  reduced: boolean
  onOpen: (index: number) => void
  sky: LakeSky
  motion: Float32Array
  blooms: Float32Array
}) {
  const travel = useTravel()
  const flower = useRef({ bloom: 0, scale: 0.39, attention: 0 })
  const hit = useRef<THREE.Mesh>(null)
  const group = useRef<THREE.Group>(null)
  const holder = useRef<THREE.Group>(null)
  const model = useRef<ReturnType<typeof miniature>>(null)
  const hoverEye = useRef(new THREE.Vector3())
  const [hovered, setHovered] = useState(false)
  const invalidate = useThree((state) => state.invalidate)
  const canvas = useThree((state) => state.gl.domElement)
  const first = home && index === 0
  useEffect(
    () => () => {
      model.current?.body.removeFromParent()
      model.current?.dispose()
      model.current = null
    },
    [],
  )
  useEffect(() => {
    invalidate()
  }, [invalidate, active, hovered, first, preview, open])
  useEffect(() => {
    if (hovered) canvas.style.cursor = 'pointer'
    return () => {
      if (hovered) canvas.style.cursor = ''
    }
  }, [hovered, canvas])
  useFrame(({ camera, size, events }, delta) => {
    if (hovered && !hoverEye.current.equals(camera.position)) {
      hoverEye.current.copy(camera.position)
      events.update?.()
    }
    const root = group.current,
      area = hit.current,
      plinth = holder.current
    if (!root || !area || !plinth) return
    const state = flower.current
    const approaching =
      travel.current.focusAmount > 0 && travel.current.lotus === index
    const near = hovered || preview || open || approaching
    const amount =
      active || open || approaching ? 1 : near ? 0.91 : first ? 0.78 : 0
    if (amount > 0 && !model.current)
      model.current = miniature(project.id, project.color)
    const previous = state.bloom
    const scale = state.scale
    state.bloom = follow(
      previous,
      near ? 1 : active ? 0.91 : first ? 0.83 : 0.65,
      delta,
      6,
      reduced,
    )
    state.scale = follow(
      scale,
      active ? 0.59 : near ? 0.56 : first ? 0.515 : 0.39,
      delta,
      7,
      reduced,
    )
    state.attention = follow(state.attention, near ? 1 : 0, delta, 8, reduced)
    if (!reduced && previous < rippleAt && state.bloom >= rippleAt) {
      const { x, z } = root.position
      ripples.add(x, z, 0.29)
    }
    // One vec4 per lotus holds size, opening, model scale and clearance angle.
    const base = index * 4
    blooms[base] = state.scale
    blooms[base + 1] = state.bloom
    const raised = Math.fround(
      follow(blooms[base + 2], model.current ? amount : 0, delta, 8, reduced),
    )
    if (
      !reduced &&
      (state.bloom !== previous ||
        state.scale !== scale ||
        raised !== blooms[base + 2])
    )
      invalidate()
    blooms[base + 2] = raised
    const distance = camera.position.distanceTo(root.position)
    const pixels =
      (size.height * camera.projectionMatrix.elements[5]) / (2 * distance)
    const w = radius * state.scale
    const h = Math.max(
      THREE.MathUtils.clamp(23 / pixels, 0.52 * w, w),
      0.798 * raised,
    )
    area.scale.set(w, h, w)
    area.position.y = 0.53 * state.scale + 0.414 * raised
    plinth.visible = raised > 0.018
    if (!model.current) return
    if (!plinth.visible) return void model.current.body.removeFromParent()
    if (!model.current.body.parent) plinth.add(model.current.body)
    const time = sky.time.value
    const a = state.attention
    plinth.position.y = motion[index * 3 + 1]
    plinth.scale.setScalar(raised * (1 + 0.085 * a))
    plinth.rotation.set(
      motion[index * 3],
      projectAngle(index) -
        0.24 -
        (index === 0
          ? THREE.MathUtils.clamp(-camera.position.x * 0.074, 0, 0.55)
          : 0) +
        0.036 * Math.sin(0.87 * time) +
        0.15 * a,
      motion[index * 3 + 2],
      'ZXY',
    )
    blooms[base + 3] = model.current.tick(time, a, sky.moon.value)
  })
  return (
    <group position={projectPosition(index)} ref={group}>
      <group ref={holder} />
      <mesh
        ref={hit}
        visible={false}
        onClick={(event) => {
          if (event.delta > 7) return
          event.stopPropagation()
          onOpen(index)
        }}
        onPointerOver={(event) => {
          event.stopPropagation()
          if (event.pointerType === 'touch') return
          onPreview(index)
          hoverEye.current.copy(event.camera.position)
          setHovered(true)
        }}
        onPointerOut={() => {
          if (hovered) onPreview(null)
          setHovered(false)
        }}
      >
        <sphereGeometry args={[1, 14, 9]} />
      </mesh>
    </group>
  )
}
