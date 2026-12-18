// node scripts/check-flights.cjs http://127.0.0.1:3262
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { projects } = require('../src/lib/projects.ts')
const { assertLiveStory } = require('./live-story.cjs')
const origin = process.argv[2] || 'http://localhost:8771'
const project = (id) => projects.find((p) => p.id === id)

// Sample the real, live layer. The old page snapshot should contain no copy
// of it, and stopping a crossing must return its canvas to the renderer pool.
function observe({ transitions, deny }) {
  if (!transitions) document.startViewTransition = undefined
  if (deny) {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      if (
        kind === 'webgl2' &&
        document.querySelector('.port-office') &&
        !this.isConnected
      ) {
        window.denied = true
        return null
      }
      return get.call(this, kind, ...args)
    }
  }
  window.trips = []
  let trip
  new MutationObserver(() => {
    const main = document.querySelector('main')
    const prop = main?.dataset.flight
    if (!prop) {
      trip = undefined
      return
    }
    if (!trip) {
      trip = { prop, rooms: [], delivered: false }
      window.trips.push(trip)
    }
    const canvas = main.querySelector('dialog > .crossing canvas')
    const slug = main.querySelector('dialog')?.dataset.project
    if (canvas?.width > 0 && canvas.height > 0 && !trip.rooms.includes(slug))
      trip.rooms.push(slug)
    if (main.hasAttribute('data-delivered')) trip.delivered = true
  }).observe(document, {
    subtree: true,
    attributes: true,
    attributeFilter: [
      'data-flight',
      'data-scene',
      'data-project',
      'data-delivered',
    ],
  })
}
async function check(
  browser,
  { touch = false, reduced = false, transitions = true, deny = false } = {},
) {
  const page = await browser.newPage({
    viewport: touch
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.setDefaultTimeout(14000)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(observe, { transitions, deny })
  await page.route('**/api/visit*', (request) =>
    request.fulfill({ status: 204 }),
  )
  const at = async (id) => {
    const p = project(id)
    await page
      .locator(
        'main:not([data-crossing]) dialog[data-project="' +
          p.slug +
          '"] .project-window-bar:not([data-loading])',
      )
      .waitFor()
    await assertLiveStory(page, p)
    assert.equal(new URL(page.url()).pathname, '/p/' + p.slug)
    assert.equal(
      await page
        .locator('main[data-flight],main[data-delivered], .crossing canvas')
        .count(),
      0,
    )
    assert.deepEqual(errors, [])
  }
  const hit = async (selector) => {
    const el = page.locator(selector)
    if (touch) await el.tap()
    else await el.click()
  }
  const trip = async (
    prop,
    to,
    selector = 'dialog article [data-carry="' + prop + '"]',
  ) => {
    const from = await page.locator('dialog').getAttribute('data-project')
    const link = page.locator(selector)
    assert.equal(await link.getAttribute('data-path'), to)
    assert(await link.getAttribute('aria-label'))
    // Back can restore the dialog before the camera places its links.
    await link.waitFor({ state: 'visible' })
    await link.scrollIntoViewIfNeeded()
    if (!touch && prop === 'mail') {
      await link.focus()
      assert(await link.evaluate((el) => el === document.activeElement))
      await page.keyboard.press('Enter')
    } else await hit(selector)
    await at(to)
    const trips = await page.evaluate(() => window.trips.splice(0))
    const expected =
      reduced || deny || prop === 'kids'
        ? []
        : [{ prop, rooms: [from, project(to).slug], delivered: true }]
    assert.deepEqual(trips, expected, prop + ' on the way to ' + to)
  }
  try {
    await page.goto(origin + '/p/' + project('marketdata').slug)
    await at('marketdata')
    await trip('cat', 'yandex')
    await hit('.hiring-cat')
    if (deny) {
      assert(await page.evaluate(() => window.denied))
      return
    }
    await trip('boat', 'marketdata')
    await trip('mail', 'yandex')
    if (reduced) return
    await trip('pig', 'quantori')
    await trip('beacon', 'marketdata')
    await trip('telescope', 'quantori')
    await trip('moth', 'lumiprobe')
    await trip('lens', 'epam')
    await trip('cart', 'akts')
    await trip('yarn', 'epam')
    await hit('.e-scan')
    await hit('.e-skip')
    await hit('.e-atlas')
    const move = touch ? 'Previous place' : 'Next place'
    for (
      let i = 0;
      i < 25 && !(await page.locator('.e-quarter-mill').count());
      i++
    )
      await hit('[aria-label="' + move + '"]')
    await trip('rug', 'akts', '.e-quarter-mill')
    await trip('cake', 'glite')
    assert((await page.locator('.glite-story.is-desert').count()) === 0)
    await page.goBack()
    await at('akts')
    await page.locator('.market-party').scrollIntoViewIfNeeded()
    await trip('kids', 'sperasoft', '.party-game')
    await page.goBack()
    await at('akts')
    await page.locator('.market-party').scrollIntoViewIfNeeded()
    await trip('bags', 'sperasoft')
    await trip('fruit', 'kontur')
    await trip('train', 'marketdata')
    if (touch) return

    // Go back while the letter is still in the air in the new room.
    await hit('[data-carry="mail"]')
    await page
      .locator('main[data-flight="mail"] .hiring-cat')
      .waitFor({ state: 'attached' })
    await page.goBack()
    await at('marketdata')
    await page.evaluate(() => window.trips.splice(0))
    await trip('mail', 'yandex')

    // Losing the overlay context must not strand the visitor on the water.
    await hit('[data-carry="boat"]')
    await page.locator('.crossing canvas').evaluate((canvas) => {
      canvas
        .getContext('webgl2')
        .getExtension('WEBGL_lose_context')
        ?.loseContext()
    })
    await at('marketdata')
    await page.evaluate(() => window.trips.splice(0))
    await trip('mail', 'yandex')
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
    for (const [label, config] of [
      ['Desktop with the tour and keyboard mail', {}],
      ['Touch without View Transitions', { touch: true, transitions: false }],
      ['Reduced motion', { touch: true, reduced: true }],
      ['No spare WebGL context', { deny: true }],
    ]) {
      await check(browser, config)
      console.log(label, 'passed')
    }
  } finally {
    await browser.close()
  }
})()
