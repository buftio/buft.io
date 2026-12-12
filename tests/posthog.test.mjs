import { test } from 'node:test'
import assert from 'node:assert/strict'
import { captureEvent, collect } from '../src/lib/posthog.ts'

const view = {
  id: crypto.randomUUID(),
  device: 'Desktop',
  source: 'LinkedIn',
  action: 'view',
  page: 'glite',
  target: '',
}
function input(fields = {}, headers = {}) {
  const body = JSON.stringify({ ...view, ...fields })
  return new Request('https://buft.io/api/visit', {
    method: 'POST',
    body,
    headers: {
      'content-type': 'application/json',
      'content-length': String(body.length),
      origin: 'https://buft.io',
      ...headers,
    },
  })
}

test('maps actual project views to canonical pages and limits event fields', () => {
  const result = captureEvent({
    ...view,
    url: 'https://example.com/private?q=secret',
    email: 'private@example.org',
  })
  assert.equal(result.event, '$pageview')
  assert.equal(result.properties.$current_url, 'https://buft.io/p/glite2025')
  assert.equal(result.properties.project, 'glite')
  assert.equal(result.session_id, view.id)
  assert.equal(result.distinct_id, view.id)
  assert.equal(result.options.process_person_profile, false)
  assert(!JSON.stringify(result).includes('private'))
  assert.equal(
    captureEvent({ ...view, page: 'carving' }).properties.$pathname,
    '/play/carving',
  )
  assert.equal(
    captureEvent({ ...view, page: 'home', action: 'cv' }).event,
    'cv_opened',
  )
  assert.equal(
    captureEvent({ ...view, page: 'carving', action: 'revealed' }).event,
    'shrine_revealed',
  )
  assert.equal(
    captureEvent({ ...view, page: 'home', action: 'shrine', target: 'stone' })
      .event,
    'shrine_clicked',
  )
  assert.equal(
    captureEvent({ ...view, action: 'contact', target: 'email' }).event,
    'contact_clicked',
  )
})

test('rejects free-form values, invented paths and invalid event combinations', () => {
  for (const fields of [
    { source: 'secret.example.org' },
    { id: 'guest' },
    { device: 'mine' },
    { page: 'bad' },
    { action: '$identify' },
    { action: 'contact', target: 'private@example.com' },
    { action: 'revealed' },
    { action: 'shrine', target: 'cv' },
    { action: 'view', target: 'bad' },
  ])
    assert.equal(captureEvent({ ...view, ...fields }), undefined)
})

test('honors opt-outs, origin, content and deployment constraints before forwarding', async (t) => {
  const spy = t.mock.method(globalThis, 'fetch', () => {
    throw Error('unexpected network')
  })
  for (const headers of [
    { dnt: '1' },
    { 'sec-gpc': '1' },
    { 'user-agent': 'Examplebot' },
  ])
    assert.equal(
      (await collect(input({}, headers), 'phc_test', 'us')).status,
      204,
    )
  assert.equal(
    (
      await collect(
        input({}, { origin: 'https://example.org' }),
        'phc_test',
        'us',
      )
    ).status,
    403,
  )
  assert.equal(
    (await collect(input({}, { 'content-length': '1000' }), 'phc_test', 'us'))
      .status,
    400,
  )
  assert.equal((await collect(input(), undefined, 'us')).status, 503)
  assert.equal((await collect(input(), 'phc_test', 'other')).status, 503)
  assert.equal(spy.mock.callCount(), 0)
})

test('uses regional Capture v1, checks the individual result and never forwards browser headers', async (t) => {
  const sent = []
  let outcome = 'ok'
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    const event = JSON.parse(opts.body).batch[0]
    sent.push({
      url,
      redirect: opts.redirect,
      headers: new Headers(opts.headers),
      event,
    })
    return Response.json({ results: { [event.uuid]: { result: outcome } } })
  })
  const headers = {
    cookie: 'secret',
    'user-agent': 'my browser',
    'cf-connecting-ip': '192.0.2.1',
  }
  assert.equal(
    (await collect(input({}, headers), 'phc_test', 'eu')).status,
    204,
  )
  assert.equal(sent[0].redirect, 'manual')
  assert.equal(sent[0].url, 'https://eu.i.posthog.com/i/v1/analytics/events')
  assert.equal(sent[0].headers.get('Authorization'), 'Bearer phc_test')
  assert.equal(sent[0].headers.has('cookie'), false)
  assert.equal(sent[0].headers.has('cf-connecting-ip'), false)
  assert.notEqual(sent[0].headers.get('user-agent'), 'my browser')
  outcome = 'drop'
  assert.equal((await collect(input(), 'phc_test', 'us')).status, 502)
  assert.equal(sent[1].url, 'https://us.i.posthog.com/i/v1/analytics/events')
})

test('game outcomes and visible time accept only defined fields and durations', () => {
  const event = (fields) => captureEvent({ ...view, ...fields })
  const duration = { action: 'time', page: 'cv', elapsed: 7200 }
  assert.equal(event(duration).event, 'page_visible')
  assert.equal(event(duration).properties.visible_ms, 7200)
  for (const elapsed of [-1, 0, null, '1', 1.1, 1_800_001])
    assert.equal(event({ ...duration, elapsed }), undefined)
  assert.equal(event({ page: 'cv' }).properties.$pathname, '/cv')
  assert.equal(event({ page: 'thanks' }).properties.$pathname, '/thanks')
  assert.equal(event({ action: 'cv', page: 'cv' }).event, 'cv_opened')
  assert.equal(event({ action: 'cv' }), undefined)
  assert.equal(
    event({ action: 'shrine', page: 'cv', target: 'stone' }),
    undefined,
  )
  assert.equal(
    event({ action: 'start', page: 'carving' }).event,
    'game_started',
  )
  assert.equal(event({ action: 'start', page: 'home' }), undefined)
  assert.equal(
    event({ action: 'finish', target: 'won' }).event,
    'game_finished',
  )
  assert.equal(
    event({ action: 'finish', target: 'lost' }).properties.target,
    'lost',
  )
  assert.equal(event({ action: 'finish', target: 'unfinished' }), undefined)
  assert.equal(
    event({ action: 'finish', target: 'won', page: 'carving' }),
    undefined,
  )
  assert(!('visible_ms' in event({ elapsed: 42 }).properties))
})
