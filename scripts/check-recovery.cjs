const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const site = process.argv[2] || 'http://localhost:8771'

async function retry(browser, name) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  try {
    page.setDefaultTimeout(7500)
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    let offline = true
    let retried = false
    await page.route(
      new RegExp('/' + name + '\\.(avif|webp|glb)$'),
      (route) => {
        if (offline) return route.abort('failed')
        retried = true
        return route.continue()
      },
    )
    await page.goto(site + '/')
    const retry = page.getByRole('button', { name: 'Retry 3D scene' })
    await retry.waitFor()
    offline = false
    await retry.tap()
    await page.locator('.garden-canvas.is-live').waitFor()
    assert(retried)
    assert.equal(await retry.count(), 0)
    console.log(name, 'downloaded after Retry')
  } finally {
    await page.close()
  }
}

async function controls(browser, reducedMotion) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion,
  })
  try {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(8500)
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    await page.goto(site + '/')
    await page.locator('.garden-canvas.is-live').waitFor()
    await page.locator('.project-nav a').nth(1).press('Enter')
    await page.waitForURL(/#glite/)
    await page.keyboard.press('Enter')
    await page.waitForURL(/p\/glite/)
    const settle = async () => {
      const slug = new URL(page.url()).pathname.split('/').pop()
      await page
        .locator(
          'dialog[data-project="' +
            slug +
            '"] .project-window-bar:not([data-loading])',
        )
        .waitFor()
      await page
        .locator('#project-heading:focus')
        .waitFor({ state: 'attached' })
      await page.locator('[data-crossing]').waitFor({ state: 'detached' })
    }
    for (const name of ['quantori', 'yandex']) {
      await settle()
      await page.locator('.bar-steps button').last().press('Enter')
      await page.waitForURL(new RegExp('/p/' + name))
    }
    await settle()
    await page.keyboard.press('Escape')
    await page.waitForURL(/#yandex/)
    await page.locator('[data-crossing]').waitFor({ state: 'detached' })
    await page
      .locator('.project-nav a.current[aria-label="Yandex"]:focus')
      .waitFor()
    await page.keyboard.press('ArrowRight')
    await page.waitForURL(/#akts/)

    for (const [path, selector] of [
      ['/play/carving', '#surface[data-ready]'],
      ['/p/sperasoft2019', '.spera-ramp'],
      ['/p/lumiprobe', '.lumi-switch'],
    ]) {
      await page.goto(site + path)
      const game = page.locator(selector)
      await game.focus()
      const handled = await game.evaluate((control) =>
        [
          { key: 'ArrowLeft', altKey: true },
          { key: 'ArrowRight', metaKey: true },
          { key: 'r', ctrlKey: true },
        ].filter(
          (options) =>
            !control.dispatchEvent(
              new KeyboardEvent('keydown', {
                ...options,
                bubbles: true,
                cancelable: true,
              }),
            ),
        ),
      )
      assert.deepEqual(handled, [], selector + ' should preserve browser keys')
    }
    assert.deepEqual(errors, [])
    console.log(
      reducedMotion,
      'project return focus and browser shortcuts passed',
    )
  } finally {
    await page.close()
  }
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const model of ['sitting', 'rock', 'valley'])
      await retry(browser, model)
    for (const mode of ['reduce', 'no-preference'])
      await controls(browser, mode)
  } finally {
    await browser.close()
  }
})()
