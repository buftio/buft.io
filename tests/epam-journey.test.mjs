import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  startingView,
  frontierView,
  blightView,
  openingShot,
  between,
  openingView,
  landmarkView,
  passage,
  DURATION,
  SWEEP,
} from '../src/components/epam/journey.ts'
import { fitView } from '../src/components/epam/slide-data.ts'
import { LANDS } from '../src/components/epam/lands/registry.ts'
import { LORE } from '../src/components/epam/lands/lore.ts'
import { CASTLES, DEPOSITS } from '../src/components/epam/war/sites.ts'

const meta = { width: 48500, height: 43500 }
const castle = CASTLES.find((c) => c.id === 'dawnhold')
const sizes = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
  { width: 840, height: 390 },
]

test('the scan visits both Dawnhold and the Maw and settles on the first playable ring', () => {
  const outline = [
    [26006, 25512],
    [31782, 31541],
  ]
  for (const size of sizes) {
    const fit = fitView(meta, size.width, size.height)
    const start = startingView(castle, size)
    const maw = blightView(outline, size)
    const next = frontierView(castle, maw, size)
    for (const [x, y] of [...outline, [castle.x, castle.y], [19829, 21891]]) {
      assert.ok(Math.abs(x - next.x) * next.scale < size.width * 0.39)
      assert.ok(Math.abs(y - next.y) * next.scale < size.height * 0.28)
    }
    const at = (t) => openingView(fit, castle, maw, size, t)
    assert.deepEqual(at(SWEEP), fit)
    assert.deepEqual(at(DURATION), start)
    assert.deepEqual(at(DURATION + 1), start)
    assert.ok(start.scale / fit.scale > 3.8)
    for (const site of [
      DEPOSITS.find((d) => d.id === 'first-well'),
      { x: 17728, y: 19750 },
    ]) {
      assert.ok(Math.abs(site.x - start.x) * start.scale < 0.265 * size.width)
      assert.ok(Math.abs(site.y - start.y) * start.scale < 0.13 * size.height)
    }
    assert.ok(at(2.45).scale > fit.scale * 4)
    assert.equal(openingShot(2.45), 'castle')
    assert.equal(openingShot(4.46), 'blight')
    const threat = at(4.46)
    for (const [x, y] of outline) {
      assert.ok(Math.abs(x - threat.x) * threat.scale < size.width / 2)
      assert.ok(Math.abs(y - threat.y) * threat.scale < size.height / 2)
    }
    for (let t = 0; t < DURATION; t += 1 / 60) {
      const view = at(t)
      const next = at(t + 1 / 60)
      assert.ok(view.scale >= fit.scale * 0.99)
      assert.ok(Math.abs(Math.log(next.scale / view.scale)) < 0.09)
      assert.ok(
        Math.hypot(view.x - next.x, view.y - next.y) * view.scale <
          0.12 * Math.max(size.width, size.height),
      )
    }
  }
})
test('wheel zoom keeps a point under the pointer at every intermediate scale', () => {
  const a = { x: 1000, y: 700, scale: 0.02 }
  const b = { x: 4753, y: 2650, scale: 1.2 }
  const anchor = (b.x * b.scale - a.x * a.scale) / (b.scale - a.scale)
  for (let i = 0; i <= 20; i++) {
    const v = between(a, b, i / 20)
    assert.ok(
      Math.abs((anchor - v.x) * v.scale - (anchor - a.x) * a.scale) < 1e-8,
    )
  }
})
test('every place has both sides of the story and can be reached from the previous stop', () => {
  const stops = [...LANDS, { id: 'villagers', x: 24250, y: 21750 }]
  for (const size of sizes) {
    let a = fitView(meta, size.width, size.height)
    for (const place of stops) {
      assert.ok(LORE[place.id].story && LORE[place.id].bio)
      const b = landmarkView(place, size)
      assert.deepEqual(passage(a, b, size, 0), a)
      assert.deepEqual(passage(a, b, size, 1), b)
      for (let i = 1; i < 20; i++) {
        const v = passage(a, b, size, i / 20)
        assert.ok(Number.isFinite(v.x + v.y + v.scale) && v.scale > 0)
        assert.ok(v.scale <= Math.max(a.scale, b.scale) + 1e-8)
      }
      a = b
    }
  }
})
test('first well is within the capital’s light', () => {
  const well = DEPOSITS.find((d) => d.id === 'first-well')
  assert.ok(Math.hypot(well.x - castle.x, well.y - castle.y) < 3500)
})

test('the Academy roof and courtyard stay between the navigation and the tour controls', () => {
  const academy = LANDS.find((p) => p.id === 'academy')
  for (const size of sizes.slice(0, 3)) {
    const view = landmarkView(academy, size)
    const screenY = (dy) =>
      size.height / 2 + (academy.y + dy - view.y) * view.scale
    assert.ok(screenY(-2160) > size.height * 0.14)
    assert.ok(screenY(865) < size.height * 0.78)
  }
})
