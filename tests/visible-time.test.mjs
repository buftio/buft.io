import { test } from 'node:test'
import assert from 'node:assert/strict'
import { measurePage } from '../src/lib/visit.ts'

test('visible intervals pause on hide, resume on restore and flush once on navigation', (t) => {
  const events = []
  let now = 0
  const page = new EventTarget()
  const tab = new EventTarget()
  const stubs = {
    document: page,
    window: tab,
    location: { origin: 'https://buft.io' },
    innerWidth: 1100,
    navigator: {},
    performance: { now: () => now },
    sessionStorage: { getItem: () => null, setItem: () => {} },
    fetch: async (url, { body }) => {
      assert.equal(url, '/api/visit')
      events.push(JSON.parse(body))
    },
  }
  for (const [key, value] of Object.entries(stubs)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous)
      else delete globalThis[key]
    })
  }
  const visibility = (hidden) => {
    page.hidden = hidden
    page.dispatchEvent(new Event('visibilitychange'))
  }
  const end = measurePage('epam')
  now = 4100
  visibility(true)
  tab.dispatchEvent(new Event('pagehide'))
  now += 15000
  visibility(false)
  tab.dispatchEvent(new Event('pageshow'))
  now += 2030
  end()
  now += 2000
  visibility(true)
  assert.deepEqual(
    events.map((e) => e.elapsed),
    [4100, 2030],
  )
  assert.equal(events[0].id, events[1].id)
  assert(events.every((e) => e.page === 'epam' && e.action === 'time'))
  const close = measurePage('cv')
  now += 800
  visibility(false)
  now += 440
  close()
  assert.equal(events.at(-1).page, 'cv')
  assert.equal(events.at(-1).elapsed, 440)
  navigator.globalPrivacyControl = true
  const stop = measurePage('home')
  now += 500
  stop()
  assert.equal(events.length, 3)
})
