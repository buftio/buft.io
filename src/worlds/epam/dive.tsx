import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { CASTLE, CROSS, SWEEP } from './journey'

// The pink seam just east of the fountain splits here on tumor_091.
const FORK = [16188, -19704, 0] as const

function plate(
  width: number,
  height: number,
  paint: (g: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const g = canvas.getContext('2d')!
  g.translate(width / 2, height / 2)
  paint(g)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function sight(g: CanvasRenderingContext2D) {
  g.scale(2, 2)
  g.lineCap = 'round'
  g.beginPath()
  for (let i = 0; i < 4; i++) {
    g.moveTo(33, 0)
    g.lineTo(51, 0)
    g.moveTo(42 * Math.cos(0.15), 42 * Math.sin(0.15))
    g.arc(0, 0, 42, 0.15, Math.PI / 2 - 0.15)
    g.rotate(Math.PI / 2)
  }
  g.shadowColor = '#291333'
  g.shadowBlur = 7
  g.strokeStyle = '#361636a8'
  g.lineWidth = 4
  g.stroke()
  g.strokeStyle = '#ffe19d'
  g.lineWidth = 2
  g.stroke()
  g.rotate(Math.PI / 4)
  g.fillStyle = '#fffbe1'
  g.fillRect(-3, -3, 6, 6)
}

function paving(g: CanvasRenderingContext2D) {
  // Slide pixels relative to the fork. The west arm meets the lowest stair.
  g.scale(1 / 6, 1 / 6)
  const road = new Path2D(
    'M-1440 -32 C-1140 212 -1020 -205 -810 -238 S-537 -292 -448 -292 C-259 -288 -310 -5 0 0 Q223 0 389 -151 T823 -371 M0 0 C160 15 319 46 422 353',
  )
  g.lineCap = 'round'
  g.strokeStyle = '#ffae4973'
  g.shadowColor = '#ff8c24'
  g.shadowBlur = 17
  g.lineWidth = 78
  g.stroke(road)
  g.shadowBlur = 0
  g.lineCap = 'butt'
  g.setLineDash([55, 28])
  g.lineWidth = 103
  g.strokeStyle = '#844356'
  g.translate(0, 18)
  g.stroke(road)
  g.translate(0, -18)
  g.strokeStyle = '#efaa57'
  g.stroke(road)
  g.strokeStyle = '#fff0b5'
  g.lineWidth = 74
  g.stroke(road)
  g.fillStyle = '#ffbd47'
  g.beginPath()
  g.arc(0, 0, 81, 0, Math.PI * 2)
  g.fill()
  g.rotate(Math.PI / 4)
  g.fillStyle = '#fffbe1'
  g.fillRect(-39, -39, 78, 78)
}

type Mark = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>

export function Dive({ started }: { started: RefObject<number | null> }) {
  const ring = useRef<Mark>(null)
  const road = useRef<Mark>(null)
  const lens = useMemo(() => plate(256, 256, sight), [])
  const stones = useMemo(() => plate(512, 192, paving), [])
  useEffect(
    () => () => {
      lens.dispose()
      stones.dispose()
    },
    [lens, stones],
  )

  useFrame(({ clock, camera, size }) => {
    if (!ring.current || !road.current) return
    const t = started.current === null ? 0 : clock.elapsedTime - started.current
    const fade = THREE.MathUtils.smoothstep
    const span = Math.min(size.width, size.height)
    const px = THREE.MathUtils.lerp(
      Math.min(158, span * 0.24),
      THREE.MathUtils.clamp(span * 0.13, 72, 114),
      fade(t, 0, SWEEP),
    )
    ring.current.scale.setScalar(px / camera.zoom)
    ring.current.material.opacity = 1 - fade(t, CASTLE - 0.43, CASTLE)
    ring.current.visible = t < CASTLE
    road.current.material.opacity =
      fade(t, CASTLE - 0.64, CASTLE - 0.12) * (1 - fade(t, CROSS - 0.3, CROSS))
    road.current.visible = road.current.material.opacity > 0
  })

  return (
    <>
      <mesh ref={ring} position={FORK} renderOrder={104}>
        <planeGeometry />
        <meshBasicMaterial
          map={lens}
          transparent
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={road} position={FORK} renderOrder={57.5}>
        <planeGeometry args={[3072, 1152]} />
        <meshBasicMaterial
          map={stones}
          transparent
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  )
}
