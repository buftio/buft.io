import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  createCarving,
  progress,
  stamp,
  settle,
} from '../public/play/carving/carve.js'
import {
  keepStone,
  resumeStone,
  restoreCuts,
  forgetStone,
  stoneRelief,
} from '../public/play/carving/memory.js'
import {
  turn,
  nextRound,
  newDock,
  candidates,
} from '../src/components/quantori/dock.ts'
import {
  readDiscovery,
  recordDiscovery,
} from '../src/components/quantori/notebook.ts'
import {
  workshopKey,
  deliveredDesign,
  COLS,
  ROWS,
} from '../src/components/marketdata/design.ts'

const data = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  },
})

test('the cafe uses the latest finished carpet, including edits to individual squares', () => {
  const rug = (n) => ({
    id: String(n),
    name: 'At home',
    createdAt: n,
    design: {
      palette: 'forest',
      pattern: 'garden',
      pixels: Array.from({ length: COLS * ROWS }, (_, i) => (i + n) % 4),
    },
  })
  const save = (carpets) =>
    localStorage.setItem(
      workshopKey,
      JSON.stringify({ version: 2, carpets, queue: [rug(3)] }),
    )
  save([])
  assert.equal(deliveredDesign(), null)
  save([rug(1), rug(2), { ...rug(3), design: { pixels: [] } }])
  assert.deepEqual(deliveredDesign(), rug(2).design)
  assert.deepEqual(deliveredDesign('1'), rug(1).design)
  assert.deepEqual(deliveredDesign('3'), rug(2).design)
  assert.deepEqual(deliveredDesign('unknown'), rug(2).design)
})

test('the notebook keeps the three fitted shadows in order through another attempt', () => {
  let dock = newDock()
  for (let i = 0; i < 2; i++) dock = nextRound(turn(dock, 0))
  recordDiscovery(dock)
  assert.equal(readDiscovery(), null)
  recordDiscovery(turn(dock, 0))
  recordDiscovery(newDock())
  assert.deepEqual(
    readDiscovery(),
    dock.sequence.map((id) => candidates[id]),
  )
  localStorage.setItem('buft.docking.v1', '[1,1,2]')
  assert.equal(readDiscovery(), null)
})

test('chisel marks survive the trip home, polishing, and a return to the shrine', () => {
  const carving = createCarving(80, 90, 17)
  stamp(carving, 38, 47, 18, 0.49, () => 0.5)
  keepStone(carving, false)
  const relief = stoneRelief()
  assert.ok(relief[41 * 80 + 38] > 0)
  assert.equal(relief[0], 0)
  const saved = resumeStone()
  assert.equal(saved.complete, false)
  const next = createCarving(80, 90, saved.seed)
  restoreCuts(next, saved)
  assert.ok(progress(next) > 0)
  assert.ok(Math.abs(progress(next) - progress(carving)) < 0.001)
  assert.ok(next.cur.every((v, i) => Math.abs(v - carving.cur[i]) < 0.003))
  settle(next, 1)
  keepStone(next, true)
  const polished = resumeStone()
  assert.equal(polished.complete, true)
  const last = createCarving(80, 90, polished.seed)
  restoreCuts(last, polished)
  assert.ok(progress(last) > 0.999)
  forgetStone()
  assert.equal(resumeStone(), null)
  assert.equal(stoneRelief(), null)
})

test('unreadable or blocked storage leaves ordinary scenes playable', () => {
  const defaults = () => {
    assert.equal(stoneRelief(), null)
    assert.equal(resumeStone(), null)
    assert.equal(deliveredDesign(), null)
    assert.equal(readDiscovery(), null)
  }
  for (const key of ['buft.docking.v1', 'buft.stone.v1', workshopKey])
    localStorage.setItem(key, '{')
  defaults()
  Object.defineProperty(globalThis, 'localStorage', {
    get() {
      throw new Error('blocked')
    },
  })
  defaults()
  keepStone(createCarving(80, 90), false)
  forgetStone()
})
