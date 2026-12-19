import type { Motion, Table } from './table'

export function loupe(
  surface: HTMLCanvasElement,
  lens: HTMLCanvasElement,
  table: Table,
) {
  const ctx = lens.getContext('2d')!
  const size = lens.width
  let lower = false
  return (frame: Motion, show: boolean) => {
    const p = frame.pointer
    if (!show || !p) {
      frame.lens = null
      lens.hidden = true
      lower = false
      return
    }
    const { x, y } = table.screen(p.x, p.z)
    const scale = surface.width / table.width
    const diameter = table.height <= 500 ? 98 : 136
    const offset = diameter * 0.5 + 57
    if (y < offset + 0.5 * diameter + 2) lower = true
    else if (y > offset + 0.5 * diameter + 48) lower = false
    const left = Math.max(
      8,
      Math.min(table.width - diameter - 8, x - diameter / 2),
    )
    const top = Math.max(
      7,
      Math.min(
        table.height - diameter - 7,
        y + (lower ? offset : -offset) - diameter * 0.5,
      ),
    )
    const windowSize = (diameter * scale) / 2.2
    frame.lens = {
      left,
      top,
      size: diameter,
      width: Math.max(0.85, diameter / (2.27 * table.scale)),
    }
    lens.hidden = false
    lens.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)'
    ctx.clearRect(0, 0, size, size)
    if (surface.hasAttribute('data-flat'))
      ctx.drawImage(
        surface,
        x * scale - windowSize / 2,
        y * scale - windowSize / 2,
        windowSize,
        windowSize,
        0,
        0,
        size,
        size,
      )
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, 7, 0, Math.PI * 2)
    ctx.lineWidth = 4
    ctx.strokeStyle = '#2f1a24a9'
    ctx.stroke()
    ctx.lineWidth = 2
    ctx.strokeStyle = '#fff2ce'
    ctx.stroke()
  }
}
