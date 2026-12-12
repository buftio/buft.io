import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import {
  petalGeometry,
  petalTilt,
} from '../src/components/three/lotus-geometry.ts'

test('inner and outer petals meet the lake at the base and stay above it throughout a bloom', () => {
  const geometry = petalGeometry()
  const positions = geometry.getAttribute('position')
  const axis = new Vector3(1, 0, 0)
  const vertex = new Vector3()
  for (const outer of [false, true]) {
    for (const bloom of [0, 0.65, 0.84, 1]) {
      const tilt = petalTilt(outer, bloom)
      for (let i = 0; i < positions.count; i++) {
        vertex.fromBufferAttribute(positions, i).applyAxisAngle(axis, tilt)
        if (positions.getY(i) === 0) assert.equal(vertex.length(), 0)
        else
          assert.ok(
            vertex.y > 0,
            `petal crosses water at vertex ${i}, outer=${outer}, bloom=${bloom}`,
          )
      }
    }
  }
  geometry.dispose()
})
