import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

// The camera passes the rig on its way to the researchers. Bake the soft
// reflections of fixed lights into the floor and keep the real moving shadows.
function glaze() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 768
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / 22, canvas.height / 18)
  ctx.translate(11, 11)
  ctx.fillStyle = '#253862'
  ctx.fillRect(-11, -11, 22, 18)
  function glow(x: number, z: number, w: number, h: number, color: string) {
    ctx.save()
    ctx.translate(x, z)
    ctx.scale(w, h)
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    halo.addColorStop(0, color)
    halo.addColorStop(1, color.slice(0, 7) + '00')
    ctx.fillStyle = halo
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  glow(0, -9, 13, 9, '#875975ad')
  for (let i = -3; i <= 3; i++) {
    glow(i * 3, -11, 1.6, 8, '#ef987640')
    glow(i * 3 + 1.5, -11, 0.46, 8, '#081635ed')
    for (let j = 0; j < 4; j++) {
      const x = i * 3 + (j - 1.5) * 0.58
      glow(
        x,
        -10,
        0.14,
        3.4 + 1.8 * Math.sin(x * 4),
        j % 3 ? '#ffd9a751' : '#95c5f899',
      )
    }
  }
  ctx.save()
  ctx.translate(3.55, -10.91)
  ctx.transform(1, 0, -0.14, 1, 0, 0)
  for (const [offset, width, color] of [
    [0, 1.51, '#ffe1a7bd'],
    [-0.28, 0.17, '#fff9d385'],
    [0.43, 0.48, '#ffbe7d89'],
    [1.39, 0.18, '#091630ce'],
  ] as const)
    glow(offset, 3, width, 9.1, color)
  ctx.restore()
  glow(3.4, -7.5, 1.2, 5, '#ffc881ad')
  glow(-4.25, -5.74, 1.75, 4.6, '#ffa74db3')
  glow(-4.25, -6.2, 0.44, 4, '#ffdf7b90')
  glow(0, -4, 5.2, 5.2, '#2076a7')
  glow(-1.3, -1.1, 0.7, 1.8, '#86eaf56b')
  for (const [x, z] of [
    [-4.9, -3.6],
    [4.9, -4.4],
    [-5, -7.2],
    [-2.6, -8],
    [2.4, -7.6],
  ]) {
    glow(x, z, 1.85, 1.4, '#09112fdd')
  }
  for (let pass = 0; pass < 2; pass++) {
    ctx.lineWidth = 0.024
    ctx.strokeStyle = pass ? '#9bdcff48' : '#060d2f8f'
    ctx.beginPath()
    for (let f = -10.5; f <= 10.5; f += 1.5) {
      const seam = f + pass * 0.024
      ctx.moveTo(seam, -11)
      ctx.lineTo(seam, 7)
      ctx.moveTo(-11, seam)
      ctx.lineTo(11, seam)
    }
    ctx.stroke()
  }
  glow(0.12, -2.41, 1.67, 3.7, '#08143199')
  for (const x of [-1.18, -0.94, 0.28, 0.36, 0.93, 1.03, 1.29]) {
    const streak = 2.58 + 0.7 * Math.sin(10 * x)
    glow(x, -2.84, 0.084, streak, '#8ad7fa34')
    glow(x, -2.45, 0.14, streak * 0.47, '#ffc46832')
  }
  glow(0, -4, 2.24, 2.24, '#02061d')
  for (const [r, w, color] of [
    [2.36, 0.019, '#93edff55'],
    [2.31, 0.012, '#7fcbef77'],
    [1.98, 0.15, '#1d5379aa'],
    [1.83, 0.04, '#50a3c5'],
    [1.68, 0.22, '#0b2445'],
    [1.58, 0.095, '#febd51'],
  ] as const) {
    ctx.lineWidth = w
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.arc(0, -4, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 2
  map.repeat.set(80 / 22, 80 / 18)
  map.offset.set(-29 / 22, -33 / 18)
  return map
}

export function LabFloor() {
  const map = useMemo(() => glaze(), [])
  useEffect(() => () => map.dispose(), [map])
  return <meshStandardMaterial map={map} roughness={0.66} />
}
