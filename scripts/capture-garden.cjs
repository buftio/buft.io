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
    // Capture clean plates. Live labels move with the camera.
    await page.addStyleTag({
      content:
        '.lotus-credits, .visitor-call, .stone-door, nextjs-portal { display:none!important }',
    })
    if (name === 'social') {
      await page.addStyleTag({
        content: `
          .site-header nav, .journey-footer, .hero-actions, .story-caption p {display:none}
          .site-header { top: 46px; left: 6.7% }
          .brand { transform-origin:left center; transform:scale(1.26) }
          .story-layer { left: 6.7%; top: 56%; width: 54% }
          .story-caption h1 { font-size: 135px; line-height: 1.01; margin-top: .146em }
          .story-caption .eyebrow { font-size: 21px; color:#ffd1a4; letter-spacing: .137em }
          .scene-shade { background:linear-gradient(90deg,#100d1bf2, #1b0f1bba 29%,transparent 57%),
            linear-gradient(0deg, #130b1c69, transparent 20%, transparent 89%, #10071944) }
        `,
      })
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(350)
      const png = await page.screenshot()
      assert.deepEqual(errors, [])
      return { name, png }
    }
    if (name === 'credits') await page.getByLabel('Night view').click()
    await page.addStyleTag({
      content: `
      .scene-shade, .journey-footer, .site-header, .story-layer,
      .garden-poster { visibility: hidden !important }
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
