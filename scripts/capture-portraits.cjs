const { chromium } = require('playwright')
const sharp = require('sharp')
const { strict: assert } = require('node:assert')
const { candidates } = require('../src/components/yandex/candidates.ts')

const site = process.argv[2] || 'http://localhost:8771'

async function portraits() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1.5,
      reducedMotion: 'reduce',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    await page.goto(site + '/p/yandex2023')
    await page.locator('.project-window-bar:not([data-loading])').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.locator('.hiring-brief .hiring-next').click()
    const images = []
    const width = 144,
      height = 180
    for (const { name } of candidates) {
      await page.locator('.hiring-file h3').filter({ hasText: name }).waitFor()
      await page
        .locator('dialog')
        .evaluate((el) => el.scrollTo({ top: 0, behavior: 'instant' }))
      await page.waitForTimeout(180)
      const clip = { x: 662, y: 94, width: 116, height: 145 }
      const png = await page.screenshot({ clip })
      const input = await sharp(png).resize(width, height).png().toBuffer()
      images.push({ input, left: images.length * width, top: 0 })
      await page.locator('.hiring-stamp.is-reject').click()
      if (images.length < candidates.length)
        await page.locator('.hiring-receipt .hiring-next').click()
    }
    assert.deepEqual(errors, [])
    await sharp({
      create: {
        width: width * images.length,
        height,
        channels: 3,
        background: '#d0b594',
      },
    })
      .composite(images)
      .webp({ quality: 89 })
      .toFile('public/interviews.webp')
  } finally {
    await browser.close()
  }
}
portraits().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
