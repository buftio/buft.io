import {
  combineWorkshops,
  readWorkshop,
} from '../src/components/marketdata/workshop-save.ts'
import { initialDesign } from '../src/components/marketdata/design.ts'
import { workshopCosts } from '../src/components/marketdata/estimate.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { partyLayout } from '../src/components/marketdata/party-layout.ts'
import {
  moveRuns,
  nextStop,
  deliveryStep,
  stopAt,
  DURATION,
  nextDeparture,
  spaceRuns,
  STAGGER,
  ARRIVAL_END,
  ORDER_COOLDOWN_MS,
  remainingCooldown,
} from '../src/components/marketdata/workshop-state.ts'

test('restored order cooldown expires normally and never grows after a clock correction', () => {
  const ordered = 100_000
  assert.equal(
    remainingCooldown(ordered, ordered + 500),
    ORDER_COOLDOWN_MS - 500,
  )
  assert.equal(remainingCooldown(ordered, ordered + ORDER_COOLDOWN_MS), 0)
  assert.equal(remainingCooldown(ordered, ordered + 60_000), 0)
  assert.equal(remainingCooldown(ordered, ordered - 60_000), ORDER_COOLDOWN_MS)
})

const rug = (id, progress) => ({
  id,
  name: id,
  design: { palette: 'ruby', pattern: 'medallion', pixels: [1, 2, 3] },
  createdAt: 1,
  progress,
})
test('reserving another party place keeps existing guests in their places', () => {
  const guests = Array.from({ length: 12 }, (_, i) => rug(`guest-${i}`, 0))
  for (const narrow of [false, true]) {
    const before = partyLayout(guests, narrow)
    const after = partyLayout([...guests, rug('new-arrival', 0)], narrow)
    assert.deepEqual(after.places.slice(0, guests.length), before.places)
  }
})
test('old waiting rugs become staggered departures without changing the leading rug', () => {
  const migrated = spaceRuns([
    rug('first', 0.35),
    rug('second', 0),
    rug('third', 0),
  ])
  assert.deepEqual(
    migrated.map((r) => r.progress),
    [0.35, 0, -STAGGER],
  )
  assert.equal(nextDeparture(migrated), -2 * STAGGER)
})
test('several trucks run concurrently and keep their distance', () => {
  let runs = []
  for (let i = 0; i < 8; i++) runs.push(rug(String(i), nextDeparture(runs)))
  const moved = moveRuns(runs, 12).pending
  assert.equal(
    moved.filter((r) => r.progress >= 0.23 && r.progress < 0.43).length,
    3,
  )
  moved
    .slice(1)
    .forEach((r, i) =>
      assert.ok(Math.abs(moved[i].progress - r.progress - STAGGER) < 1e-10),
    )
})
test('finishing a rug preserves the next rug progress and saved designs', () => {
  const first = rug('first', ARRIVAL_END - 0.01)
  const second = rug('second', ARRIVAL_END - 0.09)
  const result = moveRuns([first, second], 0.6)
  assert.equal(result.finished[0].id, 'first')
  assert.equal(result.finished[0].design, first.design)
  assert.equal(result.pending[0].id, 'second')
  assert.ok(Math.abs(result.pending[0].progress - (ARRIVAL_END - 0.07)) < 1e-10)
  assert.equal(first.progress, ARRIVAL_END - 0.01)
  assert.equal(moveRuns(result.pending, 0).finished.length, 0)
})
test('reaching home keeps the same delivery alive until its party flight finishes', () => {
  const start = rug('arriving', 0.99)
  const flight = moveRuns([start], 0.6)
  assert.equal(flight.finished.length, 0)
  assert.equal(flight.pending[0].id, start.id)
  assert.ok(flight.pending[0].progress > 1)
  const restored = spaceRuns(JSON.parse(JSON.stringify(flight.pending)))
  assert.deepEqual(restored, flight.pending)
  const landed = moveRuns(restored, 5)
  assert.equal(landed.pending.length, 0)
  assert.equal(landed.finished.length, 1)
  assert.equal(landed.finished[0].id, start.id)
})
test('negative launch delays survive a reload and every rug finishes exactly once', () => {
  const queued = spaceRuns(
    Array.from({ length: 20 }, (_, i) => rug(String(i), 0)),
  )
  const restored = spaceRuns(JSON.parse(JSON.stringify(queued)))
  assert.deepEqual(restored, queued)
  const result = moveRuns(restored, 90)
  assert.equal(result.pending.length, 0)
  assert.equal(new Set(result.finished.map((r) => r.id)).size, 20)
})

test('a new stitch changes the invoice, undo restores it, and freight is charged once', () => {
  const stock = rug('test', 0).design
  const pixels = [0, 0, 1, 1, 2, 2]
  const before = workshopCosts({ ...stock, pixels })
  const more = workshopCosts({ ...stock, pixels: [1, 0, 1, 1, 2, 2] })
  assert.equal(more.stitches, before.stitches + 1)
  assert.equal(more.yarns, 3)
  assert.equal(more.total, before.total + 0.16)
  assert.equal(more.freight, 8)
  assert.deepEqual(workshopCosts({ ...stock, pixels }), before)
  assert.equal(
    workshopCosts({ ...stock, pixels: [1, 0, 1, 3, 2, 2] }).total,
    more.total + 3,
  )
})

test('advancing walks through every scene and settles before the next stop at different frame rates', () => {
  for (const hz of [20, 30, 60, 90, 120]) {
    let p = 0
    for (let i = 1; i <= 8; i++) {
      const target = nextStop(p, false)
      let frames = 0
      while (p < target && frames++ < hz * 2) {
        const delta = deliveryStep(1 / hz, (target - p) * DURATION)
        assert(delta >= 1 / hz && delta <= 8 / hz)
        p += delta / DURATION
      }
      assert(frames < hz * 2)
      assert.equal(stopAt(p), Math.min(i, 7))
      assert(p < target + 0.002)
    }
    assert(p >= ARRIVAL_END)
  }
})
test('reduced motion lands at each stop including the party, with no moving flight', () => {
  let p = 0
  for (let i = 1; i <= 6; i++) {
    p = nextStop(p, true)
    assert.equal(stopAt(p), i)
  }
  assert.equal(nextStop(p, true), ARRIVAL_END)
})

test('an older workshop cannot lose another tab’s deliveries or undo a flight', () => {
  const pine = { ...rug('pine', 0), design: initialDesign }
  const night = { ...rug('night', 0), design: initialDesign }
  const saved = { carpets: [{ ...pine, flying: true }, night], queue: [] }
  const other = { carpets: [pine], queue: [{ ...night, progress: 0.92 }] }
  assert.deepEqual(combineWorkshops(saved, other), saved)
  const landed = combineWorkshops(saved, other, pine.id)
  assert.deepEqual(landed, { carpets: [pine, night], queue: [] })
  assert.deepEqual(
    readWorkshop(JSON.stringify({ version: 2, ...landed })),
    landed,
  )
})
test('concurrent orders share one queue, keep the furthest truck and preserve spacing', () => {
  const ready = combineWorkshops(
    { carpets: [], queue: [rug('pine', 0.6), rug('cherry', 0.29)] },
    { carpets: [], queue: [rug('pine', 0.2), rug('night', 0.58)] },
  )
  assert.deepEqual(
    ready.queue.map((rug) => [rug.id, rug.progress]),
    [
      ['pine', 0.6],
      ['night', 0.6 - STAGGER],
      ['cherry', 0.29],
    ],
  )
})
