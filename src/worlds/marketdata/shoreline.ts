import { CanvasTexture, RepeatWrapping } from 'three'

export const observatoryU = 1210 / 2048
export const moonU = 773 / 2048

export function shoreline() {
  const art = document.createElement('canvas')
  const width = (art.width = 2048)
  const height = (art.height = 512)
  const ctx = art.getContext('2d')!
  let seed = 4132
  const pick = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const sky = ctx.createLinearGradient(0, height, 0, 0)
  sky.addColorStop(0, '#ee9676')
  sky.addColorStop(0.073, '#ad6882')
  sky.addColorStop(0.168, '#464275')
  sky.addColorStop(0.36, '#172958')
  sky.addColorStop(0.68, '#0d1739')
  sky.addColorStop(1, '#09112c')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  for (let i = 0; i < 960; i++) {
    const x = width * pick()
    const y = 468 * pick()
    const r = pick() ** 4 * 1.22 + 0.34
    ctx.fillStyle = pick() > 0.8 ? '#ffd2a4a3' : '#afe6ffbb'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    if (r > 1.47) {
      ctx.fillStyle = '#eaffff8d'
      ctx.fillRect(x - 0.35, y - 4, 0.7, 8)
      ctx.fillRect(x - 3, y - 0.45, 6, 0.9)
    }
  }
  function glow(x: number, y: number, r: number, stops: string[]) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r)
    stops.forEach((v, i) => gradient.addColorStop(i / (stops.length - 1), v))
    ctx.fillStyle = gradient
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const mx = width * moonU,
    my = 411
  glow(mx, my, 185, ['#ffcb9e99', '#f9a48e38', '#f88d7a00'])
  glow(mx, my, 55, ['#fffde1', '#ffd49f7a', '#ffb07800'])
  ctx.fillStyle = '#fff0cc'
  ctx.beginPath()
  ctx.arc(mx, my, 23.4, 0, 2 * Math.PI)
  ctx.fill()
  for (let i = 0; i < 49; i++) {
    const x = pick() * width
    const y = height - 26 - 105 * pick() ** 2
    const length = 18 + pick() * 218
    ctx.fillStyle = pick() > 0.7 ? '#ffc4ae36' : '#44346033'
    ctx.beginPath()
    ctx.ellipse(x, y, length / 2, 0.65 + pick() * 2.6, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  for (const [i, color] of ['#935e7f', '#644e77', '#333966'].entries()) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, height)
    for (let x = 0; x < width + 20; x += 15) {
      const a = (x / width) * Math.PI * 2
      const span =
        0.42 +
        0.14 * Math.sin(a * 13 + i) +
        0.28 * Math.cos(a * 6 + i) +
        0.19 * pick()
      ctx.lineTo(x, height - 10 - (59 - i * 15) * span)
    }
    ctx.lineTo(width, height)
    ctx.fill()
  }
  for (let i = 0; i < 307; i++) {
    const x = pick() * width
    const w = 3 + pick() * 12
    const h = 3 + pick() ** 2 * 17
    ctx.fillStyle = pick() < 0.6 ? '#182849' : '#232c56'
    ctx.fillRect(x, height - h, w, h)
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = pick() < 0.56 ? '#ffda97c0' : '#88bce599'
      ctx.fillRect(x + (w - 1.7) * pick(), height - h * pick(), 1.6, 1.1)
    }
    if (i % 7 === 0) glow(x, height - 3, 6, ['#fed38bd4', '#ffd28d00'])
  }
  const dome = observatoryU * width
  observatory(ctx, dome, height)
  glow(dome - 17, height - 11, 13, ['#ffca7588', '#ffac4a00'])
  glow(dome + 35, height - 62, 9, ['#9eeaff9c', '#88e8ff00'])
  const texture = new CanvasTexture(art)
  texture.wrapS = RepeatWrapping
  return texture
}

function observatory(g: CanvasRenderingContext2D, x: number, y: number) {
  g.save()
  g.translate(x, y)
  g.fillStyle = '#152541'
  g.fillRect(-39, -20, 78, 21)
  for (let i = -4; i <= 4; i++) {
    g.fillStyle = i % 2 ? '#fbba73' : '#f3dc98'
    g.fillRect(i * 7.75 - 2.7, -16, 5.4, 11.5)
  }
  const enamel = g.createLinearGradient(-37, 0, 37, 0)
  enamel.addColorStop(0, '#6c8598')
  enamel.addColorStop(0.3, '#344764')
  enamel.addColorStop(0.68, '#243a63')
  enamel.addColorStop(1, '#181e44')
  g.fillStyle = enamel
  g.beginPath()
  g.arc(0, -20, 36, Math.PI, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#9a9fba'
  g.lineWidth = 1.75
  g.beginPath()
  g.ellipse(0, -20, 21, 36, 0, Math.PI, 2 * Math.PI)
  g.stroke()
  g.fillStyle = '#f6c184'
  g.fillRect(-40, -23, 80, 3)
  g.fillStyle = '#233457'
  g.fillRect(-42, -20, 84, 2.1)
  g.translate(17, -49)
  g.rotate(-0.58)
  g.fillStyle = '#162141'
  g.fillRect(-7, -6, 32, 12)
  g.fillStyle = '#849dbf'
  g.fillRect(-7, -5, 32, 2.3)
  g.fillStyle = '#ffcc86'
  g.fillRect(-4, -6, 3, 12)
  g.fillRect(22, -7, 3.5, 14)
  g.restore()
}
