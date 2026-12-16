import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

function pool(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
) {
  g.save()
  g.translate(x, y)
  g.scale(width, height)
  const gradient = g.createRadialGradient(0, 0, 0, 0, 0, 1)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, '#ff9e3a00')
  g.fillStyle = gradient
  g.fillRect(-1, -1, 2, 2)
  g.restore()
}

function lamplight(lit: boolean, hour: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const g = canvas.getContext('2d')!
  if (lit) {
    const beam = g.createLinearGradient(320, 100, 265, 229)
    beam.addColorStop(0, '#fff1a49a')
    beam.addColorStop(0.8, '#ffbf5723')
    beam.addColorStop(1, '#ffcf8100')
    g.fillStyle = beam
    g.beginPath()
    g.moveTo(274, 80)
    g.lineTo(359, 121)
    g.lineTo(357, 222)
    g.lineTo(150, 213)
    g.fill()
    pool(g, 314, 110, 95, 83, '#ffda69b0')
    pool(g, 315, 107, 31, 28, '#fffcd3f7')
    pool(g, 260, 213, 145, 34, '#ffb63f77')
    for (let i = 0; i < 24; i++) {
      const x = 244 + ((i * 57) % 98)
      const y = 124 + ((i * 23) % 73)
      g.fillStyle = '#fff4b7bb'
      g.beginPath()
      g.arc(x, y, 0.5 + (i % 4) * 0.22, 0, Math.PI * 2)
      g.fill()
    }
  }
  if (hour < 3) {
    g.translate(114 + hour * 11.52, 169 + hour * 5.02)
    const plume = g.createLinearGradient(0, 0, 0, -90)
    plume.addColorStop(0, '#ffedd231')
    plume.addColorStop(0.37, '#fff4cdc2')
    plume.addColorStop(1, '#fffeda00')
    g.strokeStyle = plume
    g.lineCap = 'round'
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = 0.72 - hour * 0.2
      g.lineWidth = 3.7 - i
      g.beginPath()
      g.moveTo(-12 + i * 11, 0)
      g.bezierCurveTo(-25 + i * 11, -29, 26 + i * 4, -32, 4 + i * 9, -56)
      g.quadraticCurveTo(-12 + i * 8, -74, 18, -91)
      g.stroke()
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function Lamplight({ lit, hour }: { lit: boolean; hour: number }) {
  const coffeeAge = Math.min(hour, 3)
  const texture = useMemo(() => lamplight(lit, coffeeAge), [lit, coffeeAge])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={[2.38, 1.75, 2.17]} visible={lit || hour < 3}>
      <planeGeometry args={[4, 2]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}
