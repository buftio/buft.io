import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import type { PartyLayout } from './party-layout'

const size = 512

function terrace(width: number, depth: number, center: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.scale(size / width, size / depth)
  ctx.translate(width / 2, depth / 2)
  const left = -width / 2,
    back = -depth / 2
  ctx.beginPath()
  ctx.roundRect(left, back, width, depth, 0.68)
  ctx.clip()
  ctx.fillStyle = '#4e2734'
  ctx.fillRect(left, back, width, depth)
  const boards = Math.ceil(depth / 0.42)
  const step = depth / boards
  for (let i = 0; i < boards; i++) {
    const z = back + i * step
    ctx.fillStyle = ['#9f5448', '#995147', '#a9634c', '#a85a47'][i % 4]
    ctx.fillRect(left, z, width, step - 0.022)
    ctx.fillStyle = '#f8bb7855'
    ctx.fillRect(left, z, width, 0.018)
    for (let x = left + ((i * 1.77) % 3); x < width / 2; x += 3) {
      ctx.fillStyle = '#54212d'
      ctx.fillRect(x, z, 0.018, step)
      ctx.fillStyle = '#673039'
      ctx.fillRect(x - 0.05, z + 0.1, 0.03, 0.03)
      ctx.fillRect(x + 0.05, z + step - 0.1, 0.03, 0.03)
    }
  }
  const wash = ctx.createLinearGradient(0, back, 0, -back)
  wash.addColorStop(0, '#ffbd55c9')
  wash.addColorStop(0.35, '#d15b3d2a')
  wash.addColorStop(1, '#220f36b8')
  ctx.fillStyle = wash
  ctx.fillRect(left, back, width, depth)
  for (const [inset, stroke] of [
    [0.1, '#ffdc92'],
    [0.19, '#ffbe70'],
  ] as const) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = 0.028
    ctx.setLineDash(inset > 0.1 ? [0.1, 0.09] : [])
    ctx.beginPath()
    ctx.roundRect(
      left + inset,
      back + inset,
      width - 2 * inset,
      depth - 2 * inset,
      0.68 - inset,
    )
    ctx.stroke()
  }
  ctx.translate(0, -center)
  const mat = ctx.createRadialGradient(0, 0, 0.3, 0, 0, 1.68)
  mat.addColorStop(0, '#18373d')
  mat.addColorStop(0.68, '#2c6466')
  mat.addColorStop(0.69, '#e6a75b')
  mat.addColorStop(0.73, '#824236')
  mat.addColorStop(0.79, '#f6b367')
  mat.addColorStop(0.81, '#2b2131b3')
  mat.addColorStop(1, '#2b213100')
  ctx.fillStyle = mat
  ctx.fillRect(-1.7, -1.7, 3.4, 3.4)
  ctx.fillStyle = '#f9dd98'
  for (let i = 0; i < 32; i++) {
    ctx.rotate(Math.PI / 16)
    ctx.fillRect(-0.03, 1.05, 0.06, 0.09)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 2
  return texture
}

export function PartyFloor({ layout }: { layout: PartyLayout }) {
  const center = (layout.near + layout.far) / 2
  const depth = layout.far - layout.near + 2
  const width = layout.width - 0.22
  const map = useMemo(
    () => terrace(width, depth, center),
    [width, depth, center],
  )
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh
      position={[0, -0.03, center]}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial map={map} alphaTest={0.5} roughness={1} />
    </mesh>
  )
}
