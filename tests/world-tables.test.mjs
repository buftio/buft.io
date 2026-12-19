import assert from 'node:assert/strict'
import { test } from 'node:test'
import { projects } from '../src/lib/projects.ts'
import { banks } from '../src/travel/banks.ts'
import { crossings } from '../src/travel/framing.ts'
import { tuning } from '../src/travel/worlds.ts'

const ids = projects.map((p) => p.id)
const sorted = (list) => [...list].sort()

test('the river passes every world exactly once', () => {
  assert.deepEqual(sorted(banks.map((bank) => bank.from)), sorted(ids))
  assert.deepEqual(sorted(banks.map((bank) => bank.left)), sorted(ids))
  assert.deepEqual(sorted(banks.map((bank) => bank.right)), sorted(ids))
})

test('crossing pairs name two worlds in project order, or they fall back to light', () => {
  for (const pair of Object.keys(crossings)) {
    const [from, to, ...rest] = pair.split('/')
    assert.equal(rest.length, 0, pair)
    assert.ok(ids.includes(from) && ids.includes(to), pair)
    assert.ok(ids.indexOf(from) < ids.indexOf(to), pair)
  }
})

test('every world brings its travel tuning, reachable without a bundler', () => {
  assert.deepEqual(sorted(Object.keys(tuning)), sorted(ids))
})
