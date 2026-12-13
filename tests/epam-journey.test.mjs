import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  capitalView,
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

test('the whole slide stays still through the sweep, then Dawnhold fills the view and returns to fit', () => {
  for (const size of sizes) {
    const fit = fitView(meta, size.width, size.height)
    const close = capitalView(castle, size)
    assert.deepEqual(openingView(fit, close, SWEEP), fit)
    assert.deepEqual(openingView(fit, close, DURATION + 0.001), fit)
    assert.ok(openingView(fit, close, 3.3).scale > fit.scale * 4)
    for (let t = 0; t < DURATION; t += 1 / 60) {
      const view = openingView(fit, close, t)
      assert.ok(Math.abs(view.x - castle.x) * view.scale < size.width / 2)
      assert.ok(Math.abs(view.y - castle.y) * view.scale < size.height / 2)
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
