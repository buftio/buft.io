import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Block, strike } from '../src/components/carving/block.ts'
import {
  chunks,
  extent,
  stock,
  sample,
} from '../src/components/carving/field.ts'
import { Score } from '../src/components/carving/score.ts'
import { Pose, point, sweep, cos } from '../src/components/carving/pose.ts'
import { Surface } from '../src/components/carving/surface.ts'
import { remember, loadCarving } from '../src/components/carving/keepsake.ts'
import { stoneMark } from '../public/play/carving/memory.js'

const top = { x: 0, y: 100, z: 0 }
const down = { x: 0, y: -1, z: 0 }
function dab(block, tool, from = top, direction = down, pressure = 1) {
  const h = block.hit(from, direction)
  if (!h) return false
  block.begin()
  block.cut(strike(h, direction, tool, pressure))
  return block.finish()
}
function mesh(block) {
  const builder = new Surface()
  let volume = 0,
    triangles = 0
  for (let j = 0; j < chunks; j++) {
    const {
      vertices,
      positions: p,
      indices,
      length,
    } = builder.build(block.field, j)
    for (let k = 0; k < length; k += 3) {
      triangles++
      const a = 3 * indices[k],
        b = 3 * indices[k + 1],
        c = 3 * indices[k + 2]
      assert(Math.max(a, b, c) < vertices * 3)
      const x = p[b] - p[a],
        y = p[b + 1] - p[a + 1],
        z = p[b + 2] - p[a + 2]
      const u = p[c] - p[a],
        v = p[c + 1] - p[a + 1],
        w = p[c + 2] - p[a + 2]
      const nx = y * w - z * v,
        ny = z * u - x * w,
        nz = x * v - y * u
      assert(nx * nx + ny * ny + nz * nz > 1e-13)
      volume += (nx * p[a] + ny * p[a + 1] + nz * p[a + 2]) / 6
    }
  }
  return { volume, triangles }
}

test('all six faces belong to one solid, and the two chisels leave distinct sections', () => {
  const b = new Block()
  for (const key of ['x', 'y', 'z'])
    for (const sign of [-1, 1]) {
      const hit = b.hit(
        { x: 0, y: 0, z: 0, [key]: sign * 110 },
        { x: 0, y: 0, z: 0, [key]: -sign },
      )
      assert(Math.abs(hit.point[key] - sign * extent) < 0.001)
      assert(Math.abs(hit.normal[key] - sign) < 0.001)
    }
  const a = mesh(b)
  assert(a.volume > (extent * 2) ** 3 * 0.99)
  const c = new Block(),
    p = new Block()
  dab(b, 'roundel')
  dab(c, 'chisel')
  dab(p, 'chisel', top, down, 0.4)
  assert(b.hit(top, down).point.y < c.hit(top, down).point.y - 5)
  assert(p.hit(top, down).point.y > c.hit(top, down).point.y)
  assert.equal(c.hit({ ...top, x: 5 }, down).point.y, extent)
  assert(b.hit({ ...top, x: 5 }, down).point.y < extent - 7)
  assert(mesh(b).volume < a.volume - 1500)
})

test('taps across a new face square up the cut plane, including an oblique split', () => {
  for (const angle of [0, 0.174, 0.29, Math.PI / 4, 0.91, Math.PI / 2]) {
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    const b = new Block()
    b.begin()
    b.cleave({ x: c, y: 0, z: s }, 23.845)
    b.finish()
    for (const offset of [-39, -31, 0, 33, 38]) {
      const hit = b.hit(
        { x: 120 * c - offset * s, y: 25, z: 120 * s + offset * c },
        { x: -c, y: 0, z: -s },
      )
      const p = new Pose()
      p.face(hit, b)
      const alignment = -p.ray.x * c - p.ray.z * s
      assert(alignment > Math.cos(Math.PI / 360), 'missed the cut at ' + offset)
    }
  }
})

test('opposite scoops meet in a tunnel without deleting the roof above it', () => {
  const b = new Block(),
    pose = new Pose()
  const center = point(0, 0)
  pose.face(pose.hit(b, center), b)
  const dig = () => {
    for (let i = 0; i < 6; i++) {
      b.begin()
      assert(sweep(b, pose, 'roundel', center, center).volume > 0)
      b.finish()
    }
  }
  dig()
  assert(pose.hit(b, center))
  pose.turn(Math.PI, 0)
  assert.equal(pose.hit(b, center).point.y, -extent)
  dig()
  assert.equal(pose.hit(b, center), null)
  pose.turn(Math.PI, 0)
  assert.equal(pose.hit(b, center), null)
  for (let y = -59; y < 60; y++) assert(sample(b.field, 0, y, 0) > 0)
  assert(sample(b.field, 0, 0, -25) < 0)
  assert(sample(b.field, 0, 0, 25) < 0)
  assert(mesh(b).triangles > mesh(new Block()).triangles)
  assert(b.undo())
  assert(pose.hit(b, center))
  assert(b.undo(true))
  assert.equal(pose.hit(b, center), null)
})

test('a carved side pocket has a floor, overhang and back wall', () => {
  const b = new Block()
  const left = { x: -100, y: 27, z: 0 }
  const right = { x: 1, y: 0, z: 0 }
  for (let i = 0; i < 6; i++) dab(b, 'roundel', left, right)
  assert(b.hit(left, right).point.x > 0)
  assert(sample(b.field, -15, 27, 0) > 0)
  assert(sample(b.field, -15, 49, 0) < 0)
  assert(sample(b.field, -15, 2, 0) < 0)
  assert(sample(b.field, 39, 27, 0) < 0)
  assert.equal(b.hit({ ...top, x: -15 }, down).point.y, extent)
})

test('backtracking cuts again in the same gesture, while holding still cannot drill', () => {
  for (const tool of ['chisel', 'roundel']) {
    const b = new Block(),
      pose = new Pose()
    const center = point(0, 0)
    pose.face(pose.hit(b, center), b)
    const a = point(-1.1, 0),
      z = point(1.1, 0)
    b.begin()
    sweep(b, pose, tool, a, z)
    const depth = extent - pose.surface(b, center).point.y
    const after = b.field.slice()
    for (let i = 0; i < 15; i++) sweep(b, pose, tool, z, z)
    assert(b.field.every((v, i) => v === after[i]))
    sweep(b, pose, tool, z, a)
    assert(extent - pose.surface(b, center).point.y > depth * 1.9)
    b.finish()
    b.undo()
    assert(!b.marked)
    assert(b.field.every((v, i) => v === stock[i]))
  }
})

test('a long path cuts across tile edges without skipping material at low frame rates', () => {
  for (const tool of ['chisel', 'roundel']) {
    const b = new Block(),
      pose = new Pose()
    pose.face(pose.hit(b, point(0, 0)), b)
    b.begin()
    sweep(b, pose, tool, point(-2.3, 0), point(2.3, 0))
    b.finish()
    for (let i = -56; i < 57; i++) assert(sample(b.field, i, extent - 1, 0) > 0)
    assert.equal(b.hit({ ...top, z: 20 }, down).point.y, extent)
  }
})

test('turning does not edit the cube. Reset, undo, redo and storage preserve exact solid and orientation', () => {
  const data = new Map()
  globalThis.localStorage = {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  }
  const old = JSON.stringify({ saved: 1, relief: btoa('x'.repeat(80 * 80)) })
  data.set('buft.stone.v1', old)
  const b = new Block(),
    pose = new Pose()
  dab(b, 'roundel')
  const before = b.field.slice()
  pose.turn(-2.61, 0.45)
  assert(remember(b, pose))
  assert(stoneMark().free)
  assert(stoneMark().relief.some(Boolean))
  assert.equal(stoneMark().relief[0], 0)
  const record = loadCarving()
  const copy = new Block(record.saved)
  assert(new Pose(record.rotation).rotation.angleTo(pose.rotation) < 1e-5)
  assert(copy.field.every((v, i) => v === before[i]))
  b.reset()
  assert(!b.marked)
  b.undo()
  assert(b.marked)
  assert(b.field.every((v, i) => v === before[i]))
  b.undo(true)
  assert(!b.marked)
  remember(b, pose)
  assert.equal(loadCarving(), null)
  assert.equal(data.get('buft.stone.v1'), old)
  for (const broken of [
    '{',
    '{"depth":7}',
    '{"depth":"AA=="}',
    '{"depth":"00FFFF"}',
  ]) {
    data.set('buft.carving.v1', broken)
    assert.equal(loadCarving(), null)
  }
  assert.equal(stoneMark().relief[0], 120)
})

test('a single bridge supports an overhang. Only its last cut releases the whole piece and undo brings it back', () => {
  const block = new Block()
  const pose = new Pose()
  const mid = point(0, 0)
  pose.face(pose.hit(block, mid), block)
  const flakes = []
  const pass = () => {
    block.begin()
    sweep(block, pose, 'roundel', point(-1.18, -2.62), point(-1.18, 2.62))
    block.finish((piece) => flakes.push(piece))
  }
  for (let i = 0; i < 10; i++) pass()
  assert.equal(flakes.length, 0)
  assert(pose.hit(block, point(-1.66, 0)))
  for (let i = 0; i < 6; i++) {
    const before = block.field.slice()
    pass()
    if (flakes.length) {
      assert(flakes[0].size > 62000)
      assert(!pose.hit(block, point(-1.66, 0)))
      assert(pose.hit(block, point(0.36, 0)))
      const after = block.field.slice()
      assert(block.undo())
      assert(block.field.every((v, i) => v === before[i]))
      assert(block.undo(true))
      assert(block.field.every((v, i) => v === after[i]))
      break
    }
  }
  assert.equal(flakes.length, 1)
})

test('only a straight edge-to-edge score splits the block and the offcut is one undo', () => {
  const scenarios = [
    {
      path: [
        [-1.72, 1],
        [0.15, 1],
        [1.6, 1],
      ],
    },
    {
      path: [
        [-1.16, 1],
        [2.25, 1],
      ],
    },
    {
      path: [
        [-1.72, 1],
        [0, 0.73],
        [2.2, 1],
      ],
    },
    {
      path: [
        [-1.72, 1],
        [0.15, 1.025],
        [2.21, 1],
      ],
      split: true,
    },
    {
      path: [
        [1.72, 1],
        [-2, 1],
      ],
      split: true,
    },
  ]
  for (const { path, split = false } of scenarios) {
    const block = new Block(),
      pose = new Pose(),
      score = new Score()
    pose.face(pose.hit(block, point(0, 0)), block)
    block.begin()
    let last
    for (const [x, y] of path) {
      const p = point(x, y / cos)
      score.move(p, sweep(block, pose, 'chisel', last ?? p, p).volume)
      last = p
    }
    const line = score.plane(block, pose)
    assert.equal(!!line?.split, split)
    if (line?.split) block.cleave(line.axis, line.offset)
    let dropped = 0
    block.finish((piece) => {
      dropped += piece.size
    })
    assert.equal(dropped > 40000, split)
    assert.equal(pose.hit(block, point(0, 1.45 / cos)) === null, split)
    assert(pose.hit(block, point(0.21, 0)))
    assert(block.undo())
    assert.equal(block.marked, false)
    assert(!block.field.some((v, i) => v !== stock[i]))
  }
})

test('a small bevel releases at the end of a deliberate cut across a corner', () => {
  const block = new Block(),
    pose = new Pose(),
    score = new Score()
  pose.face(pose.hit(block, point(0, 0)), block)
  const corner = point(1.7, 1.7 / cos)
  const a = point(1.72, 1.42 / cos)
  const b = point(1.39, 1.75 / cos)
  const c = point(0.94, 2.2 / cos)
  block.begin()
  score.move(a, sweep(block, pose, 'chisel', a, a).volume)
  score.move(b, sweep(block, pose, 'chisel', a, b).volume)
  assert(!score.plane(block, pose)?.split)
  score.move(c, sweep(block, pose, 'chisel', b, c).volume)
  const line = score.plane(block, pose)
  assert(line?.split)
  block.cleave(line.axis, line.offset)
  const loose = []
  block.finish((part) => loose.push(part))
  assert.equal(loose.length, 1)
  assert(!pose.hit(block, corner))
  assert(pose.hit(block, point(1.1, 1.1 / cos)))
  assert(block.undo())
  assert(pose.hit(block, corner))
})

test('intersecting cuts preserve two incident triangles per edge, even across tile borders', () => {
  const b = new Block(),
    pose = new Pose()
  let seed = 6169
  const random = () => {
    seed = (seed * 48271) % 2147483647
    return seed / 2147483647
  }
  const tip = () =>
    point(random() * 4.5 - 2.25, random() * 4.5 - 2.25, 0.5 + random() * 0.83)
  for (let k = 0; k < 26; k++) {
    pose.turn(random() * 2.1 - 0.92, random() * 1.3 - 0.72)
    b.begin()
    sweep(b, pose, k % 3 ? 'roundel' : 'chisel', tip(), tip())
    b.finish()
  }
  const builder = new Surface(true)
  const edges = new Map()
  for (let id = 0; id < chunks; id++) {
    const { length, indices, ids } = builder.build(b.field, id)
    for (let i = 0; i < length; i++) {
      const a = ids[indices[i]],
        c = ids[indices[i % 3 === 2 ? i - 2 : i + 1]]
      assert.notEqual(a, c)
      const key = Math.min(a, c) * b.field.length + Math.max(a, c)
      edges.set(key, (edges.get(key) || 0) + 1)
    }
  }
  assert(edges.size > 180000)
  for (const n of edges.values()) assert.equal(n, 2)
})
