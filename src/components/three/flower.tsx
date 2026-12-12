'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { monogram, projectPosition, type Project } from '@/lib/projects'
import { Reflection } from './valley'

function makeHalo() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const light = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  light.addColorStop(0, '#fff6ab')
  light.addColorStop(0.2, '#ff9214c9')
  light.addColorStop(0.55, '#ff50033b')
  light.addColorStop(1, '#ff390000')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
}

const labelSize = 7
const labelLayers = 5
const point = new THREE.Vector3()
const eye = new THREE.Vector3()

function createLabel(project: Project, eager: boolean) {
  const holder = document.createElement('div')
  holder.style.cssText =
    'position:absolute;top:0;left:0;transform-origin:0 0;display:none'
  const centre = holder.appendChild(document.createElement('div'))
  centre.style.cssText = 'position:absolute;transform:translate3d(-50%,-50%,0)'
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

function petalGeometry() {
  const geometry = new THREE.BufferGeometry()
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const copper = new THREE.Color('#a12112'),
    gold = new THREE.Color('#ffe097')
  const rows = 12,
    columns = 6
  for (let y = 0; y <= rows; y++) {
    const t = y / rows
    for (let x = 0; x <= columns; x++) {
      const s = (x / columns) * 2 - 1
      const width = Math.sin(Math.PI * t) * 0.44
      positions.push(
        s * width,
        t * 1.42,
        Math.sin(t * Math.PI) * 0.32 + s * s * 0.16,
      )
      const color = copper
        .clone()
        .lerp(gold, Math.pow(Math.abs(s), 4) * 0.48 + t * t * 0.52)
      colors.push(color.r, color.g, color.b)
      if (y < rows && x < columns) {
        const stride = columns + 1
        const a = y * stride + x
        indices.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride)
      }
    }
  }
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  )
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function Flower({
  project,
  index,
  active,
  near,
  open,
  reduced,
  onOpen,
}: {
  project: Project
  index: number
  active: boolean
  near: boolean
  open: boolean
  reduced: boolean
  onOpen: () => void
}) {
  const petals = useRef<THREE.InstancedMesh>(null)
  const pivot = useMemo(() => new THREE.Object3D(), [])
  const core = useRef<THREE.Mesh>(null)
  const bloom = useRef(0)
  const anchor = useRef<THREE.Group>(null)
  const placed = useRef('')
  const group = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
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
      onOpen()
    }
    const logo = label.button.querySelector('img')
    if (logo) logo.loading = near ? 'eager' : 'lazy'
  }, [label, project.id, active, near, hovered, onOpen])
  useEffect(() => {
    if (hovered) canvas.style.cursor = 'pointer'
    return () => {
      if (hovered) canvas.style.cursor = ''
    }
  }, [hovered, canvas])
  const halo = useMemo(() => makeHalo(), [])
  const geometry = useMemo(() => petalGeometry(), [])
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        metalness: 0.1,
        roughness: 0.4,
        side: THREE.DoubleSide,
        emissive: new THREE.Color('#fd5a10'),
        emissiveIntensity: 0.34,
      }),
    [],
  )
  useEffect(
    () => () => {
      halo.dispose()
      geometry.dispose()
      material.dispose()
    },
    [geometry, material, halo],
  )
  useFrame(({ camera, size }, delta) => {
    const target = open || hovered ? 1 : active ? 0.84 : 0.65
    const previous = bloom.current
    bloom.current =
      reduced || Math.abs(target - previous) < 0.001
        ? target
        : THREE.MathUtils.damp(previous, target, 5, Math.min(delta, 0.05))
    if (petals.current && bloom.current !== previous) {
      for (let i = 0; i < 16; i++) {
        const outer = i < 9
        const a = outer
          ? (i / 9) * 2 * Math.PI
          : ((i - 9) / 7) * 2 * Math.PI + 0.3
        pivot.rotation.set(
          (outer ? 0.55 : 0.24) + bloom.current * (outer ? 1.04 : 0.98),
          a,
          0,
          'YXZ',
        )
        pivot.scale.setScalar(outer ? 1 : 0.76)
        pivot.updateMatrix()
        petals.current.setMatrixAt(i, pivot.matrix)
      }
      petals.current.instanceMatrix.needsUpdate = true
      material.emissiveIntensity = 0.18 + bloom.current * 0.3
      if (core.current)
        core.current.scale.setScalar(0.11 + bloom.current * 0.18)
    }
    if (group.current) {
      const goal = active ? 0.55 : 0.39
      const scale = group.current.scale.x
      group.current.scale.setScalar(
        reduced || Math.abs(goal - scale) < 0.001
          ? goal
          : THREE.MathUtils.damp(scale, goal, 7, Math.min(delta, 0.05)),
      )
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
      y > size.height - 68 - 40 * scale
    ) {
      label.holder.style.display = 'none'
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
        position={[0, 0.65, 0]}
        onClick={(event) => {
          if (event.delta > 7) return
          event.stopPropagation()
          onOpen()
        }}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => {
          setHovered(false)
        }}
      >
        <sphereGeometry args={[1.35, 16, 12]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      <instancedMesh
        ref={petals}
        args={[geometry, material, 16]}
        frustumCulled={false}
      />
      <Reflection reduced={reduced} />
      <mesh ref={core} position={[0, 0.36, 0]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshBasicMaterial color="#fff4ac" toneMapped={false} />
      </mesh>
      <sprite position={[0, 0.4, 0]} scale={[3.6, 3.6, 1]}>
        <spriteMaterial
          map={halo}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          transparent
          toneMapped={false}
        />
      </sprite>
      <group ref={anchor} position={[0, 1.74, 0]} />
    </group>
  )
}
