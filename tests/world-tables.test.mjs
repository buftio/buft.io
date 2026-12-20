import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { projects } from '../src/lib/projects.ts'
import { banks } from '../src/travel/banks.ts'
import { crossings } from '../src/travel/framing.ts'
import { tuning } from '../src/travel/worlds.ts'

const ids = projects.map((p) => p.id)
const sorted = (list) => [...list].sort()

test('the river passes every world exactly once', () => {
  assert.deepEqual(sorted(banks.map((bank) => bank.from)), sorted(ids))
  assert.deepEqual(sorted(banks.map((bank) => bank.left)), sorted(ids))
  assert.deepEqual(sorted(banks.map((bank) => bank.right)), sorted(ids))
})

test('crossing pairs name two worlds in project order, or they fall back to light', () => {
  for (const pair of Object.keys(crossings)) {
    const [from, to, ...rest] = pair.split('/')
    assert.equal(rest.length, 0, pair)
    assert.ok(ids.includes(from) && ids.includes(to), pair)
    assert.ok(ids.indexOf(from) < ids.indexOf(to), pair)
  }
})

test('every world brings its travel tuning, reachable without a bundler', () => {
  assert.deepEqual(sorted(Object.keys(tuning)), sorted(ids))
})

test('lint keeps every world from importing each of the others', () => {
  const lint = JSON.parse(readFileSync('.oxlintrc.json', 'utf8'))
  for (const id of ids) {
    const block = lint.overrides.find((o) =>
      o.files.includes(`src/worlds/${id}/**`),
    )
    assert.ok(block, `.oxlintrc.json has no boundary block for ${id}`)
    const groups = block.rules['no-restricted-imports'][1].patterns.flatMap(
      (p) => p.group,
    )
    for (const other of ids.filter((o) => o !== id))
      assert.ok(groups.includes(`**/${other}/**`), `${id} may import ${other}`)
  }
})

test('node reaches every lib/ file without a bundler', async () => {
  for (const file of readdirSync('src/lib', {
    recursive: true,
    withFileTypes: true,
  })) {
    if (file.isFile()) await import(`../${file.parentPath}/${file.name}`)
  }
})
