import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BANKS,
  ROCKET,
  TILES,
  GATE_TIME,
  build,
  connectBanks,
  grab,
  newGame,
  register,
  release,
  remove,
  step,
  isOpen,
} from '../src/components/kontur/factory.ts'
import {
  nextJob,
  perform,
  needsPermit,
} from '../src/components/kontur/orders.ts'
import { key, sites } from '../src/components/kontur/map.ts'
import {
  connect,
  nextRoute,
  routes,
  linkCost,
} from '../src/components/kontur/routes.ts'

function trade() {
  const g = newGame()
  const wait = (ok, seconds = 7) => {
    for (let i = 0; i < seconds * 60 && !ok(); i++) step(g, 1 / 60)
    assert.ok(ok(), 'late at ' + g.time.toFixed(1) + 's')
  }
  const deliver = (source, site) => {
    let item
    wait(() => {
      item =
        source === 'belt'
          ? g.belts.get(key(2, 2)).items[0]
          : sites[source].ports.flatMap((p) => g.piles.get(key(p.x, p.y)))[0]
      return !!item
    })
    assert.ok(grab(g, item.id))
    const { x, y } = sites[site]
    assert.equal(release(g, x, y), 'taken')
  }
  wait(() => g.time >= 1)
  register(g)
  deliver('belt', 'shop')
  deliver('shop', 'tax')
  deliver('belt', 'shop')
  deliver('shop', 'tax')
  deliver('business', 'tax')
  wait(() => g.minted)
  return { g, wait, deliver }
}

test('a tomato is already on the first belt, including when the first frame is still', () => {
  const g = newGame()
  const front = () => g.belts.get(key(2, 2)).items[0]
  const starter = front()
  assert.equal(starter.kind, 'tomato')
  for (let i = 0; i < 3600; i++) step(g, 1 / 60)
  assert.equal(front(), starter)
  assert.equal(g.sold, false)
  assert.equal(g.registered, false)
})

test('one tax payment can connect all three local runs, then trade can power the launch', () => {
  const { g, wait, deliver } = trade()
  assert.equal(g.wallet, 0)
  assert.equal(g.tiles, 0)
  assert.equal(connect(g, routes[0]), false)
  deliver('tax', 'workshop')
  assert.equal(g.tiles, TILES)
  for (const lane of routes.slice(0, 3)) {
    assert.equal(lane, nextRoute(g))
    assert.equal(connect(g, lane), true)
    assert.equal(connect(g, lane), false)
  }
  assert.equal(g.tiles, 0)
  for (let n = 1; n <= BANKS; n++) {
    deliver('tax', 'bank')
    assert.equal(g.wallet, n)
  }
  connectBanks(g)
  assert.equal(g.banks, true)
  assert.equal(g.wallet, 0)
  const stock = g.tiles
  connectBanks(g)
  assert.equal(g.tiles, stock, 'only one reward')
  assert.equal(nextRoute(g), undefined)
  deliver('tax', 'booth')
  assert.ok(isOpen(g))
  for (const lane of routes.slice(3)) assert.ok(connect(g, lane))
  wait(() => g.launched, GATE_TIME + 24)
  assert.ok(g.at.passed > 0)
  assert.ok(g.imported)
  assert.equal(g.rocket, ROCKET)
  assert.ok(g.time < 55)
  assert.equal(nextRoute(g), undefined)
})

test('a shortcut uses only missing tiles and leaves custom belts and stock alone on failure', () => {
  const { g, deliver } = trade()
  deliver('tax', 'workshop')
  assert.ok(build(g, 3, 2, 1))
  assert.equal(linkCost(g, routes[0]), 1)
  const stock = g.tiles
  assert.equal(connect(g, routes[2]), false)
  assert.equal(g.tiles, stock)
  assert.ok(connect(g, routes[0]))
  assert.equal(g.tiles, stock - 1)
  assert.equal(g.belts.get(key(3, 2)).dir, 1)
  assert.ok(remove(g, 3, 2))
  assert.equal(g.tiles, stock)
  assert.equal(nextRoute(g), routes[0])
  assert.ok(connect(g, routes[0]))
  assert.equal(g.belts.get(key(3, 2)).dir, 0)
})

test('a closed border cannot eat tiles or be crossed by a shortcut', () => {
  const { g } = trade()
  g.tiles = 24
  for (const lane of routes.slice(0, 3)) assert.ok(connect(g, lane))
  g.wallet = BANKS
  connectBanks(g)
  g.opened = true
  const before = g.tiles
  assert.equal(connect(g, routes[3]), false)
  assert.equal(g.tiles, before)
  assert.equal(g.belts.has(key(18, 4)), false)
})

test('the guide never charges for a second gate when enough fruit is on the way', () => {
  const g = newGame()
  g.registered = g.banks = g.opened = g.minted = g.imported = true
  g.tiles = 100
  g.gate = GATE_TIME
  for (const route of routes) assert.ok(connect(g, route))
  step(g, 1 / 60)
  g.gate = 0
  g.rocket = ROCKET - 8
  const truck = { kind: 'car', p: 0.47, n: 1, id: 564 }
  g.belts.get(key(18, 4)).items.push(truck)
  assert.equal(needsPermit(g), true)
  g.belts.get(key(15, 4)).items.push(g.belts.get(key(18, 4)).items.pop())
  assert.equal(needsPermit(g), false)
  assert.equal(nextJob(g), undefined)
})

test('a player can pause after customs closes and resume delivery with the keyboard', () => {
  const g = newGame()
  register(g)
  let expired = false
  let builds = 0
  for (let n = 0; n < 90 * 60 && !g.launched; n++) {
    step(g, 1 / 60)
    if (n % 24) continue
    if (g.wallet === BANKS && !g.banks) connectBanks(g)
    const job = nextJob(g)
    if (!job) continue
    if (job.route?.id === 'imports' && !expired) {
      for (let i = 0; i < (GATE_TIME + 1) * 60; i++) step(g, 1 / 60)
      expired = true
      assert.equal(perform(g, job), false)
      assert.equal(nextJob(g).site, 'booth')
      continue
    }
    assert.ok(perform(g, job), job.label)
    if ('route' in job) builds++
  }
  assert.ok(expired)
  assert.ok(g.openings >= 2)
  assert.equal(g.launched, true)
  assert.equal(builds, 6)
  assert.equal(nextJob(g), undefined)
})
