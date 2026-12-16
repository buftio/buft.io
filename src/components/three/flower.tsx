'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Ripples } from './ripples'
import { monogram, projectPosition, type Project } from '@/lib/projects'

const hitRadius = 1.35
const labelSize = 7
const labelLayers = 5
const point = new THREE.Vector3()
const eye = new THREE.Vector3()

function createLabel(project: Project, eager: boolean) {
  const holder = document.createElement('div')
  holder.style.cssText =
    'position:absolute;top:0;left:0;transform-origin:0 0;display:none;pointer-events:none'
  const centre = holder.appendChild(document.createElement('div'))
  centre.style.cssText = 'position:absolute;transform:translate3d(-50%,-100%,0)'
  const button = centre.appendChild(document.createElement('button'))
  button.tabIndex = -1
  button.setAttribute('aria-hidden', 'true')
  button.setAttribute('aria-label', `Open ${project.name}`)
  button.style.setProperty('--project-color', project.color)
  if (project.logo) {
    const logo = button.appendChild(document.createElement('img'))
    logo.alt = ''
    logo.width = logo.height = 32
    logo.decoding = 'async'
    logo.loading = eager ? 'eager' : 'lazy'
    logo.src = project.logo
  } else {
    const mark = button.appendChild(document.createElement('span'))
    mark.className = `wordmark wordmark-${project.id}`
    mark.textContent = monogram(project)
  }
  const name = button.appendChild(document.createElement('span'))
  name.className = 'flower-name'
  name.textContent = project.name
  return { holder, button }
}

export function Flower({
  ripples,
  update,
  project,
  index,
  active,
  preview,
  onPreview,
  near,
  open,
  reduced,
  onOpen,
}: {
  ripples: Ripples
  update: (
    index: number,
    position: THREE.Vector3,
    scale: number,
    bloom: number,
  ) => void
  project: Project
  index: number
  active: boolean
  preview: boolean
  onPreview: (index: number | null) => void
  near: boolean
  open: boolean
  reduced: boolean
  onOpen: (index: number) => void
}) {
  const bloom = useRef(0)
  const hit = useRef<THREE.Mesh>(null)
  const anchor = useRef<THREE.Group>(null)
  const placed = useRef('')
  const group = useRef<THREE.Group>(null)
  const hoverEye = useRef(new THREE.Vector3())
  const [hovered, setHovered] = useState(false)
  const invalidate = useThree((state) => state.invalidate)
  const canvas = useThree((state) => state.gl.domElement)
  const overlay = useThree((state) => state.events.connected) as
    | HTMLElement
    | undefined
  const [label] = useState(() => createLabel(project, near))
  useEffect(() => {
    const parent = overlay ?? canvas.parentNode
    parent?.appendChild(label.holder)
    return () => label.holder.remove()
  }, [overlay, canvas, label])
  useEffect(() => {
    label.button.className = `flower-label flower-label-${project.id} ${active ? 'is-active' : ''} ${hovered ? 'is-hovered' : ''}`
    label.button.onclick = (event) => {
      event.stopPropagation()
      onOpen(index)
    }
    const logo = label.button.querySelector('img')
    if (logo) logo.loading = near ? 'eager' : 'lazy'
  }, [label, index, project.id, active, near, hovered, onOpen])
  useEffect(() => {
    invalidate()
  }, [invalidate, active, hovered, preview, open])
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
    const target = open || hovered || preview ? 1 : active ? 0.84 : 0.65
    const previous = bloom.current
    bloom.current =
      reduced || Math.abs(target - previous) < 0.001
        ? target
        : THREE.MathUtils.damp(previous, target, 5, Math.min(delta, 0.05))
    if (group.current) {
      if (!reduced && previous < 0.78 && bloom.current >= 0.78) {
        const { x, z } = group.current.position
        ripples.add(x, z, 0.29)
      }
      const goal = active ? 0.55 : preview ? 0.48 : 0.39
      const scale = group.current.scale.x
      group.current.scale.setScalar(
        reduced || Math.abs(goal - scale) < 0.001
          ? goal
          : THREE.MathUtils.damp(scale, goal, 7, Math.min(delta, 0.05)),
      )
      if (hit.current) {
        // Follow the shallow bloom up close, keeping distant flowers easy to tap.
        const distance = camera.position.distanceTo(group.current.position)
        const pixels =
          (size.height * camera.projectionMatrix.elements[5]) / (2 * distance)
        const radius = hitRadius * group.current.scale.x * pixels
        hit.current.scale.y = THREE.MathUtils.clamp(23 / radius, 0.52, 1)
      }
      if (bloom.current !== previous || scale !== group.current.scale.x) {
        if (!reduced && (active || hovered || preview || open)) invalidate()
        update(
          index,
          group.current.position,
          group.current.scale.x,
          bloom.current,
        )
      }
    }
    if (!anchor.current || (!active && !hovered)) return
    anchor.current.getWorldPosition(point)
    const distance = point.distanceTo(camera.getWorldPosition(eye))
    const scale =
      camera instanceof THREE.PerspectiveCamera
        ? labelSize /
          (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * distance)
        : 1
    const layer = Math.round(
      (labelLayers * (camera.far - distance)) / (camera.far - camera.near),
    )
    point.project(camera)
    const x = ((point.x + 1) / 2) * size.width
    const y = ((1 - point.y) / 2) * size.height
    const margin = 58 * scale
    if (
      point.z >= 1 ||
      (active && distance > 8.4) ||
      x < size.width * (size.height <= 500 ? 0.61 : 0.5) + margin ||
      x > size.width - margin ||
      y > size.height - 68
    ) {
      if (placed.current) label.holder.style.display = 'none'
      placed.current = ''
      return
    }
    const place = `translate3d(${x}px,${y}px,0) scale(${scale})`
    if (place === placed.current) return
    placed.current = place
    label.holder.style.display = 'block'
    label.holder.style.zIndex = `${layer}`
    label.holder.style.transform = place
  })
  return (
    <group position={projectPosition(index)} scale={0.39} ref={group}>
      <mesh
        ref={hit}
        position={[0, 0.53, 0]}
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
        <sphereGeometry args={[hitRadius, 10, 8]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      <group ref={anchor} position={[0, 1.74, 0]} />
    </group>
  )
}
