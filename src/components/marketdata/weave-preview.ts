import { colorsFor, paintRug, type RugDesign } from './design'

// Keep both swatches off the loom. A new pick can interrupt a pass at any
// point without baking the little shuttle into the next pattern.
export function weavePreview(
  ctx: CanvasRenderingContext2D,
  previous: RugDesign,
  design: RugDesign,
) {
  const { width, height } = ctx.canvas
  function swatch(rug: RugDesign) {
    const cloth = document.createElement('canvas')
    cloth.width = width
    cloth.height = height
    paintRug(cloth.getContext('2d')!, rug, width, height)
    return cloth
  }
  const before = swatch(previous)
  const after = swatch(design)
  const colors = colorsFor(design)
  const start = performance.now()
  let next: number
  function weave(now: number) {
    const t = Math.max(0, (now - start) / 840)
    if (t >= 1) {
      ctx.drawImage(after, 0, 0)
      return
    }
    next = requestAnimationFrame(weave)
    const y = Math.floor(t * height)
    const x = width * (0.5 - 0.45 * Math.cos(t * Math.PI * 5))
    ctx.drawImage(before, 0, 0)
    if (y) ctx.drawImage(after, 0, 0, width, y, 0, 0, width, y)
    ctx.save()
    ctx.fillStyle = '#391831'
    ctx.fillRect(0, y, width, 15)
    for (let u = 2; u < width; u += 5) {
      ctx.fillStyle = u % 2 ? '#fee0a5' : '#c27b45'
      ctx.fillRect(u, y, 2, 14)
    }
    ctx.fillStyle = colors[1]
    ctx.fillRect(0, y - 2, width, 3)
    ctx.fillStyle = colors[3]
    ctx.fillRect(0, y + 1, width, 2)
    ctx.translate(x, y + 5)
    ctx.rotate(0.12 * Math.sin(t * Math.PI * 5))
    ctx.beginPath()
    ctx.ellipse(0, 2, 34, 11, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#2b0c28ac'
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(0, 0, 33, 10, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#a7373c'
    ctx.fill()
    ctx.strokeStyle = '#ffb777'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = colors[1]
    ctx.fillRect(-15, -6, 30, 12)
    ctx.fillStyle = '#fff4c294'
    for (let i = -13; i < 15; i += 4) ctx.fillRect(i, -5, 2, 8)
    ctx.restore()
  }
  next = requestAnimationFrame(weave)
  return () => cancelAnimationFrame(next)
}
