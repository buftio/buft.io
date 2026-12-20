import { extra, joinAt } from '../src/toys/multiverse/director/joins.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  blinks,
  cut,
  duration,
  impact,
  kickTime,
  main,
  rate,
  roundFrame,
  slate,
  mainTitle,
  pickup,
  offset,
  square,
} from '../src/toys/multiverse/director/edit.ts'

test('both edits are continuous and every shutter sample has a source plate', () => {
  assert.deepEqual(duration, { main: 5400, x: 1449 })
  for (const shots of [main, square])
    assert.equal(new Set(shots.map((s) => s.id)).size, shots.length)
  for (const [edit, length] of Object.entries(duration)) {
    for (let f = 0; f < length; f++) {
      const { id, source, lid, previous } = cut(edit, f)
      const { frames, start } = slate(id, edit === 'x')
      assert.ok(Number.isInteger(source) && source >= 0 && source < frames)
      assert.equal(start + source, f)
      if (lid > 0) assert.ok(blinks[edit].some((b) => b <= f && b + 7 > f))
      if (previous) assert.ok(f > 0 && lid < 1)
    }
    assert.throws(() => cut(edit, length), /out of range/)
  }
  assert.ok(main.every((s) => s.frames > 0))
  assert.deepEqual(
    [...new Set(main.map((s) => s.chapter))].sort((a, b) => a - b),
    Array.from({ length: 11 }, (_, i) => i),
  )
  assert.ok(slate('dawn').frames > 4 * rate)
  assert.ok(slate('kick').frames > slate('maw').frames * 2)
})

test('scares leave an aperture open, the only full blinks are on the titles', () => {
  assert.deepEqual(
    blinks.main.filter((f) => f < 64 * rate).map((f) => cut('main', f).id),
    ['stands', 'two'],
  )
  for (const [edit, starts] of Object.entries(blinks)) {
    const title = mainTitle.black - offset[edit]
    for (let f = 0; f < title; f++) assert.ok(!layer(edit, f).black)
    for (const start of starts) {
      const partial = start < title
      const length = partial ? 7 : 6
      const lids = Array.from({ length }, (_, i) => cut(edit, start + i).lid)
      assert.equal(lids.filter((l) => l === 1).length, partial ? 0 : 2)
      assert.equal(cut(edit, start - 1).lid, 0)
      assert.equal(cut(edit, start + length).lid, 0)
      assert.ok(lids.every((x) => x > 0 && x <= 1))
    }
  }
})

test('each optical transition uses moving footage past the cut', () => {
  for (const [edit, total] of Object.entries(duration)) {
    for (let f = 0; f < total; f++) {
      const visible = layer(edit, f)
      const outside = joinAt(edit, f)
      for (const part of [visible, outside].filter(Boolean)) {
        assert.ok(
          part.source >= 0 &&
            part.source < slate(part.id, edit === 'x').frames + extra(part.id),
        )
      }
      if (!outside) continue
      assert.ok(edit === 'main' && f < 64 * rate)
      assert.ok(!visible.mask && !visible.black)
      assert.notEqual(outside.id, visible.id)
      const prior = joinAt(edit, f - 1) ?? layer(edit, f - 1)
      assert.equal(prior.id, outside.id)
      assert.equal(prior.source + 1, outside.source)
      assert.ok(outside.progress > 0 && outside.progress < 1)
    }
  }
})

test('kick, snuff, drop and coda share one clock', () => {
  const last = slate('kick').frames - 1
  assert.equal(kickTime('kick', last / rate), impact.interrupted)
  assert.equal(kickTime('bell', 0), impact.hit)
  assert.ok(Math.abs(impact.hit - impact.interrupted - 0.05) < 1e-9)
  assert.equal(cut('main', slate('lotus').start - 1).source, last)
  const snuff = cut('main', 64 * rate)
  assert.equal(snuff.id, 'snuff')
  assert.equal(snuff.source, 0)
  for (const [edit, skip] of Object.entries(offset)) {
    for (const [frame, id] of [
      [70 * rate, 'bell'],
      [83 * rate, 'nine'],
      [mainTitle.black, 'title'],
      [mainTitle.end, 'shut'],
    ]) {
      const cue = cut(edit, frame - skip)
      assert.equal(cue.id, id)
      assert.equal(cue.source, 0)
    }
  }
})

test('the square opens on two trails and stays in step with the landscape ending', () => {
  const start = slate('tracks').start
  assert.equal(pickup, 9)
  assert.equal(offset.x, start - pickup)
  assert.equal(selections('x')[0].frame, 0)
  assert.ok(!layer('x', 0).black)
  for (let frame = 0; frame < duration.x; frame++) {
    const shot = cut('x', frame)
    if (frame < pickup) {
      assert.equal(shot.id, 'tracks')
      assert.equal(shot.source, frame)
      continue
    }
    const full = cut('main', frame + offset.x)
    assert.equal(shot.id, full.id)
    assert.equal(shot.source, full.source + (shot.id === 'tracks' ? pickup : 0))
    assert.equal(shot.lid, full.lid)
    const landscape = layer('main', frame + offset.x)
    const mobile = layer('x', frame)
    assert.equal(mobile.black, landscape.black)
    assert.equal(mobile.card, landscape.card.replace('main-', 'x-'))
  }
})

import {
  artwork,
  layer,
  questions,
} from '../src/toys/multiverse/director/cards.ts'
test('three questions appear once in order, and only the request follows', () => {
  assert.deepEqual(Object.values(questions), [
    'What is this world?',
    'Who blinks?',
    'Why should I care?',
  ])
  for (const [edit, end, expected] of [
    ['main', 3840, ['world', 'blink', 'care', 'out']],
    ['x', mainTitle.hit - offset.x, []],
  ]) {
    const entries = []
    let previous = ''
    for (let f = 0; f < end; f++) {
      const { card, opacity } = layer(edit, f)
      if (card && card !== previous) entries.push(card)
      if (card) assert.ok(opacity > 0 && opacity <= 1)
      previous = card
    }
    assert.deepEqual(
      entries,
      expected.map((s) => edit + '-' + s),
    )
  }
  for (const [frame, id] of [
    [192, 'dawn'],
    [1561, 'lotus'],
    [2421, 'one'],
  ]) {
    const shot = layer('main', frame)
    assert.equal(shot.id, id)
    assert.equal(shot.opacity, 1)
  }
})

test('the lid closes over the music, holds black and leaves three full seconds for the title', () => {
  const { lower, black, hit, play, end } = mainTitle
  assert.ok(black - lower >= 0.3 * rate)
  assert.ok(hit - black >= rate / 2 && hit - black <= rate)
  assert.ok(end - hit >= rate * 3)
  for (const [edit, skip] of Object.entries(offset)) {
    for (let n = black; n < hit; n++) {
      const frame = layer(edit, n - skip)
      assert.ok(frame.black && !frame.card && !frame.mask)
    }
    for (let n = hit; n < end; n++) {
      const frame = layer(edit, n - skip)
      assert.equal(frame.card, edit + (n < play ? '-title' : '-play'))
      assert.ok(!frame.black && !frame.mask)
    }
    assert.equal(layer(edit, end + 6 - skip).card, edit + '-closed')
  }
  assert.equal(layer('main', 3840).card, '')
})
test('a closing lid holds the previous image, an opening lid uses the next one', () => {
  const assets = artwork()
  for (const [edit, starts] of Object.entries(blinks))
    for (const f of starts) {
      assert.equal(layer(edit, f).id, cut(edit, f - 1).id)
      const before = cut(edit, f - 1)
      assert.equal(
        layer(edit, f).source,
        before.source + Math.min(1, extra(before.id)),
      )
      assert.ok(assets.includes(layer(edit, f).mask))
      assert.equal(layer(edit, f + 4).id, cut(edit, f + 4).id)
    }
})

import { selections } from '../scripts/director/stills.mjs'
import { conduct, excerpt } from '../scripts/director/score.mjs'
import { gaps } from '../scripts/director/ensemble.mjs'
import { hz, samples, sampleFrame } from '../scripts/director/players.mjs'

test('contact sheets select at least one clean film frame from every take', () => {
  for (const [edit, frames] of Object.entries(duration)) {
    const shots = selections(edit)
    const order = new Set(
      Array.from({ length: frames }, (_, f) => cut(edit, f).id),
    )
    assert.deepEqual([...new Set(shots.map((s) => s.id))], [...order])
    for (const [i, s] of shots.entries()) {
      assert.ok(!i || shots[i - 1].frame < s.frame)
      const frame = layer(edit, s.frame)
      assert.equal(frame.source, s.source)
      assert.equal(frame.id, s.id)
      assert.ok(!frame.mask && !frame.black)
    }
  }
})

function cues(edit) {
  const items = []
  const mark = (at, event, part) =>
    items.push({ at, event, part, sample: samples(at) })
  const play = (event) => (at, part) => mark(at, event, part)
  conduct({
    mark,
    finale: () => {},
    noiseTake: () => {},
    release: play('release'),
    bell: play('bell'),
    choke: play('choke'),
    blow: play('drum'),
    note: (_part, t, note) => mark(t, 'pitched', note),
    hit: (name, t) => mark(t, 'hit', name),
    rustle: play('rustle'),
    wave: play('wave'),
    bird: play('bird'),
    drone: play('drone'),
    random: () => 0.5,
  })
  return excerpt(
    { sheet: items.sort((a, b) => a.at - b.at), pcm: new Float32Array() },
    edit,
  ).sheet
}
test('the withheld note, the tenth bell and the minor-to-major turn land on picture', () => {
  for (const edit of ['main', 'x']) {
    const score = cues(edit)
    const drop = (70 * rate - offset[edit]) / rate
    const title = (mainTitle.hit - offset[edit]) / rate
    const at = (event, part) =>
      score.find(
        (v) => v.event === event && (part === undefined || v.part === part),
      )?.at
    assert.equal(at('bronze contact'), drop)
    assert.ok(at('release') < (mainTitle.lower - offset[edit]) / rate)
    assert.ok(
      at('inhale') > (mainTitle.lower - offset[edit]) / rate &&
        at('inhale') < title,
    )
    assert.ok(
      score
        .filter((s) => s.at >= drop && s.at < title)
        .every((s) => s.event !== 'choke'),
    )
    assert.equal(roundFrame(at('footstep')), 66 * rate - offset[edit])
    assert.equal(at('bell', 'F'), drop)
    assert.equal(at('bell', 9), title)
    assert.equal(at('D major'), title)
    const firstF = score.find(
      (s) => s.event === 'pitched' && s.part % 12 === 5,
    )?.at
    assert.equal(Math.floor(firstF * rate), roundFrame(drop))
    assert.equal(layer(edit, roundFrame(drop)).id, 'bell')
    assert.equal(layer(edit, roundFrame(title)).id, 'title')
    for (const [from, to] of gaps[edit]) {
      assert.ok(score.every((s) => s.at < from || s.at >= to))
      assert.equal(samples(to) - samples(from), Math.round((to - from) * hz))
    }
  }
})
test('the second trail arrives five frames after the first on the third step', () => {
  const score = cues('main')
  const steps = score.filter((s) => s.event === 'footstep')
  assert.deepEqual(
    steps.slice(0, 4).map((s) => [roundFrame(s.at), s.part]),
    [
      [3960, 1],
      [3990, 1],
      [4020, 1],
      [4025, 2],
    ],
  )
  assert.equal(steps.length, 12)
  for (const [i, cue] of cues('x')
    .filter((s) => s.event === 'footstep')
    .entries()) {
    assert.equal(sampleFrame(steps[i].sample), roundFrame(steps[i].at))
    assert.equal(cue.frame, sampleFrame(steps[i].sample) - offset.x)
    assert.equal(cue.sample, steps[i].sample - offset.x * 800)
  }
})
test('the first percussion waits for Dawnhold, and only the snuff stops the score', () => {
  assert.deepEqual(gaps, { main: [[64, 66]], x: [] })
  const [snuff] = gaps.main[0]
  const start = slate('castle').start
  const before = cues('main').filter((v) => v.at < snuff)
  const hits = before.filter((v) => v.event === 'hit' || v.event === 'drum')
  assert.ok(hits.length > 0 && hits.every((v) => v.at * rate >= start))
  assert.ok(hits.every((v, i) => !i || v.at - hits[i - 1].at > 0.05))
  assert.ok(before.every((v) => !['choke', 'bell', 'drum'].includes(v.event)))
  assert.deepEqual(
    before.filter((v) => v.event === 'damped bell').map((v) => v.at),
    [27.443],
  )
  assert.deepEqual(
    before
      .filter((v) => v.event === 'pitched' && v.part >= 62)
      .slice(0, 2)
      .map((v) => v.part),
    [62, 69],
  )
})
