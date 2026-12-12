import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newDock,
  caught,
  guidance,
  nextRound,
  isSolved,
  turn,
  step,
  starts,
} from '../src/components/quantori/dock.ts'

test('each opening has a distinct shape and a short path to the outline', () => {
  let dock = newDock()
  assert.equal(new Set(dock.sequence).size, 3)
  for (const [round, start] of starts.entries()) {
    assert.equal(dock.round, round)
    assert.equal(dock.angle, start)
    assert.equal(nextRound(dock), dock)
    assert.equal(isSolved(dock), false)
    const direction = -Math.sign(start)
    for (let i = 0; i < Math.abs(start) / step; i++) {
      assert.equal(dock.bound, false)
      dock = turn(dock, dock.angle + step * direction)
    }
    assert.equal(dock.bound, true)
    assert.equal(turn(dock, step), dock)
    assert.equal(isSolved(dock), round === 2)
    dock = nextRound(dock)
  }
  assert.equal(isSolved(dock), true)
})

test('a fast swipe catches the field in either direction and across a full rotation', () => {
  assert.equal(caught(-60, -14), false)
  assert.equal(caught(-60, -13), true)
  assert.equal(caught(-60, 160), true)
  assert.equal(caught(90, -145), true)
  assert.equal(caught(-330, -365), true)
  assert.equal(caught(330, 400), true)
  assert.equal(caught(90, 30), false)
  assert.equal(caught(-60, -170), false)
  assert.equal(turn(newDock(), -44).angle, -30)
  assert.equal(turn(newDock(), -46).angle, -60)
})

test('agent guidance takes the shorter turn and clears as soon as the player moves', () => {
  assert.equal(guidance(-60), 'Turn right twice.')
  assert.equal(guidance(90), 'Turn left 3 times.')
  assert.equal(guidance(-330), 'Turn left once.')
  assert.equal(guidance(300), 'Turn right twice.')
  const after = turn({ ...newDock(), hint: true }, -30)
  assert.equal(after.hint, false)
  assert.equal(after.bound, false)
  assert.equal(after.moved, true)
})
