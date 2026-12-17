'use client'

import { useEffect, useMemo } from 'react'
import { CanvasTexture, PlaneGeometry, SRGBColorSpace } from 'three'
import { recipes } from './palette'
import { propPoses } from './prop-placement'
import {
  SHELF_DEPTH,
  SHELF_Y,
  TRASH,
  bottles,
  bottleX,
  type View,
} from './projection'

type Paint = CanvasRenderingContext2D

function pool(
  ctx: Paint,
  x: number,
  z: number,
  width: number,
  depth: number,
  color: string,
  core = 0,
) {
  ctx.save()
  ctx.translate(x, z)
  ctx.scale(width, depth)
  const shade = ctx.createRadialGradient(0, 0, core, 0, 0, 1)
  shade.addColorStop(0, color)
  shade.addColorStop(1, color.slice(0, 7) + '00')
  ctx.fillStyle = shade
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

function wood(ctx: Paint, width: number, depth: number) {
  ctx.fillStyle = '#c37d55'
  ctx.fillRect(0, 0, width, depth)
  for (let z = 1.2; z < depth; z += 2.3) {
    const bevel = ctx.createLinearGradient(0, z, 0, z + 2.3)
    bevel.addColorStop(0, '#ffe4aa99')
    bevel.addColorStop(0.018, '#ffd8a23b')
    bevel.addColorStop(0.8, '#71343f17')
    bevel.addColorStop(0.98, '#67293827')
    bevel.addColorStop(1, '#5c273987')
    ctx.fillStyle = bevel
    ctx.fillRect(0, z, width, 2.3)
  }
  for (let i = 0; i < depth * 24; i++) {
    const z = i / 24
    const x = width * (0.7 * Math.sin(i * 238.819) + 0.5)
    ctx.strokeStyle = i % 2 ? '#722a312d' : '#ffdf9e29'
    ctx.lineWidth = 0.012 + 0.022 * Math.abs(Math.sin(i))
    ctx.beginPath()
    ctx.moveTo(x, z)
    ctx.bezierCurveTo(x + 2, z + 0.14, x + 3, z - 0.22, x + 7, z + 0.03)
    ctx.stroke()
  }
  for (let i = 0; i < depth / 2.3; i++) {
    const x = width * (0.5 + 0.39 * Math.sin(11 * i))
    const z = 2.1 + i * 2.3
    pool(ctx, x, z, 0.36, 0.09, '#63253699')
    for (const r of [0.3, 0.52, 0.84]) {
      ctx.strokeStyle = '#71304052'
      ctx.lineWidth = 0.022
      ctx.beginPath()
      ctx.ellipse(x, z, r, 0.056 + r * 0.13, -0.045, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
}

function compass(ctx: Paint, w: number, d: number) {
  ctx.save()
  const r = Math.min(d * 0.39, w * 0.29)
  ctx.strokeStyle = '#bff9df63'
  ctx.lineWidth = 0.018
  ctx.beginPath()
  for (const size of [0.56, 0.96, 1]) {
    ctx.moveTo(size * r, 0)
    ctx.arc(0, 0, size * r, 0, Math.PI * 2)
  }
  for (let i = 0; i < 72; i++) {
    ctx.moveTo(r, 0)
    ctx.lineTo(r - (i % 6 ? 0.07 : 0.18), 0)
    ctx.rotate(Math.PI / 36)
  }
  ctx.stroke()
  ctx.setLineDash([0.12, 0.08])
  ctx.beginPath()
  ctx.moveTo(-w / 2 + 0.3, 0)
  ctx.lineTo(w / 2 - 0.3, 0)
  ctx.moveTo(0, -d / 2 + 0.24)
  ctx.lineTo(0, d / 2 - 0.24)
  ctx.stroke()
  ctx.restore()
}

function mat(ctx: Paint, w: number, d: number) {
  ctx.beginPath()
  ctx.roundRect(-w / 2, -d / 2, w, d, 0.28)
  const teal = ctx.createLinearGradient(-w / 2, -d / 2, w / 2, d / 2)
  teal.addColorStop(0, '#205768')
  teal.addColorStop(0.62, '#398d83')
  teal.addColorStop(1, '#285963')
  ctx.fillStyle = teal
  ctx.shadowColor = '#391933b3'
  ctx.shadowBlur = 8
  ctx.shadowOffsetY = 6
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.clip()
  ctx.strokeStyle = '#123747'
  ctx.lineWidth = 0.11
  ctx.stroke()
  ctx.fillStyle = '#cef6dc36'
  for (let i = -Math.floor(w); i <= w; i++) {
    ctx.fillRect(i / 2 - 0.007, -d / 2, 0.014, d)
  }
  for (let i = -Math.floor(d); i <= d; i++) {
    ctx.fillRect(-w / 2, i / 2 - 0.007, w, 0.014)
  }
  compass(ctx, w, d)
  ctx.strokeStyle = '#e6fffda6'
  ctx.lineWidth = 0.02
  ctx.beginPath()
  ctx.roundRect(-w / 2 + 0.12, -d / 2 + 0.12, w - 0.24, d - 0.24, 0.18)
  ctx.stroke()
  ctx.fillStyle = '#e6fffdbb'
  for (let i = 0; i < (d - 0.96) * 10; i++) {
    ctx.fillRect(
      -w / 2 + 0.14,
      0.48 - d / 2 + i / 10,
      i % 5 ? 0.09 : 0.17,
      0.02,
    )
  }
  for (let i = 0; i < (w - 0.96) * 10; i++) {
    ctx.fillRect(
      0.48 - w / 2 + i / 10,
      d / 2 - 0.14,
      0.02,
      i % 5 ? -0.09 : -0.17,
    )
  }
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      const a = x * (w / 2 - 0.26)
      const b = y * (d / 2 - 0.26)
      pool(ctx, a, b, 0.12, 0.12, '#12333d', 0.6)
      pool(ctx, a + 0.012, b - 0.012, 0.072, 0.072, '#ffe1a4', 0.65)
    }
  }
}

function shelf(ctx: Paint, view: View, width: number, front: number) {
  const half = SHELF_DEPTH / 2
  ctx.save()
  ctx.translate(width / 2, front - half)
  const trim = ctx.createLinearGradient(0, -half, 0, half + SHELF_Y)
  trim.addColorStop(0, '#653442')
  trim.addColorStop(0.06, '#d18a5f')
  trim.addColorStop(0.1, '#814044')
  trim.addColorStop(0.72, '#a95640')
  trim.addColorStop(0.78, '#ffb773')
  trim.addColorStop(0.82, '#8c4136')
  trim.addColorStop(0.89, '#623044')
  trim.addColorStop(0.91, '#e79650')
  trim.addColorStop(0.93, '#6d3634')
  trim.addColorStop(1, '#4b2037')
  ctx.fillStyle = trim
  ctx.fillRect(-width / 2, -half, width, SHELF_DEPTH + SHELF_Y)
  const contact = (x: number, radius: number) =>
    pool(ctx, x, 0, radius, radius, '#311432cd', 0.45)
  bottles.forEach((_, index) => {
    const x = bottleX(index, view)
    contact(x, 0.68)
    const tint = recipes[index].shoulder
    const cast = Math.tanh((x - view.span * 0.27) / 4)
    pool(ctx, x + cast * 0.44, 0.14, 0.83, 0.39, tint + '68', 0.21)
    ctx.save()
    ctx.translate(x + cast * 0.22, 0.16)
    ctx.scale(1, 0.75)
    ctx.lineCap = 'round'
    for (const [radius, thickness, alpha] of [
      [0.39, 0.12, '35'],
      [0.48, 0.027, 'bc'],
      [0.57, 0.018, '85'],
    ] as const) {
      ctx.lineWidth = thickness
      ctx.strokeStyle = tint + alpha
      ctx.beginPath()
      const start = cast < 0 ? Math.PI * 0.43 : Math.PI * 0.04
      ctx.arc(0, 0, radius, start, start + 1.21)
      ctx.stroke()
    }
    ctx.restore()
    ctx.lineWidth = 0.026
    ctx.strokeStyle = '#ffc882a6'
    ctx.beginPath()
    ctx.arc(x, 0, 0.56, 0, Math.PI * 2)
    ctx.stroke()
    for (const dx of [-0.42, 0.42]) {
      pool(ctx, x + dx, half + 0.135, 0.075, 0.075, '#542435', 0.7)
      pool(ctx, x + dx, half + 0.12, 0.052, 0.052, '#ffcf83', 0.55)
    }
  })
  if (!view.narrow) {
    contact(-view.span * 0.45, 0.55)
    contact(view.span * 0.45, 0.55)
  }
  ctx.restore()
  const shade = ctx.createLinearGradient(
    0,
    front + SHELF_Y,
    0,
    front + SHELF_Y + 0.58,
  )
  shade.addColorStop(0, '#391732c4')
  shade.addColorStop(0.35, '#59233f55')
  shade.addColorStop(1, '#59233f00')
  ctx.fillStyle = shade
  ctx.fillRect(0, front + SHELF_Y, width, 0.58)
}

function contacts(ctx: Paint, view: View) {
  const { dishes, dishRadius, trash, base } = view.layout
  for (const spot of [dishes.C, dishes.O, trash]) {
    const { x, z } = spot
    const r = spot === trash ? TRASH.radius : dishRadius
    pool(ctx, x - 0.07, z, r * 1.6, r * 1.5, '#30142fd9', 0.44)
  }
  const { pivot, yaw } = propPoses(view).laptop
  ctx.save()
  ctx.translate(pivot[0], pivot[2])
  ctx.rotate(-yaw)
  ctx.fillStyle = '#32163099'
  ctx.shadowColor = '#2c1034d9'
  ctx.shadowBlur = 13
  ctx.beginPath()
  ctx.roundRect(
    base.x - pivot[0] - base.w / 2,
    base.z - pivot[2] - base.d / 2,
    base.w,
    base.d,
    0.13,
  )
  ctx.fill()
  ctx.restore()
}

function worktop(view: View) {
  const {
    benchBack,
    benchFront,
    shelfZ,
    moleculeZ,
    moleculeX,
    safeDepth,
    safeWidth,
  } = view.layout
  const width = view.span + 3
  const depth = benchFront - benchBack + SHELF_Y
  const front = shelfZ + SHELF_DEPTH / 2 - benchBack
  const canvas = document.createElement('canvas')
  const scale = Math.min(72, 1536 / Math.max(width, depth))
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(depth * scale)
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / width, canvas.height / depth)
  wood(ctx, width, depth)
  ctx.save()
  ctx.translate(width / 2, SHELF_Y - benchBack)
  ctx.save()
  ctx.translate(moleculeX, moleculeZ)
  mat(ctx, Math.min(safeWidth + 0.7, view.span - 0.25), safeDepth + 0.5)
  ctx.restore()
  contacts(ctx, view)
  ctx.restore()
  shelf(ctx, view, width, front)
  const shade = ctx.createLinearGradient(0, 0, width, 0)
  shade.addColorStop(0, '#431c49a8')
  shade.addColorStop(0.5, '#5a225214')
  shade.addColorStop(0.83, '#ffe09119')
  shade.addColorStop(1, '#4b183873')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, width, depth)
  pool(
    ctx,
    width / 2 + view.span * 0.27,
    front - 0.2,
    view.span * 0.26,
    depth * 0.74,
    '#ffdb967b',
  )
  const falloff = ctx.createLinearGradient(0, 0, 0, depth)
  falloff.addColorStop(0, '#290e34b9')
  falloff.addColorStop(0.19, '#4215340f')
  falloff.addColorStop(0.68, '#34133100')
  falloff.addColorStop(1, '#311238b2')
  ctx.fillStyle = falloff
  ctx.fillRect(0, 0, width, depth)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace

  // Unwrap the shelf and desktop into one continuous strip, including the rounded lip.
  const back = front - SHELF_DEPTH
  const profile = [
    [0, 0, 0],
    [back, 0, back - 0.1],
    [back + 0.02, SHELF_Y - 0.06, back],
    [back + 0.08, SHELF_Y, back + 0.08],
    [front - 0.09, SHELF_Y, front - 0.09],
    [front - 0.025, SHELF_Y - 0.02, front - 0.025],
    [front, SHELF_Y - 0.08, front + 0.08],
    [front, 0.04, front + SHELF_Y - 0.04],
    [front, 0, front + SHELF_Y],
    [front + 0.04, 0, front + SHELF_Y + 0.04],
    [depth - SHELF_Y, 0, depth],
  ]
  const surface = new PlaneGeometry(width, 1, 1, profile.length - 1)
  const { position, uv } = surface.attributes
  profile.forEach(([z, y, v], i) => {
    for (const j of [2 * i, 2 * i + 1]) {
      position.setXYZ(j, position.getX(j), y + 0.003, benchBack + z)
      uv.setY(j, 1 - v / depth)
    }
  })
  surface.computeVertexNormals()
  return { surface, map }
}

export function Desktop({ view }: { view: View }) {
  const { surface, map } = useMemo(() => worktop(view), [view])
  useEffect(
    () => () => {
      surface.dispose()
      map.dispose()
    },
    [surface, map],
  )
  return (
    <mesh geometry={surface} receiveShadow>
      <meshStandardMaterial map={map} roughness={0.72} />
    </mesh>
  )
}
