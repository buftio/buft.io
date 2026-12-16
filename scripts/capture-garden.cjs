const { chromium } = require('playwright')
const sharp = require('sharp')
const { writeFile } = require('node:fs/promises')
const { strict: assert } = require('node:assert')

const site = process.argv[2] || 'http://localhost:8771'
const frames = [
  ['social', 1200, 630, 1, 1200],
  ['desktop', 1792, 900, 1, 1600],
  ['phone', 448, 800, 1.5, 672],
  ['portrait', 940, 1000, 1, 940],
  ['credits', 1740, 820, 1, 1600],
  ['wide', 844, 390, 1.5, 1266],
]

async function capture(
  browser,
  [name, width, height, deviceScaleFactor, output],
) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor,
    reducedMotion: 'reduce',
  })
  try {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.route('**/api/visit*', (route) => route.fulfill({ status: 204 }))
    if (name === 'credits')
      await page.addInitScript(() =>
        localStorage.setItem('buft.harbor.v1', '1'),
      )
    await page.goto(site)
    await page.waitForSelector('.garden-canvas.is-live canvas')
    await page.waitForSelector('.stone-door', { state: 'visible' })
    if (name === 'social') {
      await page.evaluate(() => document.fonts.ready)
      await page.addStyleTag({
        content: 'nextjs-portal{display:none!important}',
      })
      await page.waitForTimeout(350)
      const png = await page.screenshot()
      assert.deepEqual(errors, [])
      return { name, png }
    }
    if (name === 'credits') await page.getByLabel('Night view').click()
    await page.addStyleTag({
      content: `
      .scene-shade, .journey-footer, .site-header, .story-layer,
      .garden-poster, nextjs-portal { visibility: hidden !important }
    `,
    })
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    )
    const frame = await page.screenshot()
    assert.deepEqual(errors, [])
    if (name === 'credits')
      return {
        name,
        webp: await sharp(frame)
          .resize(output)
          .webp({ quality: 82, effort: 6 })
          .toBuffer(),
      }
    const encode = () => sharp(frame).resize(output)
    const avif = await encode().avif({ quality: 43, effort: 6 }).toBuffer()
    const webp = await encode().webp({ quality: 74, effort: 6 }).toBuffer()
    return { name, avif, webp }
  } finally {
    await page.close()
  }
}

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  })
  const posters = []
  try {
    for (const frame of frames) posters.push(await capture(browser, frame))
  } finally {
    await browser.close()
  }
  for (const { name, avif, webp, png } of posters) {
    if (png) {
      console.log(name, png.length, 'bytes PNG')
      await writeFile('src/app/opengraph-image.png', png)
      continue
    }
    console.log(
      name,
      avif?.length ?? '-',
      'bytes AVIF,',
      webp.length,
      'bytes WebP',
    )
    if (avif) await writeFile('public/garden-' + name + '.avif', avif)
    await writeFile('public/garden-' + name + '.webp', webp)
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
