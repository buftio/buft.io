import { test } from 'node:test'
import assert from 'node:assert/strict'
import { visitSource } from '../src/lib/referrals.ts'
import { track } from '../src/lib/visit.ts'
import { captureEvent } from '../src/lib/posthog.ts'

const site = new URL('https://buft.io/p/epam2021')
test('the browser and Worker agree on named sources, including showcase subdomains', () => {
  for (const [referrer, source] of [
    ['https://discourse.threejs.org/t/example/42', 'Three.js'],
    ['https://threejs.org/', 'Three.js'],
    ['https://tympanus.net/codrops/', 'Codrops'],
    ['https://www.awwwards.com/', 'Awwwards'],
    ['https://thefwa.com/', 'FWA'],
    ['https://recent.design/', 'Recent'],
    ['https://news.ycombinator.com/', 'Hacker News'],
    ['https://old.reddit.com/r/threejs', 'Reddit'],
    ['https://t.co/x', 'X'],
    ['https://github.com/buftio', 'GitHub'],
    ['https://lnkd.in/example', 'LinkedIn'],
    ['https://www.google.co.uk/', 'Google'],
    ['https://buft.io/cv', 'Direct'],
    ['', 'Direct'],
    ['https://notthreejs.org/', 'Other'],
    ['https://threejs.org.example.org/', 'Other'],
    ['https://example.org/?from=awwwards.com', 'Other'],
    ['invalid', 'Other'],
  ]) {
    const actual = visitSource(referrer, site)
    assert.equal(actual, source, referrer)
    const captured = captureEvent({
      source: actual,
      id: crypto.randomUUID(),
      device: 'Mobile',
      action: 'view',
      page: 'epam',
      target: '',
    })
    assert.equal(captured.properties.source, source)
  }
})

test('known tags label shared links even if referrers are missing or shortened', () => {
  const tagged = (tag) => new URL('https://buft.io/?utm_source=' + tag)
  assert.equal(visitSource('', tagged('threejs')), 'Three.js')
  assert.equal(visitSource('https://t.co/x', tagged('CoDrops')), 'Codrops')
  assert.equal(visitSource('https://github.com', tagged('private')), 'GitHub')
  assert.equal(visitSource('', tagged('private')), 'Direct')
})

test('the initial source persists through exploration, then expires without leaking URLs', (t) => {
  const events = []
  const saved = new Map()
  let now = 100
  t.mock.method(Date, 'now', () => now)
  const stubs = {
    document: { referrer: 'https://discourse.threejs.org/private?secret=1' },
    location: new URL('https://buft.io/p/epam2021?utm_source=private'),
    innerWidth: 800,
    navigator: {},
    sessionStorage: {
      getItem: (k) => saved.get(k),
      setItem: (k, v) => saved.set(k, v),
    },
    fetch: async (url, options) => {
      assert.equal(url, '/api/visit')
      assert.equal(options.referrerPolicy, 'no-referrer')
      assert.equal(options.credentials, 'omit')
      events.push(JSON.parse(options.body))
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
  track('view', 'epam')
  document.referrer = site.href
  location.search = '?utm_source=fwa'
  track('view', 'glite')
  track('contact', 'glite', 'github')
  assert.doesNotMatch(
    JSON.stringify([events, ...saved.values()]),
    /private|secret|threejs\.org/,
  )
  assert.equal(events.length, 3)
  assert(
    events.every(
      (e) =>
        e.id === events[0].id &&
        captureEvent(e).properties.source === 'Three.js',
    ),
  )
  now += 30 * 60_000
  track('view', 'home')
  assert.notEqual(events.at(-1).id, events[0].id)
  assert.equal(events.at(-1).source, 'FWA')
})
