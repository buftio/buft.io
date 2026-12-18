import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  BLUE,
  CENTRE,
  RED,
  STEP,
  BOOT,
  BALL_RADIUS,
  FIELD,
  GOAL_HALF,
  advance,
  slide,
  strike,
  rebound,
} from '../src/components/sperasoft/football.ts'
import { createMatch, TO_WIN } from '../src/components/sperasoft/match.ts'

import { landingHeight } from '../src/components/paths/ball.ts'

test('the kick out of the café lands on the pitch and loses height twice', () => {
  const samples = Array.from({ length: 1001 }, (_, n) =>
    landingHeight(n / 1000),
  )
  assert.equal(samples[0], 1)
  for (const index of [550, 860, 1000]) assert.equal(samples[index], 0)
  assert.ok(samples.every((y) => y >= 0 && y <= 1))
  assert.equal(Math.max(...samples.slice(550, 860)), 0.08)
  assert.equal(Math.max(...samples.slice(860)), 0.016)
  assert.equal(landingHeight(1.1), 0)
})

function setup(reduced = false) {
  const s = { outcome: 'setup', reduced }
  const match = createMatch(() => s)
  match.toggle()
  return {
    s,
    match,
    run(seconds) {
      for (let i = 0; i < seconds / STEP; i++) match.step()
    },
  }
}

test('drag targets and key movement stay on the right half and cannot teleport', () => {
  for (const blue of [true, false]) {
    let p = blue ? BLUE : RED
    const aim = { x: -100, y: blue ? -100 : 500 }
    for (let i = 0; i < 120; i++) {
      const next = slide(p, aim, 60, blue)
      assert.ok(Math.hypot(p.x - next.x, p.y - next.y) <= 60 * STEP + 1e-10)
      p = next
    }
    assert.ok(p.x >= FIELD.left + BOOT + BALL_RADIUS)
    assert.ok((blue ? 1 : -1) * (p.y - CENTRE.y) >= BOOT)
  }
})

test('pushing into a shot gives more speed than blocking it, without tunnelling', () => {
  const ball = { x: 50, y: 236, vx: 0, vy: 40 }
  const blocked = { ...ball }
  strike(blocked, BLUE, BLUE)
  strike(ball, { x: 50, y: 240.6 }, BLUE)
  assert.ok(ball.vy < blocked.vy && blocked.vy < 0)
  assert.ok(-ball.vy * STEP < BALL_RADIUS)
  assert.equal(ball.y, BLUE.y - BOOT - BALL_RADIUS)
  const leaving = { ...ball }
  strike(ball, BLUE, BLUE)
  assert.deepEqual(ball, leaving)
})

test('a bank shot stays live and a ball must fit inside the goal', () => {
  const ball = { x: 20, y: 215, vx: -40, vy: 0 }
  assert.equal(rebound(ball), null)
  assert.equal(ball.vx, 40)
  for (let i = 0; i < 120; i++) advance(ball)
  assert.ok(ball.y > CENTRE.y)
  for (const team of [0, 1]) {
    const y = team ? FIELD.bottom + 0.1 : FIELD.top - 0.1
    assert.equal(rebound({ ...ball, x: 50, y }), team)
    const wide = { ...ball, x: 50 + GOAL_HALF - 0.1, y }
    assert.equal(rebound(wide), null)
    assert.ok(team ? wide.vy < 0 : wide.vy > 0)
  }
})

test('pause freezes the exact rally and resume releases held keys', () => {
  const { s, match, run } = setup()
  match.steer({ x: -1, y: 0 })
  run(0.7)
  match.pause()
  const frozen = structuredClone(s)
  run(3)
  assert.deepEqual(s, frozen)
  match.toggle()
  run(0.1)
  assert.deepEqual(s.player, frozen.player)
  assert.notDeepEqual(s.football, frozen.football)
})

test('goals reset play once, first to three ends it, replay clears the score', () => {
  for (const team of [0, 1]) {
    const { s, match, run } = setup()
    for (let i = 1; i <= TO_WIN; i++) {
      match.forceGoal(team)
      assert.equal(s.score[team], i)
      run(1.2)
      if (i < TO_WIN) assert.equal(s.outcome, 'playing')
    }
    assert.equal(s.outcome, team ? 'lost' : 'won')
    const result = structuredClone(s)
    run(10)
    assert.deepEqual(s, result)
    match.toggle()
    assert.deepEqual(s.score, [0, 0])
    assert.deepEqual(s.football, CENTRE)
    assert.deepEqual(s.player, BLUE)
    assert.equal(s.outcome, 'playing')
  }
})

test('a simple tracking player can win a continuous match, an idle player loses', () => {
  for (const active of [true, false]) {
    const { s, match } = setup()
    for (let i = 0; i < 90 / STEP; i++) {
      if (active && i % 16 === 0) match.move({ x: s.football.x, y: 239 })
      match.step()
      if (['lost', 'won'].includes(s.outcome)) break
    }
    assert.equal(s.outcome, active ? 'won' : 'lost')
  }
})

test('reduced motion removes the trail and keeps play behind the start button', () => {
  const s = { outcome: 'setup', reduced: true }
  const match = createMatch(() => s)
  for (let i = 0; i < 100; i++) match.step()
  assert.deepEqual(s, { outcome: 'setup', reduced: true })
  match.toggle()
  for (let i = 0; i < 100; i++) match.step()
  assert.notDeepEqual(s.football, CENTRE)
  assert.deepEqual(s.trace, [])
})
