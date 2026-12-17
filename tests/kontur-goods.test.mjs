import assert from 'node:assert/strict'
import test from 'node:test'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { roundedCube } from '../src/components/three/triangle-index.ts'
import {
  itemGeometry,
  itemHeight,
} from '../src/components/kontur/models/items.ts'

test('sharing clay vertices keeps the original triangles, shading and texture coordinates', () => {
  for (const radius of [0.06, 0.08]) {
    const original = new RoundedBoxGeometry(1, 1, 1, 1, radius)
    const packed = roundedCube(radius)
    assert(
      packed.attributes.position.count < original.attributes.position.count / 2,
    )
    const result = packed.toNonIndexed()
    for (const [name, attribute] of Object.entries(original.attributes)) {
      assert.deepEqual(result.attributes[name].array, attribute.array, name)
    }
  }
})

test('every conveyor good shares its vertices and sits on the belt at its advertised height', () => {
  for (const [kind, height] of Object.entries(itemHeight)) {
    const mesh = itemGeometry(kind)
    const { position, color, normal } = mesh.attributes
    assert.equal(position.count, normal.count, kind)
    assert.equal(position.count, color.count, kind)
    assert.ok(mesh.index.count > position.count, kind)
    assert.equal(mesh.index.count % 3, 0, kind)
    assert.ok(
      mesh.index.array.every((v) => v < position.count),
      kind,
    )
    assert.ok(Math.abs(mesh.boundingBox.min.y) < 1e-6, kind)
    assert.ok(Math.abs(mesh.boundingBox.max.y - height) < 1e-6, kind)
  }
})
