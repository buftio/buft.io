import { test } from 'node:test'
import assert from 'node:assert/strict'
import { projectAngle, projects } from '../src/lib/projects.ts'
import {
  advanceOrbit,
  advanceRail,
} from '../src/components/three/rail-motion.ts'

test('a neighboring project responds promptly and settles with only a small bounce', () => {
  const motion = { position: 0, velocity: 0 }
  let peak = 0
  for (let frame = 1; frame <= 60; frame++) {
    advanceRail(motion, 1, 1 / 60)
    peak = Math.max(peak, motion.position)
    if (frame === 6) assert.ok(motion.position > 0.5)
    if (frame >= 24) assert.ok(Math.abs(motion.position - 1) < 0.01)
  }
  assert.ok(peak > 1 && peak < 1.03)
  assert.equal(motion.position, 1)
  assert.equal(motion.velocity, 0)
})

test('long jumps keep a bounded speed and settle across frame rates', () => {
  for (const fps of [15, 30, 60, 144]) {
    const motion = { position: -1, velocity: 0 }
    for (const target of [8, -1]) {
      for (let frame = 0; frame < fps * 3; frame++) {
        const before = motion.position
        advanceRail(motion, target, 1 / fps)
        assert.ok(Math.abs(motion.position - before) * fps <= 6.501)
      }
      assert.equal(motion.position, target)
      assert.equal(motion.velocity, 0)
    }
  }
})

test('a reversal and a delayed frame cannot leave the camera drifting', () => {
  const motion = { position: 0, velocity: 0 }
  for (let frame = 0; frame < 6; frame++) advanceRail(motion, 8, 1 / 60)
  const before = motion.position
  advanceRail(motion, -1, 10)
  assert.ok(Math.abs(motion.position - before) <= 0.651)
  for (let frame = 0; frame < 120; frame++) advanceRail(motion, -1, 1 / 60)
  assert.equal(motion.position, -1)
  assert.equal(motion.velocity, 0)
})

test('direct project jumps travel along the short arc and land on the exact project', () => {
  for (let from = -1; from < projects.length; from++) {
    for (let to = -1; to < projects.length; to++) {
      const motion = { position: from, velocity: 0 }
      const angle = projectAngle(to - from)
      const arc = Math.atan2(Math.sin(angle), Math.cos(angle))
      let travel = 0
      for (let frame = 0; frame < 100; frame++) {
        const before = motion.position
        advanceOrbit(motion, to, 1 / 60, projectAngle(1))
        const step = projectAngle(motion.position - before)
        const rotation = Math.atan2(Math.sin(step), Math.cos(step))
        if (frame === 0) assert.equal(Math.sign(rotation), Math.sign(arc))
        assert.ok(Math.abs(rotation) <= projectAngle(6.501 / 60))
        travel += Math.abs(rotation)
      }
      assert.ok(travel <= Math.abs(arc) + 0.05)
      assert.equal(motion.position, to)
      assert.equal(motion.velocity, 0)
    }
  }
})
