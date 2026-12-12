import { FRAME, layoutFigure, shrineAt } from './shrine.js'

export const DONE_AT = 0.93

const hash = (x, y) => {
  let h = (x * 374761393 + y * 668265263) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

const valueNoise = (x, y) => {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy)
  const b = hash(ix + 1, iy)
  const c = hash(ix, iy + 1)
  const d = hash(ix + 1, iy + 1)
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}

const fbm = (x, y) =>
  valueNoise(x, y) * 0.55 + valueNoise(x * 2.1, y * 2.1) * 0.3 + valueNoise(x * 4.3, y * 4.3) * 0.15

export function createCarving(W, H, seed = 1) {
  const n = W * H
  const cur = new Float32Array(n)
  const start = new Float32Array(n)
  const target = new Float32Array(n)
  const grain = new Float32Array(n)
  const zone = new Uint8Array(n)
  const fig = layoutFigure(W, H)
  const scale = 6 / fig.size
  const ox = seed * 97.3
  let zoneTotal = 0

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      const fx = (x - W / 2) / fig.size
      const fy = (y - fig.top) / fig.size
      const s = shrineAt(fx, fy)
      const big = fbm(x * scale + ox, y * scale)
      const facet = Math.abs(valueNoise(x * scale * 0.6 + ox, y * scale * 0.6 + 40) - 0.5)
      start[i] = 1 + 0.07 * big - 0.05 * facet
      target[i] = s.zone ? s.h : FRAME + 0.015 * big
      grain[i] = hash(x + seed * 7919, y)
      zone[i] = s.zone ? 1 : 0
      if (s.zone) zoneTotal += start[i] - target[i]
      cur[i] = start[i]
    }
  }

  return { W, H, n, cur, start, target, grain, zone, fig, zoneTotal, removed: 0, seed }
}

export function progress(c) {
  return Math.min(1, c.removed / c.zoneTotal)
}

// One chisel bite. Returns material removed (height units × cells) for particles and sound.
export function stamp(c, px, py, radius, amount, rand = Math.random) {
  const { W, H, cur, target, zone, grain } = c
  const r2 = radius * radius
  const x0 = Math.max(0, Math.floor(px - radius))
  const x1 = Math.min(W - 1, Math.ceil(px + radius))
  const y0 = Math.max(0, Math.floor(py - radius))
  const y1 = Math.min(H - 1, Math.ceil(py + radius))
  const bite = 0.6 + rand() * 0.8
  const chipX = px + (rand() - 0.5) * radius
  const chipY = py + (rand() - 0.5) * radius
  let removed = 0
  let shrineRemoved = 0
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d2 = (x - px) ** 2 + (y - py) ** 2
      if (d2 > r2) continue
      const i = y * W + x
      const left = cur[i] - target[i]
      if (left <= 0) continue
      const f = (1 - d2 / r2) ** 2
      const chip = (x - chipX) ** 2 + (y - chipY) ** 2 < r2 * 0.18 ? 1.8 : 1
      const pit = 0.55 + grain[i] * 0.9
      const finish = left < 0.04 ? 1.6 : 1
      const take = Math.min(left, amount * f * bite * chip * pit * finish)
      cur[i] -= take
      removed += take
      if (zone[i]) shrineRemoved += take
    }
  }
  c.removed += shrineRemoved
  return removed
}

// Eases every cell toward its finished shape; used for the completion polish.
export function settle(c, k) {
  const { cur, target, zone } = c
  let removed = 0
  for (let i = 0; i < c.n; i++) {
    const left = cur[i] - target[i]
    if (left <= 0) continue
    const take = zone[i] ? left * k : left * k * 0.15
    cur[i] -= take
    if (zone[i]) removed += take
  }
  c.removed += removed
}

export const toolRadius = (c) => Math.max(4, c.fig.size * 0.065)

// Carves along a pointer segment in grid cells. Moving bites more than holding still.
export function carveStroke(c, ax, ay, bx, by, dt, rand = Math.random) {
  const r = toolRadius(c)
  const dist = Math.hypot(bx - ax, by - ay)
  const spacing = r * 0.3
  const steps = Math.max(1, Math.ceil(dist / spacing))
  const perStep = 0.055 * Math.min(1, dist / spacing / steps) + 0.55 * dt / steps
  const hits = []
  for (let s = 1; s <= steps; s++) {
    const t = s / steps
    const x = ax + (bx - ax) * t
    const y = ay + (by - ay) * t
    const removed = stamp(c, x, y, r, perStep, rand)
    if (removed > 0) hits.push({ x, y, removed })
  }
  return hits
}
