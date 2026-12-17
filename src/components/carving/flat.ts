import { type Motion, type Table, type StudioView, cos, rackY } from './table'
import { type Block, type Tool, radius } from './block'
import { distance, trace } from './field'
import { type Pose, unit } from './pose'

const side = 290,
  span = 6.4

function instrument(ctx: CanvasRenderingContext2D, tool: Tool) {
  const fine = tool === 'chisel'
  ctx.fillStyle = '#31162291'
  ctx.fillRect(0.51, 0.02, 1.96, 0.22)
  const metal = ctx.createLinearGradient(0, -0.11, 0, 0.11)
  metal.addColorStop(0, '#d3e7eb')
  metal.addColorStop(0.32, '#f9e5bc')
  metal.addColorStop(0.46, '#aec9ce')
  metal.addColorStop(1, '#4a4d5d')
  ctx.fillStyle = metal
  ctx.fillRect(0.38, -0.116, 2.05, 0.232)
  ctx.beginPath()
  ctx.moveTo(0.65, -0.11)
  if (fine) {
    ctx.lineTo(0.035, -0.08)
    ctx.lineTo(0, 0)
    ctx.lineTo(0.035, 0.08)
  } else {
    ctx.lineTo(0.22, -0.27)
    ctx.bezierCurveTo(-0.092, -0.27, -0.092, 0.27, 0.22, 0.27)
  }
  ctx.lineTo(0.65, 0.11)
  ctx.closePath()
  ctx.fill()
  ctx.fillRect(2.31, -0.175, 0.16, 0.35)
  ctx.fillStyle = fine ? '#bb4a2d' : '#286663'
  ctx.fillRect(1, -0.166, 1.3, 0.332)
  ctx.fillStyle = '#ffffff47'
  for (let i = 0; i < 13; i++)
    ctx.fillRect(1.12 + i * 0.084, -0.166, 0.033, 0.324)
  ctx.fillStyle = '#f7bb65'
  for (const x of [1.01, 2.21]) ctx.fillRect(x, -0.189, 0.071, 0.378)
}

export function drawing(
  canvas: HTMLCanvasElement,
  table: Table,
  stone: Block,
  pose: Pose,
): StudioView {
  const ctx = canvas.getContext('2d')!
  const rock = document.createElement('canvas')
  rock.width = rock.height = side
  const brush = rock.getContext('2d')!
  const pixels = brush.createImageData(side, side)
  let version = -1,
    angle = -1
  function paint() {
    const data = pixels.data
    let left = 4,
      right = -4,
      up = 4,
      down = -4
    for (let i = 0; i < side * side; i++) {
      const u = (((i % side) + 0.5) / side - 0.5) * span
      const v = ((Math.floor(i / side) + 0.5) / side - 0.5) * span
      const hit = trace(stone.field, pose.origin(u, v / cos), pose.ray)
      if (!hit) {
        data[4 * i + 3] = 0
        continue
      }
      left = Math.min(left, u)
      right = Math.max(right, u)
      up = Math.min(up, v)
      down = Math.max(down, v)
      const n = pose.direction(hit.normal)
      const { x, y, z } = hit.point
      const cut = Math.min(1, Math.max(0, -distance(x, y, z) / 1.4))
      const vein =
        0.083 * x +
        0.162 * y +
        0.119 * z +
        Math.sin(0.07 * x + 0.11 * z) +
        0.43 * Math.sin(y * 0.41 + z * 0.13)
      const grain =
        Math.sin(vein) +
        0.54 *
          Math.cos(
            0.35 * y - 0.072 * x + 0.22 * z + 0.51 * Math.cos(z * 0.338),
          ) +
        0.21 * Math.sin(0.83 * x - y * 0.44 + z * 0.9)
      const line = Math.abs(Math.sin(vein * 0.5)) < 0.034 ? 56 : 0
      const shade = 56 * n.y - 31 * n.x + 9 * n.z
      const glow =
        shade +
        grain * 9 +
        4 * Math.cos(0.62 * x + 0.39 * z) +
        cut * (51 - 0.7 * Math.max(0, hit.distance - 74))
      data[4 * i] = 67 + glow + line
      data[4 * i + 1] = 106 + glow + line * 0.44
      data[4 * i + 2] = 109 + 0.86 * glow
      data[4 * i + 3] = 255
    }
    pose.bounds.set(left - 0.23, right + 0.23, up - 0.23, down + 0.23)
    brush.putImageData(pixels, 0, 0)
    version = stone.version
    angle = pose.version
  }
  function resize() {
    const dpr = Math.min(2, devicePixelRatio)
    canvas.width = table.width * dpr
    canvas.height = table.height * dpr
    ctx.scale(dpr, dpr)
  }
  function render(frame: Motion) {
    const { scale: s, middle, width: w, height: h } = table
    if (version !== stone.version || angle !== pose.version) paint()
    const floor = ctx.createLinearGradient(0, 0, w, h)
    floor.addColorStop(0, '#b96a3f')
    floor.addColorStop(0.4, '#633732')
    floor.addColorStop(1, '#200e1d')
    ctx.fillStyle = floor
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#290e1e77'
    for (let y = 0; y < h; y += s) ctx.fillRect(0, y, w, 3)
    ctx.save()
    ctx.translate(w / 2, middle)
    ctx.scale(s, s * cos)
    ctx.save()
    ctx.rotate(-0.09)
    ctx.fillStyle = '#242b46'
    ctx.fillRect(-3.87, -3.87, 7.74, 7.74)
    ctx.strokeStyle = '#a3653e'
    ctx.lineWidth = 0.024
    ctx.strokeRect(-3.76, -3.76, 7.52, 7.52)
    ctx.setLineDash([0.046, 0.046])
    ctx.strokeRect(-3.67, -3.67, 7.34, 7.34)
    ctx.restore()
    ctx.shadowColor = '#0d081ab5'
    ctx.shadowBlur = s * 0.12
    ctx.shadowOffsetY = s * 0.19
    ctx.beginPath()
    ctx.arc(0, 1.36, 2.83, 0, 2 * Math.PI)
    ctx.fillStyle = '#562d23'
    ctx.fill()
    ctx.strokeStyle = '#bc7943'
    ctx.lineWidth = 0.07
    ctx.stroke()
    ctx.shadowColor = 'transparent'
    for (let i = 0; i < 80; i++) {
      const angle = (Math.PI * i) / 40
      ctx.beginPath()
      const r = i % 5 ? 2.64 : 2.56
      ctx.moveTo(Math.sin(angle) * r, 1.36 + Math.cos(angle) * r)
      ctx.lineTo(Math.sin(angle) * 2.73, 1.36 + Math.cos(angle) * 2.73)
      ctx.lineWidth = 0.024
      ctx.stroke()
    }
    ctx.shadowColor = '#0d081ab5'
    ctx.scale(1, 1 / cos)
    ctx.drawImage(rock, -span / 2, -span / 2, span, span)
    ctx.shadowColor = 'transparent'
    ctx.restore()
    ctx.save()
    ctx.translate(w / 2, table.screen(0, table.rack, rackY).y)
    ctx.scale(s, s)
    ctx.fillStyle = '#391b22'
    ctx.fillRect(-table.rackWidth / 2, -0.56, table.rackWidth, 1.15)
    for (const tool of ['chisel', 'roundel'] as const) {
      ctx.save()
      ctx.scale(tool === 'chisel' ? -1 : 1, 1)
      ctx.strokeStyle =
        !frame.inspecting && tool === frame.tool ? '#ffcc80' : '#8d5542'
      ctx.lineWidth = 0.024
      ctx.strokeRect(0.046, -0.519, table.rackWidth / 2 - 0.1, 1.064)
      ctx.translate(0.39, -0.139)
      if (!frame.contact || tool !== frame.tool) instrument(ctx, tool)
      ctx.restore()
    }
    ctx.restore()
    if (frame.pointer) {
      const { x, y } = table.screen(frame.pointer.x, frame.pointer.z)
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(s, s)
      ctx.beginPath()
      ctx.arc(0, 0, unit * radius[frame.tool], 0, Math.PI * 2)
      ctx.lineWidth = 0.021
      ctx.strokeStyle = '#ffda9d'
      ctx.stroke()
      if (!frame.contact) {
        ctx.restore()
        return
      }
      ctx.rotate(frame.heading)
      ctx.scale(0.74, 1)
      instrument(ctx, frame.tool)
      ctx.restore()
    }
  }
  resize()
  return { render, resize, chips: () => {}, dispose: () => {} }
}
