// Deterministic stills of the lake and every world, for before/after comparison.
// node scripts/capture-parity.cjs <base-url> <out-dir>      capture
// node scripts/capture-parity.cjs --diff <dirA> <dirB>      compare, prints changed-pixel share per shot
const { chromium } = require('playwright')
const { existsSync, mkdirSync, readdirSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')
const sharp = require('sharp')
const { projects } = require('../src/lib/projects.ts')

const TIME = new Date('2026-12-18T18:40:00+04:00').getTime()
const SHOTS = ['lake', ...projects.map((p) => p.id), 'cv']
const LAYOUTS = [
  ['desk', { width: 1440, height: 900 }, 1],
  ['phone', { width: 390, height: 844 }, 2],
]

async function settle(page, selector) {
  let i = 0
  while (!(await page.locator(selector).count())) {
    if (++i > 300) throw new Error(`never ready: ${selector}`)
    await page.clock.runFor(100)
  }
  await page.clock.runFor(4000)
  await page.evaluate(() => document.fonts.ready)
  // The lake poster fades on the real animation timeline, which the paused
  // clock does not drive; a shot taken mid-fade reads as a lake change.
  // The page's own timers are frozen, so the deadline lives out here.
  // Yandex’s office-light alone takes 5.4 s on that timeline.
  let deadline
  await Promise.race([
    page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
          .map((a) => a.finished.catch(() => {})),
      ),
    ),
    new Promise((_, fail) => {
      deadline = setTimeout(
        () => fail(new Error('animations still running after 7 s')),
        7000,
      )
    }),
  ]).finally(() => clearTimeout(deadline))
  const fallback = await page
    .locator('.story-print, output.scene-still, output.scene-error')
    .count()
  if (fallback) throw new Error('fell back to its still image')
}

async function capture(base, out) {
  if (existsSync(out))
    throw new Error(`${out} exists; capture into a fresh folder`)
  mkdirSync(out, { recursive: true })
  let failed = 0
  const browser = await chromium.launch({ channel: 'chrome' })
  for (const [name, viewport, scale] of LAYOUTS) {
    const page = await browser.newPage({
      viewport,
      deviceScaleFactor: scale,
      reducedMotion: 'no-preference',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    await page.clock.install({ time: TIME })
    await page.clock.pauseAt(TIME)
    const shots = [['lake', '/', '.garden-canvas.is-live']]
    for (const p of projects)
      shots.push([
        p.id,
        '/p/' + p.slug,
        '.project-window-bar:not([data-loading])',
      ])
    shots.push(['cv', '/cv', 'main'])
    for (const [id, url, ready] of shots) {
      try {
        errors.length = 0
        await page.goto(base + url)
        await page.addStyleTag({
          content: 'nextjs-portal{display:none!important}',
        })
        await settle(page, ready)
        if (errors.length) throw new Error(`page error: ${errors[0]}`)
        await page.screenshot({ path: join(out, `${name}-${id}.png`) })
        console.log('ok', name, id)
      } catch (e) {
        failed++
        console.log('FAIL', name, id, e.message.split('\n')[0])
      }
    }
    await page.close()
  }
  await browser.close()
  if (failed) process.exitCode = 1
}

async function diff(a, b) {
  const rows = []
  const expected = LAYOUTS.flatMap(([name]) =>
    SHOTS.map((id) => `${name}-${id}.png`),
  )
  const shots = (d) => readdirSync(d).filter((f) => f.endsWith('.png'))
  for (const file of [...shots(a), ...shots(b)])
    if (!expected.includes(file)) rows.push([file, 'unexpected shot'])
  for (const file of expected) {
    if (!shots(a).includes(file)) {
      rows.push([file, 'missing in A'])
      continue
    }
    try {
      const [x, y] = await Promise.all(
        [a, b].map((d) =>
          sharp(join(d, file))
            .raw()
            .ensureAlpha()
            .toBuffer({ resolveWithObject: true }),
        ),
      )
      if (x.info.width !== y.info.width || x.info.height !== y.info.height) {
        rows.push([file, 'size differs'])
        continue
      }
      let changed = 0
      const px = x.data.length / 4
      for (let i = 0; i < x.data.length; i += 4) {
        const d =
          Math.abs(x.data[i] - y.data[i]) +
          Math.abs(x.data[i + 1] - y.data[i + 1]) +
          Math.abs(x.data[i + 2] - y.data[i + 2])
        if (d > 48) changed++
      }
      rows.push([file, ((changed / px) * 100).toFixed(2) + '%'])
    } catch {
      rows.push([file, 'missing in B'])
    }
  }
  for (const r of rows) console.log(r.join('\t'))
  if (rows.some((r) => !r[1].endsWith('%'))) process.exitCode = 1
  writeFileSync(join(b, 'diff.tsv'), rows.map((r) => r.join('\t')).join('\n'))
}

if (process.argv[2] === '--diff') diff(process.argv[3], process.argv[4])
else capture(process.argv[2], process.argv[3])
