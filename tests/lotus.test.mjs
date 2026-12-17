import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  BoxGeometry,
  Float32BufferAttribute,
  Matrix4,
  SphereGeometry,
  Vector3,
} from 'three'
import { seedHead } from '../src/components/three/miniatures/seed-head.ts'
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

test('the flower fits an off-center foot and clears the moving part as it dips', () => {
  const desk = new BoxGeometry(1.04, 0.09, 0.59).translate(-0.08, 0.065, 0.17)
  const paint = new Float32Array(desk.attributes.position.count * 3).fill(1)
  desk.setAttribute('color', new Float32BufferAttribute(paint, 3))
  const ball = new SphereGeometry(0.145, 16, 12)
  const { head, offset, clearance } = seedHead(desk, ball)
  head.computeBoundingBox()
  const bounds = head.boundingBox
  assert(Math.abs(bounds.min.y - offset.y) < 1e-6)
  assert(Math.abs(offset.x + 0.08) < 1e-6)
  assert(Math.abs(offset.z - 0.17) < 1e-6)
  assert(
    bounds.min.y < desk.boundingBox.min.y &&
      bounds.max.y > desk.boundingBox.min.y,
  )
  for (const axis of ['x', 'z']) {
    assert(bounds.min[axis] < desk.boundingBox.min[axis])
    assert(bounds.max[axis] > desk.boundingBox.max[axis])
  }
  const high = new Matrix4().makeTranslation(offset.x, 0.93, offset.z)
  const rest = clearance(high)
  const corner = Math.hypot(0.52, 0.295)
  assert(rest > Math.atan2(corner, desk.boundingBox.min.y - offset.y))
  const low = new Matrix4().makeTranslation(
    offset.x + 0.78,
    offset.y + 0.35,
    offset.z,
  )
  const open = clearance(low)
  assert(open > rest)
  assert(0.35 * Math.sin(open) - 0.78 * Math.cos(open) >= 0.145)
  assert.equal(clearance(high), rest)
  head.dispose()
  desk.dispose()
  ball.dispose()
})
