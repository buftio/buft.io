const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')
const { join } = require('node:path')
const { withBrowser, site, device } = require('./lib/browser.cjs')

const game = '/play/multiverse'
const proof = process.env.SHORE_SHOTS
if (proof) mkdirSync(proof, { recursive: true })

async function shot(page, name) {
  if (proof) await page.screenshot({ path: join(proof, name + '.png') })
}

async function firstPaint(browser) {
  const page = await browser.newPage({ ...device(), javaScriptEnabled: false })
  try {
    await page.route('**/wake.avif', (route) => route.abort())
    await page.goto(site + game)
    const eye = page.locator('.watcher-closeup')
    assert.ok(await eye.isVisible())
    assert.match(
      await eye.evaluate((node) => getComputedStyle(node).backgroundImage),
      /data:image\/webp/,
    )
    assert.equal(await page.locator('canvas, .mv-poster').count(), 0)
    await shot(page, 'first-paint')
  } finally {
    await page.close()
  }
}

async function waitForCamp(browser) {
  const page = await browser.newPage(device())
  const hold = Promise.withResolvers()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  try {
    await page.route('**/sitting.glb*', async (route) => {
      await hold.promise
      await route.continue()
    })
    await page.goto(site + game, { waitUntil: 'domcontentloaded' })
    await page.locator('.mv-floor canvas').waitFor()
    const blade = page.locator('#mv-brow')
    await page.waitForTimeout(480)
    const before = await blade.getAttribute('d')
    assert.ok(await page.locator('.mv-start').isDisabled())
    await shot(page, 'waiting')
    await page.keyboard.press('Escape')
    const quality = page.getByRole('combobox', { name: 'Quality' })
    await quality.selectOption('map')
    assert.ok(
      await page.locator('.mv-start').isEnabled(),
      'The illustrated eye can start even while a model is stalled',
    )
    await quality.selectOption('auto')
    assert.ok(
      await page.locator('.mv-start').isDisabled(),
      'Switching back to 3D waits for the model',
    )
    await page.keyboard.press('Escape')
    hold.resolve()
    await page.locator('.mv[data-ready] .mv-wake[data-live]').waitFor()
    await page.waitForTimeout(920)
    assert.notEqual(await blade.getAttribute('d'), before)
    assert.equal(await page.locator('.mv-omen g').count(), 9)
    assert.equal(await page.locator('.mv-poster').count(), 0)
    await shot(page, 'held')
    await page.getByRole('button', { name: 'Begin the watch' }).click()
    await page.locator('.mv[data-mode=intro] .mv-wake[data-closing]').waitFor()
    await page.getByRole('button', { name: 'Skip intro' }).click()
    await page.locator('.mv[data-mode=play]').waitFor()
    await page.locator('.mv-wake').waitFor({ state: 'detached' })
    assert.deepEqual(errors, [])
  } finally {
    hold.resolve()
    await page.close()
  }
}

function noWebGL() {
  const context = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    if (type === 'webgl2' || type === 'webgl') return null
    return context.call(this, type, ...rest)
  }
}

async function through(browser, { width, reduced = false, flat = false }) {
  const page = await browser.newPage(device({ width, reduced }))
  const errors = [],
    requests = []
  const touch = width < 500
  const label = [
    width,
    reduced ? 'still' : 'live',
    flat ? 'poster' : 'water',
  ].join('-')
  page.setDefaultTimeout(20000)
  page.on('request', (req) => requests.push(new URL(req.url()).pathname))
  await page.route('**/api/visit*', (route) => route.fulfill({ status: 204 }))
  if (flat) await page.addInitScript(noWebGL)
  try {
    await page.goto(site)
    await page
      .locator(flat ? '.scene-error' : '.garden-canvas.is-live')
      .waitFor()
    const door = page.getByRole('link', { name: /Follow the footprints/ })
    if (!reduced) assert.equal(await door.count(), 0)
    await door.waitFor()
    assert.equal(await door.getAttribute('href'), game)
    for (const el of [door, door.locator('.echo-pool')]) {
      const target = await el.evaluate((node) => {
        const { x, y, width, height } = node.getBoundingClientRect()
        const hit = document.elementFromPoint(x + width / 2, y + height / 2)
        return (
          width >= 44 &&
          height >= 44 &&
          x >= 0 &&
          x + width <= innerWidth &&
          node.closest('a').contains(hit)
        )
      })
      assert.ok(target, label + ' reachable figure and reflection')
    }
    await page.waitForTimeout(reduced ? 180 : 2500)
    if (reduced)
      assert.equal(
        await door.evaluate(
          (node) => node.getAnimations({ subtree: true }).length,
        ),
        0,
      )
    await shot(page, label)
    if (!touch) {
      await door.hover()
      await page.getByRole('button', { name: 'Night view' }).click()
      await page.getByRole('button', { name: 'Ambient sound' }).click()
    }
    assert.deepEqual(
      requests.filter(
        (path) => path.startsWith(game) || path.includes('/stills/multiverse/'),
      ),
      [],
    )
    page.on('pageerror', (e) => errors.push(e.message))
    if (touch) await door.locator('.echo-pool').tap()
    else await door.press('Enter')
    await page.locator('.mv[data-ready]').waitFor()
    assert.equal(new URL(page.url()).pathname, game)
    assert.equal(await page.locator('.mv-wake').isVisible(), true)
    assert.equal(await page.locator('.mv[data-flat]').count(), Number(flat))
    assert.equal(await page.locator('.mv canvas').count(), Number(!flat))
    assert.equal(requests.includes('/stills/multiverse/title.avif'), false)
    await page.waitForTimeout(800)
    await shot(page, label + '-eye')
    if (flat) {
      await page.locator('.mv-start').tap()
      await page.getByRole('button', { name: 'Skip intro' }).tap()
      await page.locator('.mv-plates[data-image="lake"]').waitFor()
      await shot(page, label + '-play')
    } else {
      if (touch) await page.goBack()
      else await page.locator('.mv-return').click()
      await page.locator('.garden-canvas.is-live').waitFor()
      assert.equal(new URL(page.url()).pathname, '/')
      if (!touch) {
        for (const name of ['Night view', 'Ambient sound'])
          assert.equal(
            await page
              .getByRole('button', { name })
              .getAttribute('aria-pressed'),
            'true',
          )
      }
      assert.equal(await page.locator('.echo-crossing, .mv').count(), 0)
    }
    assert.deepEqual(errors, [])
    console.log('ok', label)
  } finally {
    await page.close()
  }
}

withBrowser(async (browser) => {
  await firstPaint(browser)
  await waitForCamp(browser)
  console.log(
    'ok first paint without scripts or AVIF, stalled camp, start and skip',
  )
  await through(browser, { width: 1440 })
  await through(browser, { width: 390, reduced: true })
  await through(browser, { width: 375, reduced: true, flat: true })
}).catch((e) => {
  console.error(e)
  process.exitCode = 1
})
