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

import { Watch, sunrise } from '../src/toys/multiverse/watch.ts'
import { change, safe } from '../src/toys/multiverse/story/types.ts'
import { checkProof, remaining } from '../src/toys/multiverse/story/desk.ts'
import { examine } from '../src/toys/multiverse/story/ward.ts'

test('doubt protects Samuel and the employer record excludes Denis', () => {
  assert.notEqual(checkProof(3, 3, 'security', false), '')
  assert.notEqual(checkProof(3, 3, 'security', true), '')
  assert.equal(checkProof(3, 4, 'clarify', true), '')
  assert.equal(checkProof(1, 3, 'security', false), '')
  assert.notEqual(checkProof(1, 3, 'security', true), '')
  assert.equal(
    remaining(
      change(fresh(), { work: { 'pay-aiko': 110, 'pay-samuel': 105 } }),
    ),
    5,
  )
})
test('Aiko gives directions without changing the fit of the three pieces', () => {
  for (const hired of [false, true]) {
    assert.equal(examine(0, 4, 2, hired), '')
    assert.equal(examine(1, 2, -3, hired), '')
    assert.equal(examine(2, 5, 4, hired), '')
    assert.notEqual(examine(2, 5, 3, hired), '')
    assert.notEqual(examine(2, 0, 4, hired), '')
  }
})
test('a shortcut costs one life, permanently, including after another patch', () => {
  const s = change(fresh(), { flag: 'pig' })
  assert.equal(safe(s), safe(fresh()) - 1)
  assert.equal(safe(change(s, { flag: 'morning' })), safe(s))
  assert.equal(safe(change(fresh(), { flag: 'patient' })), safe(fresh()))
})
test('pausing freezes the approach while Wick can still take an order', () => {
  const w = new Watch(5)
  w.toggle()
  for (let i = 0; i < 30; i++) w.step(0.04)
  const time = w.time
  assert.equal(w.active().length, 1)
  w.toggle()
  w.step(10)
  assert.equal(w.time, time)
  assert.ok(w.lightLane(1))
  assert.equal(w.active().length, 0)
  assert.equal(w.lightLane(0), false)
  w.toggle()
  for (let i = 0; i < 500; i++) w.step(0.1)
  assert.equal(w.mode, 'lost')
})
test('Pip shields the bed and open doors each cost one extra wave', () => {
  const w = new Watch(0)
  w.toggle()
  for (let i = 0; i < 40; i++) w.step(0.1)
  assert.ok(w.hide())
  assert.ok(!w.hide())
  for (let i = 0; i < 26; i++) w.step(0.1)
  assert.equal(w.lives, 3)
  for (let doors = 0; doors <= 5; doors++) {
    const v = new Watch(doors)
    assert.equal(v.threats.length, w.threats.length + doors)
    v.toggle()
    for (let i = 0; i < 460; i++) {
      const threat = v.active()[0]
      if (threat) v.lightLane(threat.lane)
      v.step(0.1)
    }
    assert.equal(v.time, sunrise)
    assert.equal(v.mode, 'safe')
    assert.equal(v.lives, 3)
  }
})

import {
  campaign,
  maw,
  tick,
  testMark,
} from '../src/toys/multiverse/campaign.ts'
import { breakAt, lamps, label } from '../src/toys/multiverse/story/lens.ts'

test('same formula, different names, and the villager always marks a third lamp', () => {
  const end = label(3, 0),
    middle = label(3, 1)
  assert.equal(end.formula, middle.formula)
  assert.equal(end.name, 'propan-1-ol')
  assert.equal(middle.name, 'propan-2-ol')
  for (const [a] of lamps.entries())
    for (const [b] of lamps.entries()) {
      if (a === b) continue
      const mark = breakAt([a, b])
      assert.ok(lamps[mark])
      assert.ok(![a, b].includes(mark))
    }
})
test('the chain of five lights can be built either way after the mine, with oil for just two sweeps', () => {
  assert.equal(campaign('').place(1), 'dark')
  assert.equal(campaign('').place(0), 'mine')
  assert.equal(campaign('0').place(4), 'dark')
  for (const path of ['012345', '015432', '012534']) {
    const field = campaign(path)
    assert.equal(field.complete, true)
    assert.equal(field.war.mines.length, 1)
    assert.equal(field.war.squads.length, 5)
    assert.ok(field.war.squads.every((s) => s.from))
    assert.ok(field.scan(maw))
    assert.ok(field.scan(tick))
    assert.deepEqual(field.war.spotted, [true, true])
    assert.ok(!field.scan(maw))
  }
  const detour = campaign('061234')
  assert.equal(detour.place(5), 'poor')
  assert.equal(detour.complete, false)
  assert.equal(campaign('0').oil, 279)
})
test('each of the four findings can break the Mark independently', () => {
  const right = [1, 0, 1, 0]
  assert.equal(testMark(right), undefined)
  for (const [n] of right.entries())
    assert.ok(testMark(right.map((v, i) => (n === i ? 1 - v : v))))
})

import {
  charges,
  duplicate,
  holds,
  net,
  price,
  seam,
  woven,
} from '../src/toys/multiverse/story/mill.ts'
import { choices, phase } from '../src/toys/multiverse/story/lake.ts'
import { readSave, writeSave, defaults } from '../src/toys/multiverse/save.ts'

test('the double entry is the only excess, and only a continuous repeat survives the loom', () => {
  assert.equal(price.total, 63.84)
  assert.equal(price.freight, 8)
  assert.ok(duplicate([0, 3]) && duplicate([3, 0]))
  assert.ok(!duplicate([0, 0]) && !duplicate([1, 2]))
  const extras = charges.reduce((sum, r) => sum + r.sum, 0) - price.total
  assert.equal(Math.round(100 * extras), 800)
  assert.equal(charges[1].sum, charges[4].sum)
  for (const [i, a] of charges.entries())
    for (const [j, b] of charges.entries()) {
      assert.equal(
        duplicate([i, j]),
        (i === 0 && j === 3) || (i === 3 && j === 0),
      )
      if (duplicate([i, j])) assert.equal(a.sum, b.sum)
    }
  assert.deepEqual(woven(0, 0), net)
  for (let a = 0; a < 9; a++)
    for (let b = 0; b < 9; b++)
      assert.equal(seam(woven(a, b)), a ? 'upper' : b ? 'lower' : '')
  for (const [pass, good] of [0, 2, 0].entries()) {
    assert.equal(holds(pass, 1), false)
    assert.equal(holds(pass, good), true)
    assert.equal(holds(pass, 2 - good), false)
  }
})
test('the jar needs every door shut, and every open door adds two fires', () => {
  for (let mask = 0; mask < 512; mask++) {
    const doors = Array.from({ length: 9 }, (_, i) => Boolean(mask & (1 << i)))
    const s = { ...fresh(), chapter: 10, doors }
    const a = choices(s),
      b = choices({ ...s, pack: ['Glass jar'] })
    assert.ok(a.watch && b.watch)
    assert.equal(a.wall, false)
    assert.equal(b.wall, mask === 0)
    assert.equal(a.turns, mask !== 0)
    assert.equal(b.turns, mask !== 0)
    assert.equal(b.open * 2, doors.filter(Boolean).length * 2)
  }
  assert.equal(phase('turns', 52.19), 7)
  assert.equal(phase('turns', 52.2), 8)
  assert.equal(phase('wall', 17.2), 3)
})
test('one isolated save round-trips choices and fails gracefully without storage', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const entries = new Map([['buft.lake.visited.v1', 'unchanged']])
  const storage = {
    getItem: (key) => entries.get(key),
    setItem: (key, value) => entries.set(key, value),
  }
  const save = {
    ...fresh(),
    chapter: 10,
    doors: new Array(9).fill(true),
    flags: ['pig', 'samuel'],
    ending: 'turns',
  }
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      value: storage,
      configurable: true,
    })
    assert.equal(writeSave(defaults, save), true)
    assert.deepEqual(
      [...entries.keys()],
      ['buft.lake.visited.v1', 'buft.multiverse.v1'],
    )
    assert.deepEqual(readSave(true).save, save)
    storage.setItem('buft.multiverse.v1', '{')
    assert.equal(readSave(false).save, null)
    assert.equal(writeSave(defaults, { ...save, doors: [] }), true)
    assert.equal(readSave(false).save, null)
    Object.defineProperty(globalThis, 'localStorage', {
      get() {
        throw Error('denied')
      },
      configurable: true,
    })
    assert.equal(readSave(false).save, null)
    assert.equal(writeSave(defaults, save), false)
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  }
})
