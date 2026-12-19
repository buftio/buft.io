import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SLIDE_URL } from '../src/worlds/epam/slide-data.ts'
import baked from '../src/worlds/epam/war/fat-deposits.json' with { type: 'json' }

test('the baked fat deposits belong to the slide the kingdom loads', () => {
  assert.equal('/slides/' + baked.slide, SLIDE_URL)
  assert.ok(baked.deposits.length > 0)
})
