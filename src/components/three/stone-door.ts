import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { waterLevel } from '@/lib/projects'
import { stoneMark } from '../../../public/play/carving/memory.js'
import type { Ripples } from './ripples'

const doorway = new THREE.Vector3(-0.79, 0.1, -1.16)
const across = new THREE.Vector3(0.8, 0, 0.6)
const normal = new THREE.Vector3(-0.6, 0, 0.8)

function chisel(
  ctx: CanvasRenderingContext2D,
  relief: Uint8Array,
  lit: boolean,
  spring: boolean,
  free: boolean,
) {
  const side = Math.sqrt(relief.length)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = side
  const brush = canvas.getContext('2d')!
  const pixels = brush.createImageData(side, side)
  for (let i = 0; i < relief.length; i++) {
    const d = relief[i]
    if (!d) continue
    if (free) {
      pixels.data.set(
        lit
          ? [255, 194, 101, Math.min(255, d * 3)]
          : [232, 255, 218, Math.min(255, d * 2)],
        4 * i,
      )
      continue
    }
    if (spring) {
      const wet = d >= 128
      const tone = wet
        ? lit
          ? [106, 249, 255]
          : [173, 255, 249]
        : [255, 176, 86]
      pixels.data.set([...tone, wet ? 255 : Math.min(255, d * 3)], 4 * i)
      continue
    }
    const slope =
      (relief[i + side] ?? d) +
      (relief[i + 1] ?? d) -
      (relief[i - side] ?? d) -
      (relief[i - 1] ?? d)
    const light = Math.min(255, Math.max(24, 230 - d * 0.82 - slope * 1.6))
    pixels.data.set(
      [
        light,
        light * (lit ? 0.66 : 0.91),
        light * (lit ? 0.22 : 0.8),
        Math.min(255, d * 6),
      ],
      4 * i,
    )
  }
  brush.putImageData(pixels, 0, 0)
  if (free) {
    ctx.save()
    ctx.shadowColor = lit ? '#ffc24d' : '#36757b'
    ctx.shadowBlur = lit ? 6 : 2
    ctx.drawImage(canvas, 50, 42, 156, 156)
    ctx.restore()
  } else if (spring) {
    ctx.save()
    ctx.shadowColor = lit ? '#00b8db' : '#406c6c'
    ctx.shadowBlur = lit ? 11 : 2
    ctx.drawImage(canvas, 47, 50, 162, 135)
    ctx.restore()
  } else ctx.drawImage(canvas, 40, 29, 176, 198)
}

function engraving(lit: boolean, mark: ReturnType<typeof stoneMark>) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  if (lit) {
    const light = ctx.createRadialGradient(128, 135, 0, 128, 135, 124)
    light.addColorStop(0, '#ff9335')
    light.addColorStop(0.33, '#ac3d0c')
    light.addColorStop(0.65, '#481302')
    light.addColorStop(1, '#000')
    ctx.fillStyle = light
    ctx.shadowColor = '#ff720e'
    ctx.shadowBlur = 12
  } else {
    ctx.fillStyle = '#000'
  }
  ctx.fillRect(0, 0, 256, 256)
  ctx.lineCap = 'round'
  const stroke = (d: string, width: number, color = '#ffe0a0') => {
    ctx.lineWidth = width
    ctx.strokeStyle = lit ? color : '#ffffff'
    ctx.stroke(new Path2D(d))
  }
  if (mark?.spring)
    stroke('M55 146V106 A73 64 0 0 1 201 106 V146', 3, '#f6ba69')
  else if (!mark?.free)
    stroke('M73 158V111 A55 55 0 0 1 183 111 V158', 3, '#f68932')
  if (mark) chisel(ctx, mark.relief, lit, mark.spring, mark.free)
  else {
    stroke('M86 158V111 A42 42 0 0 1 170 111 V158', 6)
    ctx.fillStyle = '#fff1bd'
    ctx.beginPath()
    ctx.arc(128, 110, 15, 0, 2 * Math.PI)
    ctx.fill()
    stroke('M87 151L109 130L125 143L150 121L169 142', 5, '#ffab47')
  }
  if (mark?.spring) stroke('M79 181H177 M65 194H191', 4, '#ffca7a')
  else if (!mark?.free) stroke('M91 159H165 M81 174H175 M68 189H188', 6)
  if (lit) {
    ctx.fill(
      new Path2D('M128 21L132 32L142 36L132 40L128 51L124 40L114 36L124 32Z'),
    )
    if (!mark?.spring && !mark?.free)
      stroke(
        'M43 114H52 M204 114H213 M53 72L61 78 M195 78L203 72',
        4,
        '#ffb352',
      )
  }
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
  ripples: Ripples,
) {
  const point = useMemo(() => new THREE.Vector3(), [])
  const surface = useRef<THREE.MeshStandardMaterial | null>(null)
  const invalidate = useThree((state) => state.invalidate)
  const stage = useThree((state) => state.scene)
  const stream = useRef(false)
  const age = useRef(20)
  const droplet = useRef<THREE.Mesh | null>(null)
  const warmth = useRef(0)
  const last = useRef({ x: -1, y: -1 })

  useLayoutEffect(() => {
    const hit = link.current
    if (!hit) return
    const refresh = () => invalidate()
    const events = ['pointerenter', 'pointerleave', 'focus', 'blur']
    for (const event of events) hit.addEventListener(event, refresh)
    return () => {
      for (const event of events) hit.removeEventListener(event, refresh)
    }
  }, [invalidate, link])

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
    const prepare = () => {
      const mark = stoneMark()
      stream.current = Boolean(mark?.spring)
      if (mark?.flowing && Date.now() - mark.saved < 90_000) {
        age.current = 0
        if (!droplet.current) {
          const drop = new THREE.Mesh(
            new THREE.SphereGeometry(0.048, 12, 8),
            new THREE.MeshBasicMaterial({ color: '#bcfbff' }),
          )
          drop.visible = false
          stage.add(drop)
          droplet.current = drop
        }
      }
      return mark
    }
    const relief = prepare()
    const texture = engraving(true, relief)
    const carving = engraving(false, relief)
    material.lightMap = carving
    material.lightMapIntensity = 0
    material.emissiveIntensity = 0
    material.emissiveMap = texture
    material.emissive.set(0xffffff)
    material.needsUpdate = true
    surface.current = material
    const restore = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      const current = prepare()
      for (const [map, lit] of [
        [texture, true],
        [carving, false],
      ] as const) {
        const fresh = engraving(lit, current)
        map.image = fresh.image
        map.needsUpdate = true
        fresh.dispose()
      }
      invalidate()
    }
    window.addEventListener('pageshow', restore)
    return () => {
      window.removeEventListener('pageshow', restore)
      surface.current = null
      if (droplet.current) {
        const drop = droplet.current
        stage.remove(drop)
        drop.geometry.dispose()
        ;(drop.material as THREE.Material).dispose()
        droplet.current = null
      }
      mesh.geometry = original
      material.emissiveMap = null
      material.lightMap = null
      carving.dispose()
      texture.dispose()
      geometry.dispose()
    }
  }, [point, scene, stage, invalidate])

  useFrame(({ camera, size }, dt) => {
    const hit = link.current
    const stone = surface.current
    if (!stone) return
    if (!hit) {
      stone.lightMapIntensity = 0
      stone.emissiveIntensity = 0
      return
    }
    const facing = point
      .copy(camera.position)
      .sub(doorway)
      .normalize()
      .dot(normal)
    const near = THREE.MathUtils.smoothstep(facing, 0.83, 0.94)
    const hot =
      near > 0.6 && !hit.hidden && hit.matches(':hover, :focus-visible')
    const step = reduced ? 1 : Math.min(dt, 0.05) / (hot ? 0.42 : 0.32)
    warmth.current = THREE.MathUtils.clamp(
      warmth.current + (hot ? step : -step),
      0,
      1,
    )
    stone.lightMapIntensity = near * (stream.current ? 17 : 10)
    const drop = droplet.current
    if (drop && !reduced && age.current < 2.8) {
      const before = age.current
      age.current += Math.min(0.05, dt)
      const t = THREE.MathUtils.clamp((age.current - 0.91) / 0.618, 0, 1)
      drop.visible = near > 0.3 && t > 0 && t < 1
      if (drop.visible) {
        drop.position.set(
          -0.91 - 0.68 * t,
          THREE.MathUtils.lerp(-0.065, waterLevel, t * t),
          -0.993 + 0.899 * t,
        )
        drop.scale.set(0.69, 0.69 + 0.98 * t, 0.69)
      }
      if (before < 1.528 && age.current >= 1.528)
        ripples.add(-1.59, -0.094, 0.6)
    }
    const wave = !reduced && near > 0 ? ripples.atShrine() : 0
    stone.emissiveIntensity =
      near *
      ((stream.current ? 0.49 : 0.237) +
        (reduced
          ? 0
          : 0.65 * (1 - THREE.MathUtils.smoothstep(age.current, 0.57, 2.4))) +
        Math.max(
          1.443 * THREE.MathUtils.smoothstep(warmth.current, 0, 1),
          1.14 * wave,
        ))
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
