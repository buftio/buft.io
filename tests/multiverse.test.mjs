import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh } from '../src/toys/multiverse/save.ts'
import { Walker } from '../src/toys/multiverse/walk.ts'
import { chapters } from '../src/toys/multiverse/story/index.ts'
import { trajectory, trials } from '../src/toys/multiverse/story/pitch.ts'
import { trialLine } from '../src/toys/multiverse/story/customs.ts'
import { auditOrder, clock } from '../src/toys/multiverse/story/port.ts'

test('every arrival has room to walk to every visible interaction', () => {
  for (const [chapter, area] of chapters.entries()) {
    const c = area({ ...fresh(), chapter })
    const hero = new Walker(c)
    assert.ok(hero.ground.free(c.start), c.title + ' arrival')
    const ids = c.spots.map((o) => o.id)
    assert.equal(ids.length, new Set(ids).size)
    for (const id of c.task.targets)
      assert.ok(ids.includes(id), c.title + ' target ' + id)
    for (const o of c.spots.filter((s) => !s.hidden)) {
      hero.enter(c, c.start)
      hero.go(o.at, o)
      let target
      for (let i = 0; i < 550 && !target; i++)
        target = hero.step(1 / 30, c, false)
      assert.equal(target?.id, o.id, c.title + ' walk to ' + o.id)
    }
  }
})
test('the ghost and the real ball use the same arc and clear the wall', () => {
  assert.equal(trajectory(26, 8, 0).hit, false)
  for (const [n, c] of trials.entries()) {
    const t = trajectory(n ? 50 : 45, n ? 12 : 9.5, n)
    assert.ok(t.hit)
    assert.ok(t.y(c.wall) > c.bar + 0.2)
    assert.ok(Math.abs(t.y(c.range) - c.height) < 0.65)
    assert.deepEqual(t.points.at(-1), [c.range, t.y(c.range)])
  }
})
test('the customs offices reject shortcuts, crossings and a reversed stamp order', () => {
  const line = [24, 18, 12, 6, 7, 13, 19, 25, 26, 27, 21, 22, 23, 17, 11, 5]
  assert.equal(trialLine(line), '')
  for (const bad of [
    [24, 6, 26, 5],
    [24, 25, 26],
    [24, 18, 24],
    [24, 18, 12, 6],
    line.slice(0, -2).concat(5),
  ])
    assert.ok(trialLine(bad))
})
test('the noon whistle reveals a cause hidden by local timestamps', () => {
  assert.deepEqual(
    auditOrder.map((l) => [l.id, clock(l.stamp - l.offset)]),
    [
      ['wire', '12:03'],
      ['rail', '12:06'],
      ['ship', '12:11'],
    ],
  )
  assert.equal(clock(-4), '11:56')
})
