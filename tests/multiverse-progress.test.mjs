import assert from 'node:assert/strict'
import { test } from 'node:test'
import { captureEvent } from '../src/lib/posthog.ts'
import { followProgress } from '../src/toys/multiverse/progress.ts'
import { Run } from '../src/toys/multiverse/run.ts'
import { chapters } from '../src/toys/multiverse/story/index.ts'

const visit = {
  id: crypto.randomUUID(),
  source: 'LinkedIn',
  device: 'Desktop',
  page: 'multiverse',
}
function observe(run) {
  const events = []
  const progress = followProgress(run, (action, target = '') => {
    const result = captureEvent({ ...visit, action, target })
    assert.equal(result.properties.$pathname, '/play/multiverse')
    assert.equal(result.properties.project, undefined)
    events.push([result.event, result.properties.target])
  })
  return { ...progress, events }
}

test('a title, cancelled restart or intro alone is not play', () => {
  const run = new Run()
  const { play, stop, events } = observe(run)
  run.update({ ready: true, flat: true, canResume: true })
  run.start()
  assert.equal(run.view.panel, 'restart')
  assert.deepEqual(events, [['multiverse_ready', 'map']])
  run.start()
  play()
  run.skip()
  assert.deepEqual(events.splice(1), [
    ['multiverse_launched', 'new'],
    ['multiverse_chapter_entered', 'stone'],
  ])
  play()
  play()
  run.inspect(run.area.spots[0])
  run.close()
  run.cross()
  run.cross()
  run.skip()
  assert.deepEqual(events.slice(1), [
    ['game_started', undefined],
    ['multiverse_chapter_completed', 'stone'],
    ['multiverse_chapter_entered', 'cafe'],
  ])
  run.title()
  run.start(true)
  run.inspect(run.area.spots[0])
  play()
  assert.deepEqual(events.slice(4), [
    ['multiverse_launched', 'resume'],
    ['multiverse_chapter_entered', 'cafe'],
    ['game_started', undefined],
  ])
  stop()
  const count = events.length
  run.cross()
  assert.equal(events.length, count)
})

test('all crossings report the chapter left, and each chosen ending counts once', () => {
  const run = new Run()
  const { events } = observe(run)
  run.start()
  run.skip()
  for (let i = 1; i < chapters.length; i++) {
    run.cross(true)
    run.skip()
  }
  run.end('wall')
  assert.equal(run.view.mode, 'play')
  run.end('turns')
  run.skip()
  run.skip()
  const targets = (name) => events.filter(([e]) => name === e).map(([, t]) => t)
  const entered = targets('multiverse_chapter_entered')
  assert.equal(entered.length, chapters.length)
  assert.deepEqual(
    targets('multiverse_chapter_completed'),
    entered.slice(0, -1),
  )
  assert.equal(entered.at(-1), 'lake')
  assert.deepEqual(targets('game_finished'), ['turns'])
})

test('the Worker only accepts known multiverse actions and targets', () => {
  const capture = (action, target = '', page = 'multiverse') =>
    captureEvent({ ...visit, action, target, page, elapsed: 2600 })
  assert.equal(capture('view').event, '$pageview')
  assert.equal(capture('time').properties.visible_ms, 2600)
  for (const ending of ['watch', 'wall', 'turns'])
    assert.equal(capture('finish', ending).event, 'game_finished')
  for (const invalid of [
    ['finish', 'won'],
    ['launch', 'private'],
    ['chapter', ''],
    ['chapter', 'invented'],
    ['cross', 'lake'],
    ['contact', 'email'],
    ['start', 'new'],
    ['ready', 'phone'],
    ['chapter', 'cafe', 'glite'],
    ['finish', 'watch', 'glite'],
  ])
    assert.equal(capture(...invalid), undefined)
})
