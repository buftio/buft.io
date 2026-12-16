import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Triangle } from 'three'
import { stationery } from '../src/components/quantori/fold.ts'

test('the note starts flat, keeps its printed area and never stretches across a crease', () => {
  const { geo, fold } = stationery()
  const p = geo.attributes.position
  const point = (i) => new Vector3().fromBufferAttribute(p, i)
  let area = 0
  for (let i = 0; i < p.count; i += 3)
    area += new Triangle(point(i), point(i + 1), point(i + 2)).getArea()
  assert.ok(Math.abs(area - 0.6) < 1e-6)
  const distances = () =>
    Array.from({ length: p.count }, (_, i) =>
      point(i).distanceTo(point(i % 3 === 2 ? i - 2 : i + 1)),
    )
  const start = distances()
  for (let k = 1; k <= 60; k++) {
    fold(k / 60)
    distances().forEach((d, i) => assert.ok(Math.abs(d - start[i]) < 1e-6))
  }
  geo.computeBoundingBox()
  const bounds = geo.boundingBox.getSize(new Vector3())
  assert.ok(bounds.x > 0.99 && bounds.y > 0.43 && bounds.z > 0.06)
  fold(0)
  assert.deepEqual(distances(), start)
  geo.dispose()
})
