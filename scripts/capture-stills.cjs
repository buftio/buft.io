const { chromium } = require('playwright')
const sharp = require('sharp')
const { mkdir } = require('node:fs/promises')
const { strict: assert } = require('node:assert')
const { projects } = require('../src/lib/projects.ts')

const site = process.argv[2] || 'http://localhost:8771'
// Art direction in a 1440 × 900 frame. Each crop follows the subject
// of the shot and keeps the surrounding controls out of the thumbnail.
const shots = {
  glite: [918, 492, 720],
  quantori: [961, 459, 854],
  yandex: [1008, 302, 730],
  akts: [430, 555, 630],
  marketdata: [963, 442, 940],
  epam: [903, 464, 1030],
  sperasoft: [1027, 345, 804],
  kontur: [945, 482, 925],
  lumiprobe: [1073, 290, 718],
  carving: [720, 450, 1182],
}

async function capture(page, id, url) {
  await page.goto(site + url)
  if (id === 'carving') {
    await page.evaluate(async () => {
      const { createCarving, settle } = await import('/play/carving/carve.js')
      const { createStoneRenderer } = await import('/play/carving/stone.js')
      const surface = document.querySelector('#surface')
      const stone = createCarving(surface.width, surface.height)
      settle(stone, 1)
      createStoneRenderer(surface, stone)(1)
    })
  } else {
    await page.waitForSelector('.project-window-bar:not([data-loading])')
    if (id === 'glite') await page.locator('.glite-correction').click()
  }
  await page.addStyleTag({
    content: `
    nextjs-portal, .project-window-bar, .e-scan, .full-toggle,
    .spera-halo, .spera-football-link, .hiring-light, .port-controls,
    .market-stop, .harbor-notes, .spera-sign, .e-intro, .glite-scene-controls {visibility:hidden!important}
  `,
  })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(450)
  const [x, y, width] = shots[id]
  const height = Math.round((width * 2) / 3)
  const clip = {
    x: Math.round(x - width / 2),
    y: Math.round(y - height / 2),
    width,
    height,
  }
  const frame = await page.screenshot({ clip })
  const result = await sharp(frame)
    .resize(432, 288)
    .jpeg({ quality: 74, mozjpeg: true })
    .toFile('public/stills/' + id + '.jpg')
  console.log(id, result.size, 'bytes')
}

async function main() {
  await mkdir('public/stills', { recursive: true })
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('**/api/visit*', (route) => route.fulfill({ status: 204 }))
    for (const { id, slug } of projects) await capture(page, id, '/p/' + slug)
    await capture(page, 'carving', '/play/carving')
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
