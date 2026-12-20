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
  slates,
} from '../src/toys/multiverse/director/edit.ts'

test('both edits are continuous and every shutter sample has a source plate', () => {
  assert.deepEqual(duration, { main: 5400, x: 1080 })
  assert.equal(new Set(slates.map((s) => s.id)).size, slates.length)
  for (const [edit, length] of Object.entries(duration)) {
    for (let f = 0; f < length; f++) {
      const { id, source, lid, previous } = cut(edit, f)
      const { frames, start } = slate(id)
      assert.ok(Number.isInteger(source) && source >= 0 && source < frames)
      if (edit === 'main') assert.equal(start + source, f)
      if (lid > 0) assert.ok(blinks[edit].some((b) => b <= f && b + 6 > f))
      if (previous) assert.ok(f > 0 && lid < 1)
    }
    assert.throws(() => cut(edit, length), /out of range/)
  }
  assert.ok(main.every((s) => s.start % 15 === 0 && s.frames > 0))
})

test('the lid crosses two black frames with a clean plate on either side', () => {
  for (const [edit, starts] of Object.entries(blinks)) {
    for (const start of starts) {
      const length = edit === 'x' && start > 60 && start < 1050 ? 4 : 6
      const values = Array.from({ length }, (_, j) => cut(edit, start + j).lid)
      assert.deepEqual(
        values.filter((l) => l === 1),
        [1, 1],
      )
      assert.equal(cut(edit, start - 1).lid, 0)
      assert.equal(cut(edit, start + length).lid, 0)
      assert.ok(values.every((l) => l > 0 && l <= 1))
    }
  }
})

test('kick, snuff, drop and coda share one clock', () => {
  const last = slate('kick').frames - 1
  assert.equal(kickTime('kick', last / rate), impact.interrupted)
  assert.equal(kickTime('bell', 0), impact.hit)
  assert.ok(Math.abs(impact.hit - impact.interrupted - 0.05) < 1e-9)
  assert.equal(cut('x', 419).source, last)
  for (const [edit, at, id] of [
    ['main', 64, 'snuff'],
    ['main', 70, 'bell'],
    ['main', 84, 'title'],
    ['x', 14, 'snuff'],
    ['x', 14.5, 'bell'],
    ['x', 15.5, 'title'],
    ['x', 17.5, 'shut'],
  ]) {
    const cue = cut(edit, roundFrame(at))
    assert.equal(cue.id, id)
    assert.equal(cue.source, 0)
  }
})

import { artwork, layer } from '../src/toys/multiverse/director/cards.ts'
test('the strike takes four frames, and the full-size title follows the blink', () => {
  for (const [when, key] of [
    [19, 'louder'],
    [32.5, 'watch'],
    [58, 'burn'],
  ]) {
    for (let n = -1; n <= 4; n++) {
      assert.equal(
        layer('main', when * rate + n).card,
        'main-' + key + Math.min(n + 1, 4),
      )
    }
  }
  for (const [n, name] of [
    [5046, 'title'],
    [5159, 'title'],
    [5160, 'play'],
    [5286, 'closed'],
  ]) {
    const frame = layer('main', n)
    assert.equal(frame.card, 'main-' + name)
    assert.ok(!frame.black && !frame.mask)
  }
  for (let n = 5042; n < 5046; n++) assert.ok(layer('main', n).black)
  assert.equal(layer('x', 59).card, 'x-safe')
  assert.equal(layer('x', 60).card, 'x-safe')
  assert.equal(layer('x', 65).card, 'x-lost')
  assert.equal(layer('x', 930).card, 'x-play')
  assert.equal(layer('x', 1056).card, 'x-closed')
  assert.equal(layer('main', 3840).card, '')
  assert.equal(layer('x', 840).card, '')
})
test('a closing lid holds the previous image, an opening lid uses the next one', () => {
  const assets = artwork()
  for (const [edit, starts] of Object.entries(blinks))
    for (const f of starts) {
      assert.equal(layer(edit, f).id, cut(edit, f - 1).id)
      assert.equal(layer(edit, f).source, cut(edit, f - 1).source)
      assert.ok(assets.includes(layer(edit, f).mask))
      assert.equal(layer(edit, f + 4).id, cut(edit, f + 4).id)
    }
})

import { selections } from '../scripts/director/stills.mjs'
import { conduct } from '../scripts/director/score.mjs'
import { gaps } from '../scripts/director/ensemble.mjs'
import { hz, samples } from '../scripts/director/players.mjs'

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
  const mark = (at, event, part) => items.push({ at, event, part })
  const play = (event) => (at, part) => mark(at, event, part)
  conduct(
    {
      mark,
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
    },
    edit,
  )
  return items.sort((a, b) => a.at - b.at)
}
test('the withheld note, the tenth bell and the minor-to-major turn land on picture', () => {
  for (const edit of ['main', 'x']) {
    const score = cues(edit)
    const drop = edit === 'main' ? 70 : 14.5
    const title = edit === 'main' ? 84.1 : 15.5
    const at = (event, part) =>
      score.find(
        (v) => v.event === event && (part === undefined || v.part === part),
      )?.at
    assert.equal(at('bronze contact'), drop)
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
  assert.deepEqual(
    score.filter((v) => v.event === 'world').map((v) => v.part),
    [1, 2, 3, 4, 5, 6, 7, 8, 9],
  )
})
