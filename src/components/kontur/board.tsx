'use client'

import { useEffect, useMemo, useLayoutEffect, useRef } from 'react'
import {
  CanvasTexture,
  SRGBColorSpace,
  Color,
  Matrix4,
  Vector2,
  type InstancedMesh,
} from 'three'
import { tints } from './items'
import { BORDER, H, sites, W, toWorld } from './map'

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
  const rivet = ctx.createLinearGradient(cell - 6, 3, cell - 4, 7)
  rivet.addColorStop(0, '#54516480')
  rivet.addColorStop(0.4, '#79736c')
  rivet.addColorStop(0.63, '#ffefcf')
  rivet.addColorStop(1, '#e1b391')
  ctx.fillStyle = rivet
  ctx.beginPath()
  ctx.arc(cell - 5, 5, 1.12, 0, 2 * Math.PI)
  ctx.fill()
}

const ports = Object.values(sites).flatMap((site) => site.ports)
const bevel = [
  new Vector2(0.42, 0),
  new Vector2(0.406, 0.018),
  new Vector2(0.39, 0.022),
  new Vector2(0.318, 0.022),
  new Vector2(0.296, 0.014),
  new Vector2(0.29, 0),
]

function Sockets() {
  const rims = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = rims.current!
    const matrix = new Matrix4()
    const tint = new Color()
    ports.forEach(({ x, y, kind }, index) => {
      const [left, back] = toWorld(x, y)
      mesh.setMatrixAt(index, matrix.makeTranslation(left, 0, back))
      mesh.setColorAt(index, tint.set(tints[kind]))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [])
  return (
    <instancedMesh
      ref={rims}
      args={[undefined, undefined, ports.length]}
      receiveShadow
      raycast={() => {}}
    >
      <latheGeometry args={[bevel, 48]} />
      <meshStandardMaterial roughness={0.38} metalness={0.13} />
    </instancedMesh>
  )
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
  const border = ctx.createLinearGradient(0, 0, 0, canvas.height)
  border.addColorStop(0, '#10143892')
  border.addColorStop(0.12, '#2933580a')
  border.addColorStop(0.85, '#32235b00')
  border.addColorStop(1, '#30153d67')
  ctx.fillStyle = border
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const sun = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  sun.addColorStop(0, '#10214b4f')
  sun.addColorStop(0.28, '#ffc36826')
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
  const socket = ctx.createLinearGradient(0, -16, 0, 16)
  socket.addColorStop(0, '#192331ee')
  socket.addColorStop(0.43, '#20304087')
  socket.addColorStop(1, '#c1eeff36')
  for (const { x, y } of ports) {
    ctx.setTransform(1, 0, 0, 1, (x + 0.5) * cell, (y + 0.5) * cell)
    ctx.beginPath()
    ctx.arc(0, 0, 17, 0, Math.PI * 2)
    ctx.fillStyle = socket
    ctx.fill()
    ctx.strokeStyle = '#162a42de'
    ctx.lineWidth = 9
    ctx.stroke()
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
      <Sockets />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={grid} roughness={0.58} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, 0]}>
        <planeGeometry args={[80, 60]} />
        <meshStandardMaterial color="#789c8c" roughness={1} />
      </mesh>
    </>
  )
}
