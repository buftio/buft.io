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

function lamplight() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const g = canvas.getContext('2d')!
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
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function Lamplight({ lit }: { lit: boolean }) {
  const texture = useMemo(() => lamplight(), [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={[2.38, 1.75, 2.17]} visible={lit}>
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
