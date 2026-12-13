const { chromium } = require('playwright')
const assert = require('node:assert/strict')

const base = process.argv[2] || 'http://localhost:8771'

async function check(browser, width, height, reducedMotion) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 500,
    hasTouch: width < 500,
    reducedMotion,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.url())
  })
  page.setDefaultTimeout(25000)
  const click = (selector) => page.locator(selector).click()
  const fat = async () =>
    Number(await page.locator('.e-meter').getAttribute('data-fat'))
  async function checkControls() {
    const boxes = await page
      .locator('.e-atlas,.e-full,.e-zoom')
      .evaluateAll((nodes) =>
        nodes.map((n) => n.getBoundingClientRect().toJSON()),
      )
    assert.equal(boxes.length, 3)
    boxes.forEach((a, i) => {
      assert(a.left >= 0 && a.right <= width)
      for (const b of boxes.slice(i + 1))
        assert(
          a.right <= b.left ||
            a.left >= b.right ||
            a.bottom <= b.top ||
            a.top >= b.bottom,
          JSON.stringify(boxes),
        )
    })
  }
  try {
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    await page.addInitScript(() => {
      Object.defineProperty(document, 'fullscreenEnabled', { value: false })
      window.opened = false
      new MutationObserver((records) => {
        if (records.some((r) => r.attributeName === 'data-opening'))
          window.opened = true
      }).observe(document, {
        attributes: true,
        subtree: true,
        attributeFilter: ['data-opening'],
      })
    })
    await page.goto(base + '/p/epam2021')
    await page.waitForSelector('.project-window-bar:not([data-loading])')
    await click('.e-scan')
    if (reducedMotion !== 'reduce') {
      await page.waitForSelector('[data-opening]')
      await page.keyboard.press('Escape')
    }
    await page.waitForSelector('.e-war')
    assert.equal(
      await page.evaluate(() => window.opened),
      reducedMotion !== 'reduce',
    )
    await checkControls()
    assert((await fat()) >= 300)
    await click('.e-mine')
    await page.waitForFunction(
      () => Number(document.querySelector('.e-meter').dataset.fat) < 270,
    )
    await click('.e-atlas')
    await page.waitForSelector('.e-guide')
    const balance = await fat()
    await click('.e-full')
    await page.waitForSelector('[data-full]')
    await checkControls()
    await click('.e-full')
    await click('.e-compare')
    assert.equal(
      await page.locator('.e-compare').getAttribute('aria-pressed'),
      'true',
    )
    await click('[aria-label="Next place"]')
    assert.equal(
      await page.locator('.e-compare').getAttribute('aria-pressed'),
      'false',
    )
    await click('.e-place')
    assert.equal(await page.locator('.e-page p').count(), 2)
    assert.equal(await fat(), balance)
    await page.keyboard.press('Escape')
    await page.waitForFunction(
      (b) => Number(document.querySelector('.e-meter').dataset.fat) > b,
      balance,
    )
    await click('.e-scan')
    await page.waitForSelector('.e-scan:disabled')
    assert.equal(await page.locator('[data-opening]').count(), 0)
    assert.deepEqual(errors, [])
    console.log(width, height, reducedMotion, 'passed')
  } finally {
    await page.close()
  }
}
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    await check(browser, 1280, 800, 'no-preference')
    await check(browser, 320, 568, 'reduce')
    await check(browser, 390, 844, 'no-preference')
  } finally {
    await browser.close()
  }
})()
