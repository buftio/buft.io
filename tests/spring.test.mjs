import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  Channels,
  pools,
  mouth,
  spring,
} from '../src/components/spring/channels.ts'
import { readCuts, storeCuts } from '../src/components/spring/save.ts'
import { stoneMark } from '../src/lib/stone-mark.ts'

const [bath, mill, lotus] = pools
function stroke(net, t, ...points) {
  net.begin()
  for (let k = 1; k < points.length; k++) net.cut(points[k - 1], points[k], t)
  return net.finish()
}

test('a dry incision only fills after it is joined to the spring, in either direction', () => {
  const net = new Channels()
  assert(net.wet(mouth, 0))
  assert.equal(net.wet(bath, 0), false)
  assert(stroke(net, 0, bath, lotus))
  assert.equal(net.wet(lotus, 100), false)
  assert(stroke(net, 1, bath, mouth))
  assert(!net.wet(bath, 1))
  assert(net.wet(bath, 1.7))
  assert(!net.wet(lotus, 1.3))
  assert(net.wet(lotus, 2.4))
  assert(!net.wet(mill, 2.4))
  assert(net.fills[2] > net.fills[0])
})

test('the wheel needs water at the outlet before it can turn', () => {
  const net = new Channels()
  stroke(net, 0, mouth, { x: -1.5, z: -0.6 }, mill)
  assert.equal(net.fills[0], Infinity)
  assert(net.fills[1] < net.spill && net.spill < 2)
  const expected = net.spill
  stroke(net, 3, spring, lotus)
  assert.equal(net.spill, expected)
  assert(net.wet(lotus, 6))
  net.undo()
  assert.equal(net.fills[2], Infinity)
  assert(net.wet(mill, 6))
})

test('repeat taps and off-rock drags do not consume undo, reset is reversible', () => {
  const net = new Channels()
  assert(!stroke(net, 0, spring, spring))
  assert(!stroke(net, 0, { x: -12, z: 0 }, { x: -14, z: 12 }))
  assert.equal(net.canUndo, false)
  assert(stroke(net, 1, mouth, bath, lotus, mill))
  assert(!stroke(net, 2, mouth, bath, lotus, mill))
  const depth = net.cuts.slice()
  net.reset()
  assert.equal(net.marked, false)
  assert.deepEqual(net.fills, [Infinity, Infinity, Infinity])
  net.undo()
  assert.deepEqual(net.cuts, depth)
  assert(net.fills.every((t) => t < 0))
  net.undo()
  assert.equal(net.marked, false)
  assert.equal(net.canUndo, false)
})

test('a lake visit preserves the exact river. Old engravings survive reset and bad data', () => {
  const data = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => data.get(key),
      setItem: (k, v) => data.set(k, v),
      removeItem: (k) => data.delete(k),
    },
  })
  data.set('buft.stone.v1', JSON.stringify({ relief: btoa('a'.repeat(6400)) }))
  assert.equal(stoneMark().relief[0], 97)
  const net = new Channels()
  stroke(net, 0, mouth, { x: -1.23, z: 0.8 }, lotus)
  assert(storeCuts(net))
  const relief = stoneMark().relief
  assert(relief.some(Boolean))
  assert.equal(relief[0], 0)
  const broughtBack = new Channels(readCuts())
  assert.deepEqual(broughtBack.cuts, net.cuts)
  assert(broughtBack.wet(lotus, 0))
  broughtBack.reset()
  assert(storeCuts(broughtBack))
  assert.equal(stoneMark().relief[0], 97)
  data.set('buft.spring.v1', '{')
  assert.equal(readCuts(), null)
  assert.equal(stoneMark().relief[0], 97)
  Object.defineProperty(globalThis, 'localStorage', {
    get() {
      throw new Error('blocked')
    },
  })
  assert.equal(readCuts(), null)
  assert(!storeCuts(net))
})

test('a maple leaf can travel a crooked channel, never across dry land', async () => {
  const { spout } = await import('../src/components/spring/channels.ts')
  const net = new Channels()
  const points = [
    mouth,
    { x: 1.7, z: -1.74 },
    { x: 2.1, z: 0.5 },
    { x: -1.34, z: 0.26 },
    mill,
  ]
  stroke(net, 0, ...points)
  assert.equal(net.drift(spout, 0.33).length, 0)
  const trail = net.drift(spout, 6)
  assert(trail.length > 130)
  assert(trail.every((p) => net.wet(p, 6)))
  assert(trail.some((p) => p.x > 1.8))
  net.undo()
  assert.equal(net.drift(spout, 10).length, 0)
})
