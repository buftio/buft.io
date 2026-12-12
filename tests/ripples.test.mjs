import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Ripples } from '../src/components/three/ripples.ts'

test('later taps preserve older wavefronts until each fades out', () => {
  const lake = new Ripples()
  lake.add(-2, 1)
  lake.advance(0.8)
  const first = lake.waves.slice(0, 4)
  lake.add(1, 2)
  assert.deepEqual(lake.waves.slice(0, 4), first)
  lake.advance(0.5)
  assert.equal(lake.count, 2)
  assert.ok(lake.waves[2] > first[2])
  assert.ok(lake.waves[3] < first[3])
  assert.ok(lake.waves[2] > lake.waves[6])
  lake.advance(1.6)
  assert.equal(lake.count, 1)
  assert.deepEqual([...lake.waves.slice(0, 2)], [1, 2])
  lake.advance(0.8)
  assert.equal(lake.count, 0)
})

test('the lake and reflections share the same waves and skip idle uploads', () => {
  const lake = new Ripples()
  const layers = [lake.uniforms(), lake.uniforms(), lake.uniforms()]
  for (let i = 0; i < 24; i++) {
    lake.add(i, -i)
    lake.advance(0.05)
  }
  for (const layer of layers) {
    lake.sync(layer)
    assert.equal(layer.rippleCount.value, 24)
    assert.equal(layer.ripples.needsUpdate, true)
    assert.equal(layer.ripples.value, lake.waves)
  }
  lake.advance(3)
  for (const layer of layers) {
    lake.sync(layer)
    assert.equal(layer.rippleCount.value, 0)
    assert.equal(layer.ripples.needsUpdate, false)
  }
})

test('wave speed and attenuation stay consistent across frame rates', () => {
  for (const fps of [24, 60, 120]) {
    const lake = new Ripples()
    lake.add(0, 0)
    for (let i = 0; i < fps; i++) lake.advance(1 / fps)
    assert.ok(Math.abs(lake.waves[2] - 1.74) < 0.00001)
    assert.ok(Math.abs(lake.waves[3] - 1 / Math.sqrt(4.48)) < 0.00001)
  }
})
