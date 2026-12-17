import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import {
  loomSlot,
  loomPose,
  pickup,
  rollStart,
  head,
  apron,
  rugLength,
  bundleRadius,
} from '../src/components/marketdata/loom-motion.ts'
import {
  clothGeometry,
  shapeCloth,
} from '../src/components/marketdata/cloth.ts'
import { STAGGER } from '../src/components/marketdata/workshop-state.ts'

test('a queued rug starts with a clean loom and makes it to the truck even at the shortest spacing', () => {
  for (const gap of [STAGGER, 0.125, 0.2, 0.26]) {
    const queue = [
      { id: 'a', progress: Math.max(gap, pickup) },
      { id: 'b', progress: Math.max(0, pickup - gap) },
    ]
    const { rug, start } = loomSlot(queue)
    assert.equal(rug.id, 'b')
    assert.equal(loomPose(rug.progress, start).woven, 0)
    let previous = 0,
      changes = 0,
      lastSide = 1
    for (let i = 0; i <= 500; i++) {
      const { woven, crossing, sign, packing } = loomPose(
        start + ((rollStart - start) * i) / 500,
        start,
      )
      assert(woven >= previous)
      if (woven > previous && sign === lastSide) assert.equal(crossing, 1)
      if (packing > 0.5) assert.equal(crossing, 1)
      if (sign !== lastSide) changes++
      lastSide = sign
      previous = woven
    }
    assert(changes >= 5)
    assert.equal(previous, 1)
    assert.equal(loomPose(pickup, start).wound, 1)
  }
})

test('yarn spacing stays constant as the pattern comes off the roller, then curls into a full roll', () => {
  const shape = clothGeometry()
  const { position, uv } = shape.attributes
  const { widthSegments, heightSegments } = shape.parameters
  const hem = (i) => i * (widthSegments + 1) + widthSegments / 2
  const point = (i) => new Vector3().fromBufferAttribute(position, hem(i))
  for (const fraction of [0.075, 0.29, 0.56, 1]) {
    shapeCloth(shape, fraction, 0)
    assert(Math.abs(uv.getY(hem(0)) - fraction) < 1e-6)
    assert.equal(uv.getY(hem(heightSegments)), 0)
    for (let i = 1; i <= heightSegments; i++) {
      const printLength = rugLength * (uv.getY(hem(i - 1)) - uv.getY(hem(i)))
      assert(Math.abs(point(i).z - point(i - 1).z - printLength) < 1e-6)
    }
  }
  for (const amount of [0.1, 0.38, 0.72, 1]) {
    const { radius } = shapeCloth(shape, 1, amount)
    assert(radius <= bundleRadius + 1e-6)
    let length = 0
    for (let i = 1; i <= heightSegments; i++)
      length += point(i).distanceTo(point(i - 1))
    assert(Math.abs(length - rugLength) < 0.04)
  }
  const final = shapeCloth(shape, 1, 1)
  assert(Math.abs(final.radius - bundleRadius) < 1e-6)
  assert(Math.abs(final.y) < 1e-8)
  assert.equal(final.z + head, apron)
  shape.dispose()
})
