'use client'

import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { tints } from './items'
import { BORDER, H, sites, W } from './map'

const cell = 48
const mint = ['#90bbb8', '#9fc2bf', '#a4c8c1', '#95bcb7']
const honey = ['#e6b87e', '#f4c989', '#edbf8e', '#eec494']

function tile(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const paint = x < BORDER ? mint : honey
  const tint = paint[(x * 7 + y * 11 + x * y) % paint.length]
  const glaze = ctx.createLinearGradient(0, 0, 0, cell)
  glaze.addColorStop(0, '#a79291')
  glaze.addColorStop(0.08, tint)
  glaze.addColorStop(0.9, tint)
  glaze.addColorStop(0.956, '#ffefce')
  glaze.addColorStop(1, '#766976')
  ctx.fillStyle = glaze
  ctx.beginPath()
  ctx.roundRect(0.55, 0.55, cell - 1.1, cell - 1.1, 4)
  ctx.fill()
  ctx.strokeStyle = '#ffffff40'
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.fillStyle = '#fff4d6a8'
  ctx.fillRect(3, cell - 6, 2, 2)
  ctx.fillStyle = '#283d5238'
  ctx.fillRect(cell - 6, 4, 2, 2)
}

function port(ctx: CanvasRenderingContext2D, tint: string) {
  const band = (r: number, width: number, color: string) => {
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  const socket = ctx.createLinearGradient(0, -14, 0, 14)
  socket.addColorStop(0, '#2030409c')
  socket.addColorStop(1, '#ffffff2a')
  ctx.fillStyle = socket
  ctx.beginPath()
  ctx.arc(0, 0, 15, 0, Math.PI * 2)
  ctx.fill()
  band(17, 9, '#233651ad')
  band(17, 6, tint)
  band(18.8, 1.5, '#fffcec99')
}

function board() {
  const canvas = document.createElement('canvas')
  canvas.width = W * cell
  canvas.height = H * cell
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#516170'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#c7ada1'
  ctx.fillRect(BORDER * cell, 0, cell, canvas.height)
  for (let x = 0; x < W; x++) {
    if (x === BORDER) continue
    for (let y = 0; y < H; y++) {
      ctx.setTransform(1, 0, 0, 1, x * cell, y * cell)
      tile(ctx, x, y)
    }
  }

  ctx.resetTransform()
  const sun = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  sun.addColorStop(0, '#10214b4f')
  sun.addColorStop(0.28, '#ffc56812')
  sun.addColorStop(0.42, '#e7fff626')
  sun.addColorStop(0.7, '#0f244a24')
  sun.addColorStop(1, '#ffe98412')
  ctx.fillStyle = sun
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  for (const site of Object.values(sites)) {
    if (site === sites.workshop || site === sites.booth) continue
    ctx.save()
    ctx.shadowColor = '#211637c4'
    ctx.shadowBlur = cell * 0.24
    ctx.fillStyle = '#463851c4'
    ctx.beginPath()
    ctx.roundRect(
      site.x * cell + 4,
      site.y * cell + 4,
      site.w * cell - 8,
      site.h * cell - 8,
      cell * 0.16,
    )
    ctx.fill()
    ctx.restore()
  }
  for (const site of Object.values(sites)) {
    for (const point of site.ports) {
      ctx.setTransform(
        1,
        0,
        0,
        1,
        (point.x + 0.5) * cell,
        (point.y + 0.5) * cell,
      )
      port(ctx, tints[point.kind])
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function Floor() {
  const grid = useMemo(() => board(), [])
  useEffect(() => () => grid.dispose(), [grid])
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={grid} roughness={0.72} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, 0]}>
        <planeGeometry args={[80, 60]} />
        <meshStandardMaterial color="#789c8c" roughness={1} />
      </mesh>
    </>
  )
}
