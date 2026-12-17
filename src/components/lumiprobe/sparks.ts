import { recipes } from './palette'
import {
  BEAD_Y,
  SHELF_DEPTH,
  SHELF_Y,
  capPoint,
  project,
  type Fit,
  type View,
} from './projection'
import { ARRIVAL, bottleTime, RIPPLE } from './reaction-timing'
import type { Celebration } from './use-lab'

type Paint = CanvasRenderingContext2D
type Spot = { left: number; top: number }

const cream = '#fff9d5'
const gold = '#ffce59'

function glint(ctx: Paint, x: number, y: number, size: number, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, -1.3)
  ctx.quadraticCurveTo(0.1, -0.13, 1, 0)
  ctx.quadraticCurveTo(0.1, 0.13, 0, 1.3)
  ctx.quadraticCurveTo(-0.1, 0.13, -1, 0)
  ctx.quadraticCurveTo(-0.1, -0.13, 0, -1.3)
  ctx.fill()
  ctx.restore()
}

function halo(ctx: Paint, at: Spot, r: number, color: string) {
  const { left: x, top: y } = at
  const light = ctx.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, cream)
  light.addColorStop(0.24, color + 'a0')
  light.addColorStop(1, color + '00')
  ctx.fillStyle = light
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
}

function burst(
  ctx: Paint,
  at: Spot,
  radius: number,
  t: number,
  task: number,
  cap = false,
) {
  if (t < 0 || t >= 1) return
  const color = recipes[task].shoulder
  const finale = !cap && task === recipes.length - 1
  const count = cap ? 13 : finale ? 48 : 31
  const scale = Math.min(1.18, radius / (cap ? 47 : 136))
  ctx.globalAlpha = Math.max(0, 1 - 3 * t) * 0.77
  halo(ctx, at, radius * (cap ? 1.2 : 0.83), color)
  for (let i = 0; i < count; i++) {
    const f = (i * 0.618) % 1
    const age = (t - f * 0.13) / (0.68 + ((i * 13) % 9) * 0.022)
    if (age < 0 || age > 1) continue
    const a = i * 2.4 + task * 0.83
    const speed = 0.59 + ((i * 17) % 11) * 0.05
    const reach = speed * (0.18 + 1.32 * (1 - (1 - age) ** 3))
    const x = at.left + radius * Math.cos(a) * reach
    const vy = cap ? Math.sin(a) * 0.33 : Math.sin(a) * 0.56 - 0.3
    const y = at.top + radius * (vy * reach + 0.81 * age * age)
    const size =
      scale * (0.76 + f * 0.65) * Math.min(1, age * 14, 3.4 * (1 - age))
    const hue = finale ? recipes[i % recipes.length].shoulder : color
    ctx.globalAlpha = Math.min(1, (1 - age) * 3.4)
    if (i % 3 === 0) {
      glint(ctx, x, y, size * (cap ? 5 : 9), i % 2 ? gold : cream)
    } else {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(a + age * (i % 2 ? 5 : -7))
      ctx.scale(size * (cap ? 0.6 : 1), size * (cap ? 0.6 : 1))
      ctx.fillStyle = i % 4 ? hue : gold
      if (i % 3 === 1) {
        ctx.beginPath()
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = cream
        ctx.beginPath()
        ctx.arc(-1, -1.1, 1.2, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.scale(0.2 + Math.abs(Math.cos(age * 9 + a)), 1)
        ctx.fillRect(-2.6, -5.4, 5.2, 10.8)
        ctx.fillStyle = cream
        ctx.fillRect(-2.6, -5.4, 1, 10.8)
      }
      ctx.restore()
    }
  }
  ctx.globalAlpha = 1
}

function trail(
  ctx: Paint,
  from: Spot,
  to: Spot,
  t: number,
  view: View,
  color: string,
) {
  if (t < 0 || t > 1.28) return
  const unit = Math.min(75, view.unit)
  const edge = project(
    [0, SHELF_Y, view.layout.shelfZ + SHELF_DEPTH / 2],
    view,
  ).top
  const point = (u: number) => {
    const dx = to.left - from.left
    if (view.narrow) {
      const slide = Math.max(0, (u - 0.5) * 2)
      const rise = Math.max(0, 1 - u / 0.68)
      const finish = Math.max(0, (u - 0.68) / 0.32)
      return {
        left: from.left + dx * slide * slide * (3 - 2 * slide),
        top:
          edge +
          (from.top - edge) * rise ** 1.55 +
          (to.top - edge) * finish * finish,
      }
    }
    const v = 1 - u
    return {
      left:
        from.left +
        dx * u * u * (1 + 2 * v) +
        (Math.abs(dx) < unit ? unit * 2 * u * v : 0),
      top: from.top * v * v + (edge + unit * 0.72) * 2 * u * v + to.top * u * u,
    }
  }
  for (let i = 23; i >= 0; i--) {
    const u = t - i * 0.012
    if (u < 0 || u > 1) continue
    const { left, top } = point(u)
    const tail = 1 - i / 24
    ctx.globalAlpha = tail * tail
    ctx.fillStyle = i % 4 === 0 ? color : cream
    ctx.beginPath()
    ctx.arc(left, top, tail * unit * 0.06, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  if (t < 1) {
    const at = point(t)
    halo(ctx, at, unit * 0.53, color)
    glint(ctx, at.left, at.top, unit * 0.26, '#fff')
  }
}

export function playSparks(
  canvas: HTMLCanvasElement,
  event: NonNullable<Celebration>,
  view: View,
  fit: Fit,
) {
  const { started, task } = event
  const { moleculeX, moleculeZ } = view.layout
  const end = ARRIVAL + (task === recipes.length - 1 ? task * RIPPLE : 0) + 610
  const ctx = canvas.getContext('2d')
  if (!ctx || performance.now() - started >= end) return
  const from = project([moleculeX, BEAD_Y * fit.scale, moleculeZ], view)
  const caps = recipes.map((_, i) => ({
    at: capPoint(i, view),
    start: bottleTime(event, i),
  }))
  const r = Math.min(164, view.unit * 2.16, view.width * 0.29)
  const dpr = Math.min(
    1.5,
    devicePixelRatio,
    2048 / Math.max(view.width, view.height),
  )
  canvas.width = Math.ceil(view.width * dpr)
  canvas.height = Math.ceil(view.height * dpr)
  ctx.scale(dpr, dpr)
  let frame = 0
  const stop = () => {
    cancelAnimationFrame(frame)
    canvas.width = canvas.height = 0
  }
  const animate = () => {
    const now = performance.now()
    const t = now - started
    if (t >= end) return stop()
    ctx.clearRect(0, 0, view.width, view.height)
    burst(ctx, from, r, t / 1040, task)
    trail(
      ctx,
      from,
      caps[task].at,
      (t - 160) / (ARRIVAL - 160),
      view,
      recipes[task].shoulder,
    )
    caps.forEach(({ start, at }, index) => {
      if (start !== null)
        burst(
          ctx,
          at,
          Math.min(58, view.unit * 0.78),
          (now - start) / 610,
          index,
          true,
        )
    })
    frame = requestAnimationFrame(animate)
  }
  animate()
  return stop
}
