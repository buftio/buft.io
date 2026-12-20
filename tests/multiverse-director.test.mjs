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
