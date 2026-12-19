const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { projects } = require('../src/lib/projects.ts')
const { assertLiveStory } = require('./live-story.cjs')
const base = process.argv[2] || 'http://localhost:8771'

const phone = {
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 1.5,
}

async function lake(browser, options) {
  const page = await browser.newPage(options)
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
  const collect = async () => {
    // Give the 3D roots time to shut down before collecting their DOM wrappers.
    await page.waitForTimeout(1600)
    await cdp.send('HeapProfiler.collectGarbage')
    await page.waitForTimeout(100)
    await cdp.send('HeapProfiler.collectGarbage')
    return page.evaluate(() => window.visits.filter((el) => el.deref()).length)
  }
  const remember = () =>
    page.evaluate(() => {
      window.visits.push(new WeakRef(document.querySelector('dialog article')))
    })
  return { page, cdp, errors, collect, remember }
}

async function revisit(browser) {
  const { page, cdp, errors, collect, remember } = await lake(browser, {
    ...phone,
    reducedMotion: 'reduce',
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
      await remember()
      await page.waitForTimeout(145)
    }
    await page.locator('.lake-link').tap()
    await page.locator('dialog').waitFor({ state: 'detached' })
    await page
      .locator('main:not([data-crossing])')
      .waitFor({ state: 'attached' })
    await page.locator('.site-header .brand').tap()
    await page.locator('.hero-actions').waitFor()
    const retained = await collect()
    const metrics = (await cdp.send('Performance.getMetrics')).metrics
    const value = (name) => metrics.find((m) => m.name === name).value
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
  assert.equal(
    rounds.at(-1).retained,
    0,
    'A closed story is still held in memory',
  )
  assert.deepEqual(errors, [])
  await page.close()
}

async function crossings(browser, options) {
  const { page, errors, collect, remember } = await lake(browser, {
    ...options,
    reducedMotion: 'no-preference',
  })
  const hit = (link) => (options.hasTouch ? link.tap() : link.click())
  for (const id of ['kontur', 'epam']) {
    const project = projects.find((entry) => entry.id === id)
    await hit(page.locator(`.project-nav a[aria-label="${project.name}"]`))
    for (let visit = 0; visit < 2; visit++) {
      await hit(page.locator(`a.enter-button[data-trip="${id}"]`))
      await page
        .locator(
          'main:not([data-crossing]) .project-window-bar:not([data-loading])',
        )
        .waitFor()
      await assertLiveStory(page, project)
      await remember()
      await hit(page.locator('.lake-link'))
      await page.locator('dialog').waitFor({ state: 'detached' })
      await page
        .locator('main:not([data-crossing]) .garden-canvas.is-live')
        .waitFor()
      assert.equal(
        await collect(),
        0,
        `A ${project.name} visit stayed on the lake`,
      )
    }
    console.log(
      options.viewport.width,
      `Both ${project.name} visits released their rooms`,
    )
  }
  assert.deepEqual(errors, [])
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await revisit(browser)
    await crossings(browser, { viewport: { width: 1440, height: 900 } })
    await crossings(browser, phone)
  } finally {
    await browser.close()
  }
})()
