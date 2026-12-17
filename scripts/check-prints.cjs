const { chromium } = require('playwright')
const { strict: assert } = require('node:assert')
const { projects } = require('../src/lib/projects.ts')
const site = process.argv[2] || 'http://localhost:8771'

async function check(browser, phone) {
  const page = await browser.newPage({
    viewport: phone
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: 'reduce',
  })
  const errors = []
  page.setDefaultTimeout(7400)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext
    window.graphics = false
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return !window.graphics && kind.includes('webgl')
        ? null
        : context.call(this, kind, ...args)
    }
  })
  const image = async (selector) =>
    page.waitForFunction(
      (selector) => document.querySelector(selector)?.naturalWidth > 80,
      selector,
    )
  const click = async (selector) =>
    phone ? page.tap(selector) : page.click(selector)
  try {
    await page.goto(site)
    await page.waitForSelector('.scene-error button')
    await image('.garden-poster img')
    await click('[aria-label="Night view"]')
    await image('.garden-night img')
    await click('.enter-button')
    await image('.glite-cafe img[src*="dunes"]')
    await click('.glite-correction')
    await image('.glite-cafe img[src*="glite"]')
    await click('.lake-link')
    await page.locator('dialog').waitFor({ state: 'detached' })
    assert.equal(new URL(page.url()).hash, '#' + projects[0].slug)
    await page.evaluate(() => {
      window.graphics = true
    })
    await click('.scene-error button')
    await page.waitForSelector('.garden-canvas.is-live')

    for (const project of projects.slice(1)) {
      await page.goto(site + '/p/' + project.slug)
      await page.waitForSelector('.project-window-bar:not([data-loading])')
      if (project.id === 'lumiprobe') {
        await page.waitForSelector('.lumi-stage.is-flat')
        await click('.lumi-switch')
        await page.waitForSelector('.lumi-switch[aria-pressed="true"]')
        assert.equal(
          await page.locator('.lumi-name strong').textContent(),
          'propan-2-ol',
        )
        await click('.lumi-board-primary')
        await page.waitForSelector('.lumi-stage.is-flat .lumi-atom:enabled')
        const paper = () =>
          page
            .locator('.lumi-clipboard')
            .evaluate((el) => getComputedStyle(el).backgroundColor)
        const before = await paper()
        await click('.lumi-dish.is-carbon')
        await page.waitForSelector('.lumi-laurels')
        assert.equal(
          await paper(),
          before,
          'Solving removed the clipboard paper',
        )
        assert.equal(await page.locator('.lumi-reaction canvas').count(), 0)
        await click('.lumi-board-primary')
        assert.equal(await page.locator('.lumi-reaction').count(), 0)
      } else if (project.id === 'yandex') {
        await image('.hiring-office .scene-still img')
        await click('.hiring-brief .hiring-next')
        await page.waitForSelector('.hiring-file')
      } else if (project.id === 'marketdata') {
        await image('.harbor-stage .scene-still img')
        await click('.harbor-notes fieldset button:last-child')
        await page.waitForSelector(
          '.harbor-notes fieldset button:last-child[aria-pressed=true]',
        )
      } else {
        await image('.story-print img')
        const copy = await page.locator('.story-print').innerText()
        assert(copy.includes(project.name))
        assert(copy.includes(project.details[0]))
        if (project.id === 'kontur') {
          await page.evaluate(() => {
            window.graphics = true
          })
          await click('.story-print button')
          await page.waitForSelector('.k-stage canvas')
          await page.evaluate(() => {
            window.graphics = false
          })
        }
      }
      console.log('Checked', project.name)
      await click('.lake-link')
      await page.waitForSelector('.scene-error')
      assert.equal(new URL(page.url()).hash, '#' + project.slug)
    }
    assert.deepEqual(errors, [])
    console.log(
      phone ? 'Touch' : 'Mouse',
      'fallback scenes, project navigation and GPU recovery passed',
    )
  } finally {
    await page.close()
  }
}

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  })
  try {
    await check(browser, false)
    await check(browser, true)
  } finally {
    await browser.close()
  }
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
