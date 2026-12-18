import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  forgetPreview,
  loadTile,
  SLIDE_URL,
  tileExists,
  tileUrl,
  warmLens,
} from '../src/components/epam/slide-data.ts'

const slide = {
  width: 48_500,
  height: 43_500,
  zmax: 7,
  tile: 512,
  fmt: 'webp',
  capZ: 6,
  blank: ['2/1_1'],
}

test('the lens shares a single preview and its unfinished detail tiles with the first render', async (t) => {
  const urls = []
  const { promise, resolve } = Promise.withResolvers()
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(url)
    await promise
    return new Response('tile')
  })
  warmLens(slide, NaN, 2)
  assert.equal(urls.length, 0)
  warmLens(slide, 634, 1.5, true)
  assert.deepEqual(urls, [tileUrl(slide, 0, 0, 0)])
  warmLens(slide, 2400, 2)
  assert.equal(urls.length, 1)
  warmLens(slide, 634, 1.5)
  warmLens(slide, 634, 1.5)
  assert.equal(urls.length, 9)
  assert.ok(urls.slice(1).every((url) => url.includes('/2/')))
  assert.ok(!urls.includes(tileUrl(slide, 2, 1, 1)))
  const { signal } = new AbortController()
  const tiles = urls.map((url) => loadTile(url, signal))
  resolve()
  const blobs = await Promise.all(tiles)
  assert.equal(await blobs[0].text(), 'tile')
  assert.equal(urls.length, 9)
  assert.equal(await loadTile(urls[1], signal), blobs[1])
  assert.equal(
    urls.length,
    9,
    'The terrain worker should reuse the detailed image',
  )
  await loadTile(urls[0], signal)
  assert.equal(urls.length, 10)
})

test('a phone only warms the level that the lens can display and a failed tile can be retried', async (t) => {
  const urls = []
  const broken = tileUrl(slide, 1, 0, 1)
  t.mock.method(globalThis, 'fetch', async (url) => {
    const retry = urls.includes(url)
    urls.push(url)
    return new Response('tile', {
      status: url === broken && !retry ? 503 : 200,
    })
  })
  warmLens(slide, 347, 3)
  assert.equal(urls.length, 4)
  assert.ok(urls.every((url) => url.includes('/1/')))
  const { signal } = new AbortController()
  const tiles = await Promise.allSettled(
    urls.map((url) => loadTile(url, signal)),
  )
  assert.equal(tiles.filter((e) => e.status === 'rejected').length, 1)
  assert.equal((await loadTile(broken, signal)).size, 4)
  assert.equal(urls.length, 5)
})

test('an unreadable image can be fetched again after a lens or worker decode error', async (t) => {
  const { signal } = new AbortController()
  const url = tileUrl(slide, 2, 0, 0)
  let downloads = 0
  forgetPreview()
  t.mock.method(
    globalThis,
    'fetch',
    async () => new Response(String(++downloads)),
  )
  const load = async () => (await loadTile(url, signal)).text()
  assert.equal(await load(), '1')
  assert.equal(await load(), '1')
  forgetPreview(url)
  assert.equal(await load(), '2')
  forgetPreview()
  assert.equal(await load(), '3')
})

test('the complete lens and terrain pyramid loads from this origin before magnification', () => {
  const meta = JSON.parse(
    readFileSync('public' + SLIDE_URL + '/slide.json', 'utf8'),
  )
  for (let z = 0; z <= 3; z++) {
    const span = meta.tile * 2 ** (meta.zmax - z)
    for (let y = 0; y * span < meta.height; y++)
      for (let x = 0; x * span < meta.width; x++) {
        if (!tileExists(meta, z, x, y)) continue
        const url = tileUrl(meta, z, x, y)
        assert.ok(url.startsWith(SLIDE_URL + '/'))
        const bytes = readFileSync('public' + url)
        assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
        assert.equal(bytes.readUInt32LE(4) + 8, bytes.length)
      }
  }
  assert.equal(new URL(tileUrl(meta, 4, 1, 2)).origin, 'https://slides.buft.io')
})
