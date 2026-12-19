import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stoneMark } from '../src/lib/stone-mark.ts'
import {
  turn,
  nextRound,
  newDock,
  isSolved,
  starts,
} from '../src/worlds/quantori/dock.ts'
import {
  candidates,
  readDiscovery,
  recordDiscovery,
  rounds,
} from '../src/lib/fragments.ts'
import { workshopKey, COLS, ROWS } from '../src/carpet/design.ts'

import { swatch, keepSwatch } from '../src/carpet/weave.ts'
import { remember, remembers } from '../src/kit/memory.ts'

const data = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  },
})

test('the cafe uses the latest valid carpet, including edits to individual squares', () => {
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
  assert.equal(swatch(), null)
  save([rug(1), rug(2), { ...rug(3), design: { pixels: [] } }])
  assert.deepEqual(swatch(), rug(2).design)
  assert.deepEqual(swatch('1'), rug(1).design)
  assert.deepEqual(swatch('3'), rug(2).design)
  assert.deepEqual(swatch('unknown'), rug(2).design)
  localStorage.setItem(
    workshopKey,
    JSON.stringify({
      version: 2,
      carpets: [rug(2), rug(1)],
      queue: [
        { ...rug(3), progress: 0 },
        { ...rug(4), progress: 8 },
        { ...rug(5), progress: 0.2, design: null },
      ],
    }),
  )
  assert.deepEqual(swatch(), rug(3).design)
  assert.deepEqual(swatch('1'), rug(1).design)
  assert.deepEqual(swatch('3'), rug(3).design)
})

test('the notebook keeps one fitted shadow per puzzle round', () => {
  assert.equal(starts.length, rounds)
})

test('the notebook keeps the three fitted shadows in order through another attempt', () => {
  let dock = newDock()
  for (let i = 0; i < 2; i++) dock = nextRound(turn(dock, 0))
  assert.equal(isSolved(dock), false)
  assert.equal(readDiscovery(), null)
  dock = turn(dock, 0)
  assert.equal(isSolved(dock), true)
  recordDiscovery(dock.sequence)
  assert.equal(isSolved(newDock()), false)
  assert.deepEqual(
    readDiscovery(),
    dock.sequence.map((id) => candidates[id]),
  )
  localStorage.setItem('buft.docking.v1', '[1,1,2]')
  assert.equal(readDiscovery(), null)
})

test('unreadable or blocked storage leaves ordinary scenes playable', () => {
  const defaults = () => {
    assert.equal(stoneMark(), null)
    assert.equal(swatch(), null)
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
})

test('the server renders a fresh harbor without reading a visitor’s storage', () => {
  const key = 'buft.valley.v1.beacon'
  data.set(key, '1')
  try {
    assert.equal(remembers('beacon'), false)
  } finally {
    data.delete(key)
  }
})

test('with storage denied the same tab keeps the sample and remembers actions once', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const tab = new EventTarget()
  let updates = 0
  tab.addEventListener('buft:order', () => updates++)
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: tab,
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw Error('no storage')
    },
  })
  try {
    assert.equal(remembers('lantern'), false)
    remember('lantern')
    assert.equal(remembers('lantern'), true)
    assert.equal(remembers('night-watch'), false)
    const design = {
      palette: 'night',
      pattern: 'garden',
      pixels: Array(COLS * ROWS).fill(1),
    }
    keepSwatch({ id: 'rose', name: 'Rose', design, createdAt: 70 })
    assert.equal(swatch(), design)
    assert.equal(updates, 1)
  } finally {
    Object.defineProperty(globalThis, 'localStorage', descriptor)
    if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow)
    else delete globalThis.window
  }
})
