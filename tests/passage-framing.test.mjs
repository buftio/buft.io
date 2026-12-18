import assert from 'node:assert/strict'
import { test } from 'node:test'
import { frameShot } from '../src/components/paths/framing.ts'

test('a waterfront crossing fills the frame when following the boat or either pier', () => {
  for (const [w, h, top, height] of [
    [390, 844, 532, 215],
    [320, 568, 380, 178],
    [430, 932, 810, 237],
    [768, 1024, 640, 202],
    [1440, 900, 457, 374],
    [2560, 1160, 488, 640],
  ]) {
    for (const [x, y] of [
      [0.223, 0.39],
      [0.777, 0.39],
      [0.5, 0.65],
    ]) {
      const pivot = top + y * height
      const { scale, dx, dy } = frameShot(
        w,
        h,
        x,
        pivot / h,
        w < 760 ? 2.27 : 2.56,
        { top, height },
      )
      const left = dx + x * w * (1 - scale)
      const high = dy + pivot + (top - pivot) * scale
      assert(left <= 0.01 && left + w * scale >= w - 0.01)
      assert(high <= 0.01 && high + height * scale >= h - 0.01)
      assert(Math.abs(x * w + dx - w / 2) < 1)
      assert(Math.abs(pivot + dy - h / 2) <= h * 0.16)
    }
  }
})

test('an ordinary passage can aim at the edge without pulling the scene out of view', () => {
  const center = frameShot(1440, 900, 0.5, 0.5, 1.48)
  assert.deepEqual(center, { scale: 1.48, dx: 0, dy: 0 })
  const corner = frameShot(1440, 900, 1, 0, 1.48)
  assert.equal(Math.abs(corner.dx) + Math.abs(corner.dy), 0)
})
