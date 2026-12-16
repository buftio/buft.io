import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  createCourse,
  START,
  startBall,
  rail,
  LIP,
  jump,
  LOW,
  HIGH,
  INITIAL_LIFT,
  nextSetting,
} from '../src/components/sperasoft/course.ts'
import {
  BLUE,
  BOOT,
  BALL_RADIUS,
  STEP,
  CENTRE,
} from '../src/components/sperasoft/football.ts'
import { distance } from '../src/components/sperasoft/game.ts'
import { MAIN_TRACK, PASSER } from '../src/components/sperasoft/types.ts'
import { createMatch } from '../src/components/sperasoft/match.ts'

function trial(reduced = false) {
  const s = {
    jump: 'waiting',
    lift: INITIAL_LIFT,
    jumper: startBall,
    opened: 0,
    impact: 0,
    bell: 0,
    reduced,
  }
  const course = createCourse(
    () => s,
    () => s.opened++,
  )
  return { s, course }
}

test('the rail bends at the lip without changing the start or breaking the tangent', () => {
  for (let i = 0; i <= 95; i++) {
    const lift = LOW + i / 10
    assert.deepEqual(rail(START.x, lift), START)
    const exit = rail(LIP, lift)
    const { flight } = jump(lift)
    assert.deepEqual(flight(0), exit)
    const v = flight(0.0001)
    const track = (exit.y - rail(LIP - 0.001, lift).y) / 0.001
    assert.ok(Math.abs((v.y - exit.y) / (v.x - exit.x) - track) < 0.001)
  }
})

test('all ramp settings travel continuously, landing in the catch or feeding one gold ball into the railway', () => {
  for (let i = 0; i <= 95; i++) {
    const lift = LOW + i / 10
    const { s, course } = trial()
    course.release(lift)
    let prev = startBall,
      net = false,
      ring = false,
      frame = 0
    while (s.jump === 'rolling' && frame++ < 500) {
      course.advance(STEP)
      const p = s.jumper ?? MAIN_TRACK[0]
      assert.ok(distance(prev, p) < 1.2, 'discontinuity at ' + lift)
      prev = p
      net ||= s.impact > 0
      ring ||= s.bell > 0
      if (frame === 60) course.release(LOW)
    }
    const { goal } = jump(lift)
    assert.equal(net, !goal)
    assert.equal(ring, goal)
    assert.equal(s.jump, goal ? 'delivered' : 'waiting')
    assert.equal(s.missed, !goal)
    assert.deepEqual(s.jumper, goal ? null : startBall)
    course.advance(3)
    assert.equal(s.bell, 0)
    assert.equal(s.opened, Number(goal))
  }
})

test('cancellation restores the ramp and two taps work with reduced motion', () => {
  const { s, course } = trial(true)
  for (const [value, expected] of [
    [-80, LOW],
    [99, HIGH],
  ]) {
    course.adjust(value)
    assert.equal(s.lift, expected)
    course.reset(INITIAL_LIFT)
    assert.equal(s.jump, 'waiting')
    assert.equal(s.lift, INITIAL_LIFT)
  }
  course.release(nextSetting(s.lift))
  assert.equal(s.missed, true)
  assert.equal(s.opened, 0)
  course.release(nextSetting(s.lift))
  assert.equal(s.missed, false)
  assert.equal(s.jump, 'delivered')
  assert.equal(s.bell, 0)
  course.adjust(0)
  course.release(INITIAL_LIFT)
  course.advance(30)
  assert.equal(s.opened, 1)
})

test('kickoff keeps the delivered ball in contact and a goal gives the net time to catch it', () => {
  const s = { outcome: 'setup', football: PASSER, score: [0, 0], paused: false }
  const match = createMatch(() => s)
  match.toggle()
  assert.deepEqual(s.football, PASSER)
  assert.ok(Math.abs(distance(s.football, BLUE) - BALL_RADIUS - BOOT) < 0.001)
  match.step()
  assert.ok(s.football.y < PASSER.y)
  for (let i = 0; i < 60 * 120 && s.outcome === 'playing'; i++) match.step()
  assert.equal(s.outcome, 'goal')
  const spot = { ...s.goalAt }
  for (let i = 0; i < 16; i++) match.step()
  assert.equal(s.football.x, spot.x)
  assert.ok(distance(spot, s.football) > 1.4)
  assert.ok(distance(spot, s.football) < 2.1)
  match.pause()
  const paused = structuredClone(s)
  for (let i = 0; i < 60; i++) match.step()
  assert.deepEqual(s, paused)
  match.toggle()
  for (let i = 0; i < 130; i++) match.step()
  assert.equal(s.goalAt, null)
  assert.deepEqual(s.football, CENTRE)
})
