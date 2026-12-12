'use client'

import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { Clay, Instanced, type Item } from '../marketdata/models/clay'
import type { View } from './projection'

function deskMap(
  width: number,
  depth: number,
  matWidth: number,
  matDepth: number,
  offset: number,
) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(72, 1536 / Math.max(width, depth))
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(depth * scale)
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  ctx.fillStyle = '#dca776'
  ctx.fillRect(0, 0, width, depth)
  const grain = Math.round(depth * 36)
  for (let i = 0; i < grain; i++) {
    const y = i / 36
    const x = width * (0.7 * Math.sin(i * 238.819) + 0.5)
    ctx.strokeStyle = i % 2 ? '#80452a22' : '#fffacb25'
    ctx.lineWidth = 0.01 + 0.014 * Math.abs(Math.sin(i))
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.bezierCurveTo(x + 2, y + 0.06, x + 3, y - 0.14, x + 6.5, y + 0.01)
    ctx.stroke()
  }
  for (let i = 1; i < depth; i += 2.7) {
    ctx.fillStyle = '#90484944'
    ctx.fillRect(0, i, width, 0.016)
    ctx.fillStyle = '#fff3b963'
    ctx.fillRect(0, i + 0.016, width, 0.02)
  }

  const x = width / 2,
    y = depth / 2 + offset
  ctx.save()
  ctx.translate(x, y)
  ctx.beginPath()
  ctx.roundRect(-matWidth / 2, -matDepth / 2, matWidth, matDepth, 0.24)
  ctx.fillStyle = '#559897'
  ctx.shadowColor = '#50241e87'
  ctx.shadowBlur = 6
  ctx.shadowOffsetY = 6
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.clip()
  ctx.fillStyle = '#fff6d83d'
  for (let i = -Math.floor(matWidth); i <= matWidth; i++) {
    ctx.fillRect(i / 2 - 0.007, -matDepth / 2, 0.014, matDepth)
  }
  for (let i = -Math.floor(matDepth); i <= matDepth; i++) {
    ctx.fillRect(-matWidth / 2, i / 2 - 0.007, matWidth, 0.014)
  }
  ctx.strokeStyle = '#e6fffda6'
  ctx.lineWidth = 0.02
  ctx.beginPath()
  ctx.roundRect(
    -matWidth / 2 + 0.11,
    -matDepth / 2 + 0.11,
    matWidth - 0.22,
    matDepth - 0.22,
    0.18,
  )
  ctx.stroke()
  ctx.fillStyle = '#e6fffdbb'
  for (let i = 0; i < (matWidth - 0.55) * 10; i++) {
    ctx.fillRect(
      0.28 - matWidth / 2 + i / 10,
      matDepth / 2 - 0.14,
      0.02,
      i % 5 ? -0.09 : -0.17,
    )
  }
  ctx.restore()

  const sun = ctx.createLinearGradient(0, 0, width, depth * 0.45)
  sun.addColorStop(0, '#fa9d2038')
  sun.addColorStop(0.3, '#ffe19e88')
  sun.addColorStop(0.6, '#ffc57833')
  sun.addColorStop(1, '#6f3b780d')
  ctx.fillStyle = sun
  ctx.fillRect(0, 0, width, depth)
  ctx.transform(1, 0, -0.44, 1, 0, 0)
  for (let i = 0; i < width * 1.5; i += 2.9) {
    const shade = ctx.createLinearGradient(i, 0, i + 0.55, 0)
    shade.addColorStop(0, '#48244800')
    shade.addColorStop(0.3, '#4824482b')
    shade.addColorStop(0.7, '#4824482b')
    shade.addColorStop(1, '#48244800')
    ctx.fillStyle = shade
    ctx.fillRect(i, 0, 0.55, depth)
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}

const leaves: Item[] = Array.from({ length: 20 }, (_, i) => {
  const a = i * 2.4
  const height = i / 20
  const r = 0.17 + 0.44 * height
  return {
    position: [Math.cos(a) * r, 0.78 + (1 - height) * 0.38, Math.sin(a) * r],
    rotation: [0.3 + height * 1.15, Math.PI / 2 - a, 0],
    scale: [0.35, 0.85, 0.2],
    color: ['#296b5f', '#58945c', '#75ae7e', '#7eb561'][i % 4],
  }
})

export function Desktop({ view }: { view: View }) {
  const { benchBack, benchFront, shelfZ, moleculeZ, safeDepth, safeWidth } =
    view.layout
  const width = view.span + 3
  const depth = benchFront - benchBack
  const centre = (benchFront + benchBack) / 2
  const matWidth = Math.min(safeWidth + 0.7, view.span - 0.25)
  const matDepth = safeDepth + 0.5
  const map = useMemo(
    () => deskMap(width, depth, matWidth, matDepth, moleculeZ - centre),
    [width, depth, matWidth, matDepth, moleculeZ, centre],
  )
  useEffect(() => () => map.dispose(), [map])
  return (
    <>
      <mesh
        position={[0, 0.003, centre]}
        rotation-x={-Math.PI / 2}
        receiveShadow
      >
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={map} roughness={0.82} />
      </mesh>
      {!view.narrow && (
        <group position={[view.span * 0.451, 0.35, shelfZ]}>
          <Clay
            shape="cylinder"
            color="#d86a43"
            size={[0.7, 0.56, 0.7]}
            position={[0, 0.28, 0]}
          />
          <Clay
            shape="cylinder"
            color="#fee6b5"
            size={[0.77, 0.13, 0.77]}
            position={[0, 0.51, 0]}
          />
          <Clay
            shape="cylinder"
            color="#59372f"
            size={[0.69, 0.04, 0.69]}
            position={[0, 0.58, 0]}
          />
          <Instanced items={leaves} shape="sphere" />
        </group>
      )}
    </>
  )
}
