import { test } from 'node:test'
import { findPatch } from '../public/play/carving/guide.js'
import assert from 'node:assert/strict'
import {
  DONE_AT,
  carveStroke,
  createCarving,
  progress,
} from '../public/play/carving/carve.js'

const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}

// A player scribbling back and forth over the niche, sweeping top to bottom and back.
function secondsToReveal(W, H, speedFigures) {
  const c = createCarving(W, H)
  const rand = seeded(7)
  const { fig } = c
  const dt = 1 / 60
  const speed = speedFigures * fig.size
  const halfW = fig.size * 0.36
  const rows = 14
  let x = W / 2 - halfW
  let dir = 1
  let row = 0
  let rowDir = 1
  for (let frame = 1; frame < 60 * 120; frame++) {
    const ax = x
    const ay = fig.top + fig.size * (0.08 + (0.9 * row) / rows)
    x += dir * speed * dt
    if (x > W / 2 + halfW || x < W / 2 - halfW) {
      dir = -dir
      row += rowDir
      if (row === rows || row === 0) rowDir = -rowDir
    }
    const by = fig.top + fig.size * (0.08 + (0.9 * row) / rows)
    carveStroke(c, ax, ay, x, by, dt, rand)
    if (progress(c) >= DONE_AT) return frame * dt
  }
  return Infinity
}

test('a steady scribble reveals the shrine in about half a minute across grid sizes', (t) => {
  for (const [W, H] of [
    [400, 450],
    [480, 300],
    [195, 422],
  ]) {
    const seconds = secondsToReveal(W, H, 1.6)
    const timing = `${W}×${H}: ${seconds.toFixed(1)}s`
    assert.ok(seconds > 23 && seconds < 34, timing)
    t.diagnostic(timing)
  }
})

test('the chisel never cuts below the figure', () => {
  const c = createCarving(160, 200)
  for (let k = 0; k < 400; k++)
    carveStroke(c, 40, 30 + (k % 140), 120, 30 + (k % 140), 1 / 60)
  for (let i = 0; i < c.n; i++) assert.ok(c.cur[i] >= c.target[i] - 1e-6)
})

test('the glint points to remaining material inside the arch and never changes the carving', () => {
  const c = createCarving(160, 180)
  c.cur.set(c.target)
  for (let y = 100; y < 130; y++)
    for (let x = 85; x < 115; x++) {
      const i = y * c.W + x
      c.cur[i] = c.start[i]
    }
  for (let i = 0; i < c.n; i++) if (!c.zone[i]) c.cur[i] = c.start[i]
  const before = c.cur.slice()
  const point = findPatch(c, 10)
  assert(
    point && point.x >= 85 && point.x < 115 && point.y >= 100 && point.y < 130,
  )
  assert.deepEqual(c.cur, before)
  for (let i = 0; i < c.n; i++) if (c.zone[i]) c.cur[i] = c.target[i]
  assert.equal(findPatch(c, 10), null)
})
