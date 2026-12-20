import { test } from 'node:test'
import assert from 'node:assert/strict'
import { binding, keyDown } from '../src/toys/multiverse/keys.ts'
import { projectMarker } from '../src/toys/multiverse/markers.ts'
import { Run } from '../src/toys/multiverse/run.ts'
import { fresh, readSave } from '../src/toys/multiverse/save.ts'
import { chapter } from '../src/toys/multiverse/story/index.ts'
import { foundPages, pages } from '../src/toys/multiverse/story/imprints.ts'
import { panes } from '../src/toys/multiverse/story/types.ts'
import { Walker } from '../src/toys/multiverse/walk.ts'

function storage(t) {
  const entries = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => entries.get(key),
      setItem: (key, v) => entries.set(key, v),
    },
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  return entries
}
test('the opening tracks its current renderer when switching during a download', (t) => {
  storage(t)
  const run = new Run()
  run.update({ load: 'scene' })
  run.settings({ quality: 'map' })
  assert.equal(run.view.ready, true)
  run.settings({ quality: 'low' })
  assert.equal(run.view.ready, false)
  run.update({ ready: true, load: 'live' })
  run.settings({ volume: 0 })
  assert.equal(run.view.ready, true)
  assert.equal(run.view.load, 'live')
  run.enter(fresh())
  run.settings({ quality: 'map' })
  run.settings({ quality: 'auto' })
  assert.equal(run.view.ready, true)
  assert.equal(run.view.mode, 'play')
})
test('a door choice survives reload even on the first frame of a crossing', (t) => {
  storage(t)
  const run = new Run()
  run.enter(fresh())
  const doors = []
  for (let next = 1; next <= 10; next++) {
    const open = next % 2 === 0
    if (next > 1) doors.push(open)
    run.cross(open)
    run.cross(!open)
    run.save()
    const { save } = readSave(false)
    assert.equal(run.view.mode, 'travel')
    assert.equal(run.view.save.chapter, next - 1)
    assert.equal(save.chapter, next)
    assert.deepEqual(save.doors, doors)
    assert.deepEqual(save.position, chapter(save).start)
    run.skip()
    assert.deepEqual(run.view.save, save)
  }
  assert.equal(run.view.beat, 'return')
})
test('corrupt notebook progress cannot index a missing page', (t) => {
  const entries = storage(t)
  for (const work of [
    { file: -1 },
    { fit: 99 },
    { fit: 3 },
    { course: 2 },
    { words: 3 },
    { pass: 0.5 },
    { hire: 'unknown' },
    { toll: '12' },
  ]) {
    entries.set(
      'buft.multiverse.v1',
      JSON.stringify({ save: { ...fresh(), work } }),
    )
    assert.equal(readSave(false).save, null, JSON.stringify(work))
  }
})
test('all six imprints can be copied and persist when Wick lights the lantern', (t) => {
  storage(t)
  const run = new Run()
  for (const n of Object.keys(pages).map(Number)) {
    const save = {
      ...fresh(),
      chapter: n,
      doors: Array(n - 1).fill(true),
      flags: ['joined', 'wick'],
      flame: true,
      pack: ['Paper lantern'],
    }
    save.position = chapter(save).start
    run.enter(save)
    const name = 'print-' + n
    assert(!run.area.spots.some((o) => o.id === name))
    run.light(false)
    run.seek(name)
    run.light(true)
    assert(!run.hero.toward)
    run.light(false)
    run.seek(name)
    for (let i = 0; i < 500 && !run.view.panel; i++) run.tick(1 / 30)
    assert.equal(run.view.selected?.id, name)
    run.act(run.view.selected.options[0])
    run.light(true)
    assert.deepEqual(foundPages(readSave(false).save), [n])
    assert(!run.area.spots.some((o) => o.id === name))
  }
})
test('the long hook reaches the ball from the edge of the seats', () => {
  const area = chapter({ ...fresh(), chapter: 2 })
  const hero = new Walker(area)
  for (const id of ['kit', 'net', 'editor', 'net']) {
    const o = area.spots.find((s) => s.id === id)
    hero.go(o.at, o)
    let target
    for (let i = 0; i < 500 && !target; i++) {
      target = hero.step(1 / 30, area, false)
      const [x, z] = hero.at
      assert(
        !(x > 4.81 && x < 8.55 && z > -6.59 && z < -3.43),
        hero.at.toString(),
      )
    }
    assert.equal(target?.id, id)
  }
})
test('movement uses the physical keys and does not leak through dialogs', (t) => {
  storage(t)
  const run = new Run()
  run.enter(fresh())
  const w = { key: 'ц', code: 'KeyW', preventDefault() {} }
  keyDown(run, w)
  assert(run.hero.keys.has('w'))
  assert.equal(binding(w), 'w')
  run.open('settings')
  keyDown(run, w)
  assert.equal(run.hero.keys.size, 0)
  keyDown(run, { key: 'Escape', code: 'Escape', preventDefault() {} })
  assert.equal(run.view.panel, undefined)
  keyDown(run, {
    key: 'Escape',
    code: 'Escape',
    repeat: true,
    preventDefault() {},
  })
  assert.equal(run.view.panel, undefined)
})

test('a solved finding lights just one pane before the crossing, even in the dark', () => {
  const steps = [
    'word',
    'editor',
    'filed',
    'turn',
    'aiko',
    'patient',
    'label',
    'mark',
    'woven',
  ]
  const s = fresh()
  assert.equal(panes(s), 0)
  for (const [i, flag] of steps.entries()) {
    s.chapter = i + 1
    assert.equal(panes(s), i)
    s.flags.push(flag)
    s.flame = false
    assert.equal(panes(s), i + 1)
    if (flag === 'aiko') s.flags.push('samuel')
    s.doors.push(i % 2 === 0)
    assert.equal(panes(s), i + 1)
  }
  s.chapter++
  assert.equal(panes(s), 9)
})
test('companions at the rim of the lake stay on shore and out of the fire', () => {
  const s = { ...fresh(), chapter: 10, doors: Array(9).fill(true) }
  const area = chapter(s)
  const hero = new Walker(area)
  for (const at of [area.start, [5.73, 0], [-5.79, 0], [0, 4], [0, -4]]) {
    hero.enter(area, at)
    const positions = hero.follow(5)
    assert.equal(positions.length, 5)
    for (const [i, pos] of positions.entries()) {
      assert.ok(hero.ground.free(pos))
      assert.ok(Math.hypot(pos[0] - hero.at[0], pos[1] - hero.at[1]) >= 0.75)
      for (const other of positions.slice(0, i))
        assert.ok(Math.hypot(other[0] - pos[0], other[1] - pos[1]) >= 0.56)
    }
  }
})

test('identical bearings still give two reachable leads below the objective', () => {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
    [844, 390],
    [320, 568],
  ]) {
    const edge = projectMarker(width, height, -5314, -6311, false, [])
    const next = projectMarker(width, height, -5314, -6311, false, [
      [edge.x, edge.y],
    ])
    assert.ok(edge.off && next.off)
    assert.ok(Math.hypot(edge.x - next.x, edge.y - next.y) > 75)
    for (const p of [edge, next]) {
      assert.ok(p.y >= 125 && p.y < height - 85)
      assert.ok(p.x >= 25 && p.x <= width - 25)
    }
  }
})

test('the shortcut at the pig pen can resume at the bed and after the crossing', (t) => {
  storage(t)
  const run = new Run()
  run.enter({
    ...fresh(),
    chapter: 6,
    doors: [true, false, true, true, true],
    work: { fit: 1 },
  })
  const pen = run.area.spots.find((o) => o.id === 'piglet')
  const shortcut = pen.options.find((choice) => choice.flag === 'pig')
  assert.ok(shortcut)
  run.act(shortcut)
  const first = readSave(false).save
  assert.deepEqual(first?.flags, ['pig'])
  assert.equal(first.work.fit, 3)
  assert.equal(chapter(first).task.targets[0], 'bed')
  run.cross(false)
  const next = readSave(false).save
  assert.equal(next?.chapter, 7)
  assert.deepEqual(next.flags, ['pig'])
})

test('snuffing spends the last flame even if the reveal is skipped or interrupted', (t) => {
  storage(t)
  const run = new Run()
  run.enter({
    ...fresh(),
    chapter: 8,
    doors: Array(7).fill(true),
    flags: ['wick', 'joined', 'wall', 'turned', 'offer', 'waved', 'swept'],
    pack: ['Paper lantern'],
    flame: true,
  })
  run.light(false)
  assert.equal(run.view.beat, 'twin')
  assert.equal(run.view.shot, 0)
  assert.equal(readSave(false).save.flame, false)
  assert.ok(readSave(false).save.flags.includes('spent'))
  run.tick(1.8)
  assert.equal(run.view.shot, 1)
  run.tick(0.32)
  assert.equal(run.view.shot, 2)
  run.skip()
  assert.equal(run.view.shot, 0)
  run.light(true)
  assert.equal(run.view.save.flame, false)
  assert.equal(run.view.beat, undefined)
  assert.ok(run.area.task.targets.includes('twin'))
  const again = new Run()
  again.enter(readSave(false).save)
  assert.ok(again.area.task.targets.includes('twin'))
  assert.equal(again.view.save.flame, false)
})
