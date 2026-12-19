'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Ripples } from '../ripples'
import type { LakeSky } from '../sunset'
import { projectAngle, projectPosition, type Project } from '@/lib/projects'
import { useTravel } from '../../travel/world-travel'
import { prepareInLake } from './launch'
import { ease } from '../../three/clay/joints'
import { miniature } from './miniatures/collection'
import { ignition, bloomAt, bloomStride, poseAt, poseStride } from './state'
import { crossingLayer, frameOrder } from '../order'

const noHit = () => {}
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
  useEffect(() => {
    if (reduced || model.current) return
    return prepareInLake(110 + index * 68, () => {
      if (!document.hidden && !travel.current.bloom && !model.current)
        model.current = miniature(project.id, project.color)
    })
  }, [index, project, reduced, travel])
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
    if (
      hovered &&
      !travel.current.bloom &&
      !hoverEye.current.equals(camera.position)
    ) {
      hoverEye.current.copy(camera.position)
      events.update?.()
    }
    const root = group.current,
      area = hit.current,
      plinth = holder.current
    if (!root || !area || !plinth) return
    const state = flower.current
    const launch =
      travel.current.lotus === index ? travel.current.bloom : undefined
    const approach = launch?.approach ?? 0
    const still = reduced && !travel.current.bloom
    const approaching =
      !!launch ||
      (travel.current.focusAmount > 0 && travel.current.lotus === index)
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
      still,
    )
    state.scale = follow(
      scale,
      active ? 0.59 : near ? 0.56 : first ? 0.515 : 0.39,
      delta,
      7,
      still,
    )
    state.attention = follow(state.attention, near ? 1 : 0, delta, 8, still)
    if (!reduced && previous < rippleAt && state.bloom >= rippleAt) {
      const { x, z } = root.position
      ripples.add(x, z, 0.29)
    }
    const base = index * bloomStride
    const spread = ease((approach - 0.39) / 0.61)
    const recede =
      !launch && travel.current.bloom ? travel.current.bloom.approach : 0
    const delay = ignition[index]
    const growth = THREE.MathUtils.smoothstep(
      sky.dawn.value - delay,
      0.69,
      0.855,
    )
    const bloom = growth * (1 + 0.096 * Math.sin(Math.PI * growth))
    blooms[base + bloomAt.scale] =
      bloom * state.scale * (1 + 0.28 * spread - 0.32 * recede)
    blooms[base + bloomAt.opening] = growth * state.bloom
    const raised = Math.fround(
      follow(
        blooms[base + bloomAt.raised],
        model.current ? amount : 0,
        delta,
        8,
        still,
      ),
    )
    if (
      !reduced &&
      (state.bloom !== previous ||
        state.scale !== scale ||
        raised !== blooms[base + bloomAt.raised])
    )
      invalidate()
    blooms[base + bloomAt.raised] = raised
    const distance = camera.position.distanceTo(root.position)
    const pixels =
      (size.height * camera.projectionMatrix.elements[5]) / (2 * distance)
    const w = radius * state.scale
    const h = Math.max(
      THREE.MathUtils.clamp(23 / pixels, 0.52 * w, w),
      0.798 * raised,
    )
    // Fiber records intersections on pointer-down, before a skip can
    // unfold the lake under the pointer and deliver the click.
    area.raycast = growth ? THREE.Mesh.prototype.raycast : noHit
    area.scale.set(w, h, w).multiplyScalar(growth)
    area.position.y = 0.53 * state.scale + 0.414 * raised
    plinth.visible = raised > 0.018
    if (!model.current) return
    const { body, open: unfold, tick, aim } = model.current
    if (!launch && body.renderOrder) {
      body.layers.disable(crossingLayer)
      body.renderOrder = 0
      body.material.transparent = false
      unfold(0, 1)
    }
    if (!plinth.visible) return void body.removeFromParent()
    if (!body.parent) plinth.add(body)
    const time = launch?.time ?? sky.time.value
    const pose = index * poseStride
    const a = state.attention
    plinth.position.y = motion[pose + poseAt.lift]
    plinth.scale.setScalar(growth * raised * (1 + 0.085 * a))
    plinth.rotation.set(
      motion[pose + poseAt.pitch],
      projectAngle(index) -
        0.24 -
        (index === 0
          ? THREE.MathUtils.clamp(-camera.position.x * 0.074, 0, 0.55)
          : 0) +
        0.036 * Math.sin(0.87 * time) +
        0.15 * a,
      motion[pose + poseAt.roll],
      'ZXY',
    )
    if (launch) {
      plinth.rotation.y += (launch.face - plinth.rotation.y) * approach
      plinth.rotation.x *= 1 - approach
      plinth.rotation.z *= 1 - approach
      plinth.position.y = plinth.position.y * (1 - approach) + launch.rise
      body.layers.enable(crossingLayer)
      body.renderOrder = 101
      body.material.transparent = true
      const target =
        launch.target && launch.open > 0.06
          ? aim(body, camera, size, launch.target)
          : undefined
      const lamp = unfold(launch.open, size.width / size.height, target)
      if (lamp) launch.beacon = body.localToWorld(lamp).project(camera)
    }
    const clearance = tick(time, a, sky.moon.value, approach)
    blooms[base + bloomAt.clearance] = Math.max(clearance, 1.46 * spread)
  }, frameOrder.flower)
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
