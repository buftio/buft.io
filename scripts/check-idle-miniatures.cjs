const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')
const { chromium } = require('playwright')

const base = process.argv[2] || 'http://localhost:8771'
const output = process.argv[3]
if (output) mkdirSync(output, { recursive: true })

async function inspect(browser, phone, reduced = false) {
  const width = phone ? 390 : 1440
  const id = width + (reduced ? '-still' : '')
  const page = await browser.newPage({
    viewport: { width, height: phone ? 844 : 900 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && /WebGL|shader/i.test(m.text()))
      errors.push(m.text())
  })
  page.setDefaultTimeout(18000)
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.addInitScript(() => {
    const scenes = []
    window.__THREE_DEVTOOLS__ = new EventTarget()
    window.__THREE_DEVTOOLS__.addEventListener('observe', ({ detail }) => {
      if (detail.isScene) scenes.push(detail)
    })
    window.piece = (name) =>
      scenes.find((s) => s.getObjectByName(name))?.getObjectByName(name)
    window.steam = () => {
      const vapor = piece('tea-steam')
      for (let parent = vapor; parent; parent = parent.parent)
        if (!parent.visible) return null
      return vapor.material.uniforms.seconds.value
    }
    window.sky = () => piece('night-sky').material.uniforms.seconds.value
    window.hem = () => {
      const cloth = piece('roof-carpet').geometry
      const { position } = cloth.attributes
      return position.getZ(position.count - 1 - cloth.parameters.widthSegments)
    }
    window.moving = (selector) =>
      document
        .querySelector(selector)
        .getAnimations({ subtree: true })
        .some((animation) => animation.playState === 'running')
  })
  const shot = async (name) => {
    if (output)
      await page.screenshot({ path: output + '/' + id + '-' + name + '.png' })
  }
  const visit = async (slug) => {
    await page.goto(base + '/p/' + slug)
    await page.locator('.project-window-bar:not([data-loading])').waitFor()
    await page.locator('main:not([data-crossing])').waitFor()
    await page.waitForFunction(() => Boolean(piece('tea-steam')))
  }
  const checkMotion = async (snapshot) => {
    const before = await page.evaluate(snapshot)
    await page.waitForTimeout(610)
    const after = await page.evaluate(snapshot)
    for (const [key, value] of Object.entries(after)) {
      assert(Number.isFinite(value), key + ' is hidden')
      if (reduced)
        assert.equal(value, before[key], key + ' moved with reduced motion')
      else assert(value > before[key], key + ' stayed still')
    }
  }
  try {
    await visit('glite2025')
    assert.equal(
      await page.evaluate(() => steam()),
      null,
      'Dessert leaked into desert',
    )
    // Keep the same flight and drift as the sky fades out and back.
    const sky = await page.evaluateHandle(() =>
      ['.glite-clouds', '.glite-swifts'].flatMap((selector) =>
        document
          .querySelector(selector)
          .getAnimations()
          .filter((a) => a instanceof CSSAnimation),
      ),
    )
    const checkSky = async (state) =>
      assert.deepEqual(
        await sky.evaluate((motions) => motions.map((a) => a.playState)),
        reduced ? [] : [state, state],
        'Clouds and birds should stay on the same path through nightfall',
      )
    await checkSky('running')
    await shot('glite')
    await page.locator('.glite-correction').click()
    await page.waitForFunction(() => steam() !== null)
    if (!reduced) await page.waitForFunction(() => !piece('strawberry').visible)
    assert.equal(await page.evaluate(() => piece('tea-steam').count), 2)
    if (!phone) await page.mouse.move(1150, 315)
    await checkMotion(() => ({ coffee: steam() }))
    await checkSky('paused')
    await shot('cafe')
    await page.locator('.glite-lookup').click()
    await page.waitForTimeout(950)
    const before = await page.evaluate(() => steam())
    await page.getByRole('button', { name: 'Next word' }).click()
    await page.waitForTimeout(540)
    assert.equal(
      await page.evaluate(() => steam()),
      before,
      'Café redrew during a page turn',
    )
    await page
      .locator('.glite-conversation')
      .evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    await checkMotion(() => ({ coffee: steam() }))
    await page.locator('.glite-correction').click()
    await page.waitForFunction(() => steam() === null)

    await checkSky('running')
    await sky.dispose()

    await visit('quantori2024')
    await checkMotion(() => ({ tea: steam(), city: sky() }))
    await shot('quantori')

    await visit('akts2022')
    await checkMotion(() => ({ weaver: steam() }))
    assert.equal(
      await page.evaluate(() => moving('.designer-needle')),
      !reduced,
    )
    await shot('akts')
    await page.locator('.draw-toggle').click()
    await page.waitForFunction(() => !moving('.designer-needle'))
    await page.locator('.draw-toggle').click()
    if (phone) await page.locator('dialog').evaluate((d) => (d.scrollTop = 570))
    if (!reduced) await page.waitForFunction(() => hem() > 0.05)
    else assert.equal(await page.evaluate(() => hem()), 0)
    await shot('mill')
    if (!reduced) await page.waitForFunction(() => hem() === 0)
    assert.equal(await page.locator('.workshop-status').count(), 0)
    assert.deepEqual(errors, [])
    console.log(
      id,
      'Glite reveal and return, Quantori skyline, AKTS needle, hem and tea passed',
    )
  } finally {
    await page.close()
  }
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await inspect(browser, false)
    await inspect(browser, true)
    await inspect(browser, true, true)
  } finally {
    await browser.close()
  }
})()
