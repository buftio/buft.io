import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'

const doorway = new THREE.Vector3(-0.79, 0.1, -1.16)
const across = new THREE.Vector3(0.8, 0, 0.6)
const normal = new THREE.Vector3(-0.6, 0, 0.8)

function engraving() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const light = ctx.createRadialGradient(128, 135, 0, 128, 135, 124)
  light.addColorStop(0, '#ff9335')
  light.addColorStop(0.33, '#ac3d0c')
  light.addColorStop(0.65, '#481302')
  light.addColorStop(1, '#000')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, 256, 256)
  ctx.lineCap = 'round'
  ctx.shadowColor = '#ff720e'
  ctx.shadowBlur = 12
  const stroke = (d: string, width: number, color = '#ffe0a0') => {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke(new Path2D(d))
  }
  stroke('M73 158V111 A55 55 0 0 1 183 111 V158', 3, '#f68932')
  stroke('M86 158V111 A42 42 0 0 1 170 111 V158', 6)
  ctx.fillStyle = '#fff1bd'
  ctx.beginPath()
  ctx.arc(128, 110, 15, 0, 2 * Math.PI)
  ctx.fill()
  stroke('M87 151L109 130L125 143L150 121L169 142', 5, '#ffab47')
  stroke('M91 159H165 M81 174H175 M68 189H188', 6)
  ctx.fill(
    new Path2D('M128 21L132 32L142 36L132 40L128 51L124 40L114 36L124 32Z'),
  )
  stroke('M43 114H52 M204 114H213 M53 72L61 78 M195 78L203 72', 4, '#ffb352')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.channel = 1
  return texture
}

export type StoneLink = RefObject<HTMLAnchorElement | null>

export function useStoneDoor(
  scene: THREE.Group,
  link: StoneLink,
  reduced: boolean,
) {
  const point = useMemo(() => new THREE.Vector3(), [])
  const surface = useRef<THREE.MeshStandardMaterial | null>(null)
  const time = useRef(0)
  const last = useRef({ x: -1, y: -1 })
  useLayoutEffect(() => {
    const mesh = scene.getObjectByProperty('isMesh', true) as THREE.Mesh
    const material = mesh.material as THREE.MeshStandardMaterial
    const original = mesh.geometry
    const geometry = original.clone()
    const positions = geometry.getAttribute('position')
    const uv = new THREE.BufferAttribute(
      new Float32Array(positions.count * 2),
      2,
    )
    mesh.updateWorldMatrix(true, false)
    for (let i = 0; i < positions.count; i++) {
      point
        .fromBufferAttribute(positions, i)
        .applyMatrix4(mesh.matrixWorld)
        .sub(doorway)
      uv.setXY(i, point.dot(across) / 0.98 + 0.5, point.y / 0.98 + 0.5)
    }
    geometry.setAttribute('uv1', uv)
    mesh.geometry = geometry
    const texture = engraving()
    material.emissiveMap = texture
    material.emissive.set(0xffffff)
    material.needsUpdate = true
    surface.current = material
    return () => {
      surface.current = null
      mesh.geometry = original
      material.emissiveMap = null
      texture.dispose()
      geometry.dispose()
    }
  }, [point, scene])

  useFrame(({ camera, size }, dt) => {
    const hit = link.current
    const stone = surface.current
    if (!stone) return
    if (!hit) {
      stone.emissiveIntensity = 0
      return
    }
    const facing = point
      .copy(camera.position)
      .sub(doorway)
      .normalize()
      .dot(normal)
    const near = THREE.MathUtils.smoothstep(facing, 0.83, 0.94)
    if (!reduced) time.current += Math.min(dt, 0.05)
    const hot = !hit.hidden && hit.matches(':hover, :focus-visible')
    stone.emissiveIntensity =
      near * (hot ? 1.95 : 0.76 + 0.18 * Math.sin(time.current * 1.85))
    if (hit.hidden) return
    const visibility = near > 0.6 ? 'visible' : 'hidden'
    if (hit.style.visibility !== visibility) hit.style.visibility = visibility
    point.copy(doorway).project(camera)
    const x = ((point.x + 1) * size.width) / 2
    const y = ((1 - point.y) * size.height) / 2
    if (
      Math.abs(last.current.x - x) < 0.1 &&
      Math.abs(last.current.y - y) < 0.1
    )
      return
    last.current.x = x
    last.current.y = y
    hit.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%, -50%)`
  })
}
