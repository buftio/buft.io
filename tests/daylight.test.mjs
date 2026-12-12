import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advanceSky, skyPosition } from '../src/components/three/daylight.ts'

test('the sun sets before the moon enters from above, leaving both resting views unchanged', () => {
  assert.deepEqual(skyPosition(0), { dusk: 0, height: 0, light: 1 })
  assert.deepEqual(skyPosition(1), { dusk: 1, height: 0, light: 1 })
  const setting = skyPosition(0.49)
  const rising = skyPosition(0.5)
  const center = 0.6825
  const radius = 0.128
  assert.ok(center + setting.height + radius < 0.58)
  assert.ok(center + rising.height - radius > 1)
  assert.equal(setting.light, 0)
  assert.equal(rising.light, 0)
  for (let i = 1; i <= 100; i++) {
    const prev = skyPosition((i - 1) / 100)
    const next = skyPosition(i / 100)
    assert.ok(next.dusk >= prev.dusk)
    if (i !== 50) assert.ok(next.height <= prev.height)
  }
})

test('reversing at any point retraces the same sky, including after a suspended frame', () => {
  for (const start of [0.1, 0.27, 0.5, 0.73, 0.95]) {
    const next = advanceSky(start, true, 1 / 60)
    assert.ok(next > start)
    assert.ok(Math.abs(advanceSky(next, false, 1 / 60) - start) < 1e-8)
  }
  assert.ok(advanceSky(0, true, 8) < 0.02)
  for (const fps of [24, 60, 120]) {
    let progress = 0
    for (const night of [true, false]) {
      for (let i = 0; i < 3.5 * fps; i++)
        progress = advanceSky(progress, night, 1 / fps)
      assert.equal(progress, Number(night))
    }
  }
})
