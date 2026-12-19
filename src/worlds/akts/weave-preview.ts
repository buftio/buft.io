import {
  colorsFor,
  paintRug,
  type RugDesign,
} from '../../components/marketdata/design'

function swatch(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')!
}

function makeShuttle(color: string) {
  const c = swatch(92, 44)
  c.translate(46, 19)
  const wood = c.createLinearGradient(0, -14, 0, 14)
  wood.addColorStop(0, '#f7ac5e')
  wood.addColorStop(0.46, '#bc5335')
  wood.addColorStop(1, '#622539')
  c.beginPath()
  c.moveTo(-43, 0)
  c.bezierCurveTo(-28, -19, 28, -19, 43, 0)
  c.bezierCurveTo(28, 19, -28, 19, -43, 0)
  c.fillStyle = wood
  c.shadowColor = '#260921b5'
  c.shadowOffsetY = 5
  c.shadowBlur = 4
  c.fill()
  c.shadowColor = 'transparent'
  c.strokeStyle = '#ffdb99'
  c.lineWidth = 2
  c.stroke()
  c.beginPath()
  c.roundRect(-24, -9, 48, 18, 9)
  c.fillStyle = '#3f1624'
  c.fill()
  c.fillStyle = '#ffd584'
  c.fillRect(-23, -1, 46, 3)
  for (const side of [-1, 1]) {
    c.beginPath()
    c.arc(side * 32, 0, 2.7, 0, Math.PI * 2)
    c.fill()
    c.fillRect(side * 17 - 1, -8, 2, 16)
  }
  c.fillStyle = color
  c.fillRect(-16, -7, 32, 14)
  for (let x = -15; x < 16; x += 4) {
    c.fillStyle = '#fff1b680'
    c.fillRect(x, -7, 2, 11)
    c.fillStyle = '#39163163'
    c.fillRect(x, 4, 3, 3)
  }
  return c.canvas
}

export function weavePreview(ctx: CanvasRenderingContext2D, design: RugDesign) {
  const { width, height } = ctx.canvas
  const before = swatch(width, height)
  before.drawImage(ctx.canvas, 0, 0)
  const after = swatch(width, height)
  paintRug(after, design, width, height)
  const colors = colorsFor(design)
  const boat = makeShuttle(colors[1])
  const start = performance.now()
  let next = 0
  let hem = 0
  let edge = 0
  let across = 0
  let right = false

  // A quick second pick starts with the cloth as it is, without the shuttle.
  function pattern() {
    ctx.drawImage(before.canvas, 0, 0)
    if (hem) ctx.drawImage(after.canvas, 0, 0, width, hem, 0, 0, width, hem)
    const left = right ? 0 : across
    const span = right ? across : width - across
    if (span && edge > hem)
      ctx.drawImage(
        after.canvas,
        left,
        hem,
        span,
        edge - hem,
        left,
        hem,
        span,
        edge - hem,
      )
  }
  function weave(now: number) {
    const t = Math.max(0, (now - start) / 960)
    if (t >= 1) {
      ctx.drawImage(after.canvas, 0, 0)
      next = 0
      return
    }
    next = requestAnimationFrame(weave)
    const cycle = t * 5
    const pass = Math.floor(cycle)
    right = pass % 2 === 0
    const beat = cycle - pass
    const dx = Math.cos(beat * Math.PI) * (right ? -1 : 1)
    across = Math.round(width * (0.5 + dx * 0.5))
    const x = width * (0.5 + dx * 0.4)
    const y = Math.round(height * t)
    const shed = Math.sin(beat * Math.PI)
    hem = Math.max(0, Math.floor(y - 9 * shed))
    edge = Math.min(height, Math.ceil(y + 9 * shed))
    pattern()
    ctx.save()
    ctx.translate(0, y)
    ctx.fillStyle = '#341629bf'
    ctx.fillRect(0, -10, width, 29)
    for (let u = 2; u < width; u += 5) {
      const even = u % 2 === 0
      ctx.fillStyle = even ? '#fcdda0' : '#c48555'
      ctx.fillRect(u, -10, 2, 26)
    }
    const from = right ? 0 : width
    ctx.fillStyle = colors[1]
    ctx.fillRect(from, 0, x - from, 5)
    ctx.fillStyle = colors[3]
    ctx.fillRect(from, 0, x - from, 1.5)
    ctx.fillStyle = '#6f2931'
    ctx.fillRect(0, -14, width, 6)
    ctx.fillStyle = '#f8b367'
    ctx.fillRect(0, -14, width, 2)
    ctx.fillRect(0, 14, width, 2)
    ctx.translate(x, 1)
    ctx.rotate(shed * (right ? 0.14 : -0.14))
    ctx.drawImage(boat, -46, -19)
    ctx.restore()
  }
  next = requestAnimationFrame(weave)
  return () => {
    if (next) {
      cancelAnimationFrame(next)
      pattern()
    }
  }
}
