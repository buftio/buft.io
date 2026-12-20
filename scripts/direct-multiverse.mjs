import { build } from 'esbuild'
import { chromium } from 'playwright'
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { main, slate, square } from '../src/toys/multiverse/director/edit.ts'
import { extra } from '../src/toys/multiverse/director/joins.ts'

const {
  positionals: [op = 'review', dir, ...ids],
  values,
} = parseArgs({
  allowPositionals: true,
  options: {
    width: { type: 'string' },
    samples: { type: 'string' },
    frames: { type: 'string' },
    notes: { type: 'string' },
    square: { type: 'boolean' },
    resume: { type: 'boolean' },
    png: { type: 'boolean' },
  },
})
if (!dir)
  throw Error(
    'Usage: node scripts/direct-multiverse.mjs review|render|art OUTPUT [--square] [slates…]',
  )
const root = path.resolve(dir)
const isSquare = values.square ?? false
const pool = ids.length
  ? ids.map((id) => slate(id, isSquare))
  : isSquare
    ? square
    : main
const notes = values.notes
  ? JSON.parse(await readFile(values.notes, 'utf8'))
  : {}
const render = op === 'render'
const width = Number(values.width ?? (render ? (isSquare ? 1080 : 1920) : 768))
const height = isSquare ? width : (width * 9) / 16
const count = Number(values.samples ?? (render ? 3 : 1))
const ext = render || values.png ? 'png' : 'jpg'
if (
  !Number.isInteger(width) ||
  width % (isSquare ? 2 : 16) ||
  width < 160 ||
  !Number.isInteger(count) ||
  count < 1
)
  throw Error('Invalid image width or sample count')
const range = (n) => Array.from({ length: n }, (_, i) => i)
function frames(s) {
  if (values.frames) {
    return [
      ...new Set(
        values.frames
          .split(',')
          .map((v) =>
            v.endsWith('%')
              ? Math.round(+v.slice(0, -1) * 0.01 * (s.frames - 1))
              : Number(v),
          ),
      ),
    ].sort((a, b) => a - b)
  }
  return render
    ? range(s.frames + extra(s.id))
    : [0.05, 0.5, 0.95].map((p) => Math.round((s.frames - 1) * p))
}

const buildUnit = async () =>
  (
    await build({
      entryPoints: ['src/toys/multiverse/director/studio.tsx'],
      bundle: true,
      write: false,
      define: { 'process.env.NODE_ENV': '"production"', 'process.env': '{}' },
      jsx: 'automatic',
      format: 'iife',
      target: 'chrome130',
      logLevel: 'silent',
    })
  ).outputFiles[0].contents
async function browserUnit() {
  const js = await buildUnit()
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: [
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      '--mute-audio',
      ...(op === 'art'
        ? ['--disable-accelerated-2d-canvas', '--font-render-hinting=none']
        : []),
    ],
  })
  const origin = 'http://studio.invalid'
  const assets = path.resolve('public')
  async function pageFor(out) {
    await mkdir(out, { recursive: true })
    const page = await browser.newPage({
      viewport: { width, height },
      serviceWorkers: 'block',
    })
    const errors = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('pageerror', (e) => errors.push(e.stack))
    await page.route('**/*', async (route) => {
      const req = route.request(),
        url = new URL(req.url())
      if (url.origin !== origin) return route.abort()
      if (url.pathname === '/')
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html><body><script src="/entry.js"></script></body></html>',
        })
      if (url.pathname === '/entry.js')
        return route.fulfill({
          contentType: 'application/javascript',
          body: Buffer.from(js),
        })
      if (
        req.method() === 'POST' &&
        /^\/plate\/[\w.-]+\.(png|jpg)$/.test(url.pathname)
      ) {
        await writeFile(
          path.join(out, path.basename(url.pathname)),
          req.postDataBuffer(),
        )
        return route.fulfill({ body: 'ok' })
      }
      const file = path.resolve(assets, '.' + decodeURIComponent(url.pathname))
      if (!file.startsWith(assets + path.sep)) return route.abort()
      try {
        return await route.fulfill({ path: file })
      } catch {
        return route.abort()
      }
    })
    await page.goto(origin)
    function check() {
      if (errors.length) throw Error(errors.slice(0, 4).join('\n'))
    }
    check()
    return { page, check }
  }
  return { browser, pageFor }
}
async function record() {
  const base = path.join(
    root,
    (render ? 'plates' : 'review') + (isSquare ? '-square' : ''),
  )
  const { pageFor, browser } = await browserUnit()
  try {
    if (op === 'art') {
      const { page, check } = await pageFor(path.join(root, 'art'))
      console.log(
        await page.evaluate(() => window.studio.art()),
        'pieces of artwork',
      )
      check()
      return
    }
    for (const s of pool) {
      if (s.id === 'title' || s.id === 'shut') continue
      const out = path.join(base, s.id)
      let want = frames(s)
      if (
        want.some(
          (i) => i < 0 || i >= s.frames + extra(s.id) || !Number.isInteger(i),
        )
      )
        throw Error('Invalid frame for ' + s.id)
      if (values.resume) {
        const exists = await Promise.all(
          want.map((i) =>
            stat(path.join(out, String(i).padStart(4, '0') + '.' + ext)).then(
              (v) => v.size > 128,
              () => false,
            ),
          ),
        )
        want = want.filter((_, i) => !exists[i])
        if (!want.length) continue
      }
      const start = performance.now()
      const { page, check } = await pageFor(out)
      const opening = page.evaluate(
        ([id, w, h, n]) => window.studio.open(id, w, h, n),
        [s.id, width, height, { ...notes[s.id], square: isSquare }],
      )
      const timer = setTimeout(() => {
        void page.close()
      }, 22000)
      try {
        await opening
      } finally {
        clearTimeout(timer)
        check()
      }
      let scene
      for (let i = 0; i < want.length; i += 18) {
        scene = await page.evaluate(
          ([frames, count, ext]) => window.studio.capture(frames, count, ext),
          [
            want.slice(i, i + 18),
            !values.samples && render && s.id === 'shuttle' ? 5 : count,
            ext,
          ],
        )
        check()
      }
      if (!render)
        await writeFile(path.join(out, 'set.json'), JSON.stringify(scene))
      await page.close()
      console.log(
        s.number,
        s.id,
        want.length,
        Math.round(performance.now() - start) + 'ms',
      )
    }
  } finally {
    await browser.close()
  }
}
if (op === 'review' || op === 'render' || op === 'art') await record()
else throw Error('Unknown operation ' + op)
