const { chromium } = require('playwright')
const assert = require('node:assert/strict')

const base = process.argv[2] || 'http://localhost:8771'

const { observeLake } = require('./lake-observer.cjs')

async function check(browser, width, height, touch) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: touch ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.addInitScript(observeLake)
  const click = async (selector) => {
    const target = page.locator(selector)
    if (touch) await target.tap()
    else await target.click()
  }
  const live = () => page.waitForSelector('.garden-canvas.is-live')
  try {
    await page.goto(base)
    await live()
    await page.waitForSelector('.stone-door')
    if (!touch) {
      await page.waitForTimeout(580)
      await page.mouse.click(width * 0.56, height * 0.79)
      await page.waitForFunction(() =>
        window.waves.some(
          ([, , radius, strength]) => radius > 0.45 && strength > 0.55,
        ),
      )
      const tap = await page.evaluate(() => window.waves.at(-1))
      await page.evaluate(() => {
        window.waves.length = 0
      })
      await page.keyboard.press('ArrowRight')
      await page.waitForFunction(
        ([x, z]) =>
          window.waves.some(
            (w) =>
              (w[0] !== x || w[1] !== z) &&
              w[2] > 0.18 &&
              w[2] < 0.55 &&
              Math.abs(w[3] * Math.sqrt(1 + 2 * w[2]) - 0.29) < 0.001,
          ),
        tap,
      )
      await page.waitForSelector('.project-nav .current[aria-label=Glite]')
      await page.waitForTimeout(700)
      await page.mouse.move(width * 0.66, height * 0.82)
      await page.waitForSelector('.project-nav .is-preview[aria-label=Glite]')
      await page.keyboard.press('ArrowLeft')
      await page.waitForSelector('.stone-door')
      console.log(
        'Ripple at',
        tap.slice(0, 2).map((n) => n.toFixed(2)),
        'and a softer bloom wave',
      )
    }
    for (const label of ['Night view', 'Ambient sound']) {
      const sel = '[aria-label="' + label + '"]'
      await click(sel)
      await page.waitForSelector(sel + '[aria-pressed=true]')
      if (!touch && label === 'Night view') await page.waitForTimeout(3550)
      await click(sel)
      await page.waitForSelector(sel + '[aria-pressed=false]')
    }
    if (touch) assert.equal(await page.evaluate(() => window.waves.length), 0)
    await click('.stone-door')
    await page.waitForURL(base + '/play/carving')
    const fill = () => page.waitForSelector('#surface[data-water="1"]')
    await page.waitForSelector('#surface[data-ready]')
    const tap = (x, y) =>
      touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)
    await tap(width / 2, height * 0.47)
    const engraving = () =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('buft.carving.v1') || 'null')?.depth,
      )
    const cut = await engraving()
    assert(cut)
    await click('.carving-links button:first-child')
    await page.waitForSelector('#surface[data-water="0"][data-ready]')
    await tap(...(touch ? [174, 361] : [674, 328]))
    await tap(...(touch ? [219, 416] : [775, 431]))
    await fill()
    const carving = () =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem('buft.spring.v1')).depth,
      )
    const river = await carving()
    await click('.spring header a')
    await live()
    await click('.stone-door')
    await page.waitForSelector('.carving #surface[data-ready]')
    assert.equal(await engraving(), cut)
    await click('.carving-links button:first-child')
    await fill()
    assert.equal(await carving(), river)
    await click('#reset')
    assert.equal(await engraving(), cut)
    assert.deepEqual(errors, [])
    console.log(
      width,
      height,
      touch ? 'touch' : 'mouse',
      'cube and Water garden saves survived the lake trip and a reset',
    )
  } finally {
    await page.close()
  }
}

;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      '--mute-audio',
    ],
  })
  try {
    await check(browser, 1440, 900, false)
    await check(browser, 390, 844, true)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
