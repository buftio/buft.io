const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { projects } = require('../src/lib/projects.ts')
const { assertLiveStory } = require('./live-story.cjs')
const base = process.argv[2] || 'http://localhost:8771'

async function revisit(browser) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1.5,
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/api/visit*', (route) => route.fulfill({ status: 204 }))
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  await page.goto(base)
  await page.locator('.garden-canvas.is-live').waitFor()
  await page.evaluate(() => {
    window.visits = []
  })
  const rounds = []
  for (let n = 1; n <= 5; n++) {
    for (const [index, project] of projects.entries()) {
      const next =
        index === 0
          ? '.hero-actions .enter-button'
          : '.dialog-nav button:nth-child(' + (index + 1) + ')'
      await page.locator(next).evaluate((button) => button.click())
      const dialog = page.locator('dialog[data-project="' + project.slug + '"]')
      await dialog.locator('.project-window-bar:not([data-loading])').waitFor()
      await page
        .locator('main:not([data-crossing])')
        .waitFor({ state: 'attached' })
      await assertLiveStory(page, project)
      await page.evaluate(() => {
        window.visits.push(
          new WeakRef(document.querySelector('dialog article')),
        )
      })
      await page.waitForTimeout(145)
    }
    await page.locator('.lake-link').tap()
    await page.locator('dialog').waitFor({ state: 'detached' })
    await page
      .locator('main:not([data-crossing])')
      .waitFor({ state: 'attached' })
    await page.locator('.site-header .brand').tap()
    await page.locator('.hero-actions').waitFor()
    // Give the 3D roots time to shut down before collecting their DOM wrappers.
    await page.waitForTimeout(1600)
    await cdp.send('HeapProfiler.collectGarbage')
    await page.waitForTimeout(100)
    await cdp.send('HeapProfiler.collectGarbage')
    const metrics = (await cdp.send('Performance.getMetrics')).metrics
    const value = (name) => metrics.find((m) => m.name === name).value
    const retained = await page.evaluate(
      () => window.visits.filter((el) => el.deref()).length,
    )
    const row = {
      tour: n,
      retained,
      nodes: value('Nodes'),
      listeners: value('JSEventListeners'),
      heapMiB: Math.round(value('JSHeapUsedSize') / 104857.6) / 10,
    }
    rounds.push(row)
    console.log(row)
  }
  assert.deepEqual(errors, [])
  assert.equal(
    rounds.at(-1).retained,
    0,
    'A closed story is still held in memory',
  )
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await revisit(browser)
  } finally {
    await browser.close()
  }
})()
