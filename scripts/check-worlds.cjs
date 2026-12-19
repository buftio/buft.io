const { chromium } = require('playwright')
const assert = require('node:assert/strict')

const base = process.argv[2] || 'http://localhost:8771'
const order = [
  'glite2025',
  'quantori2024',
  'yandex2023',
  'akts2022',
  'marketdata2022',
  'epam2021',
  'sperasoft2019',
  'kontur2017',
  'lumiprobe',
]
async function checkFirstPaint(browser) {
  const page = await browser.newPage({ javaScriptEnabled: false })
  try {
    for (const slug of order) {
      await page.goto(base + '/p/' + slug)
      const height = await page
        .locator('dialog article')
        .evaluate((el) => el.offsetHeight)
      assert(
        height >= page.viewportSize().height,
        slug + ' rendered without its layout before hydration',
      )
    }
    console.log('All nine direct links rendered full-height before JavaScript')
  } finally {
    await page.close()
  }
}

async function walk(browser, width, height, reducedMotion) {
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
  page.setDefaultTimeout(15000)
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.addInitScript(() => {
    Object.defineProperty(document, 'fullscreenEnabled', { value: false })
    window.crossings = []
    new MutationObserver((records) => {
      for (const record of records)
        if (record.target.dataset.crossing)
          window.crossings.push(record.target.dataset.crossing)
    }).observe(document, {
      attributes: true,
      attributeFilter: ['data-crossing'],
      subtree: true,
    })
  })
  const idle = () =>
    page.locator('main:not([data-crossing])').waitFor({ state: 'attached' })
  const dialog = page.locator('dialog.project-dialog')
  const ready = async (i) => {
    await page.waitForURL(base + '/p/' + order[i])
    await page
      .locator(
        `dialog[data-project="${order[i]}"] .project-window-bar:not([data-loading])`,
      )
      .waitFor()
    await idle()
    assert.equal(await dialog.locator('article #project-heading').count(), 1)
    assert.equal(await dialog.locator('article').count(), 1)
    assert.equal(
      await dialog
        .locator('button[aria-current=page]')
        .getAttribute('aria-label'),
      await dialog.locator('#project-heading').textContent(),
    )
    assert(
      await dialog.evaluate(
        (d) =>
          d.matches(':modal') &&
          d.scrollTop === 0 &&
          d.scrollWidth <= d.clientWidth + 1 &&
          d.clientHeight === innerHeight &&
          d.contains(document.activeElement),
      ),
    )
    assert(
      await dialog
        .locator('canvas')
        .evaluateAll(
          (canvases) =>
            canvases.length > 0 &&
            canvases.every(
              (c) =>
                !c.offsetWidth ||
                Math.abs(c.offsetWidth - c.parentElement.offsetWidth) < 2,
            ),
        ),
    )
  }
  const select = async (index) => {
    const compass = dialog.locator('.world-compass')
    if (await compass.isVisible()) await compass.click()
    await dialog.locator('.dialog-nav button').nth(index).click()
    await ready(index)
    assert.equal(await compass.getAttribute('aria-expanded'), 'false')
  }
  try {
    await page.goto(base + '/#glite2025')
    await page.waitForSelector('.garden-canvas.is-live')
    await page.locator('a.enter-button').press('Enter')
    await ready(0)
    await dialog.locator('.glite-correction').click()
    await dialog.locator('.glite-story:not(.is-desert)').waitFor()
    for (let i = 1; i < order.length; i++) {
      await select(i)
      if (i === 1) {
        const turns = dialog.locator('.q-turns')
        const right = turns.getByRole('button', { name: 'Turn right' })
        await dialog.locator('.q-agent button').click()
        await turns.getByText('Turn right twice.').waitFor()
        assert.equal(
          await page.evaluate(() => localStorage.getItem('buft.docking.v1')),
          null,
        )
        await right.click()
        await turns
          .getByText('Molecule 1 of 3. Turn right once.')
          .waitFor({ state: 'attached' })
        await right.press('Enter')
        await turns.getByText('2 / 3').waitFor()
        for (let n = 0; n < 3; n++) await right.press('ArrowLeft')
        await turns.getByText('3 / 3').waitFor()
        const area = await dialog.locator('.q-stage figure').boundingBox()
        const y = area.y + area.height * (width < 500 ? 0.3 : 0.5)
        const x = area.x + area.width * (width < 500 ? 0.28 : 0.49)
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(
          x + (Math.min(260, area.width * 0.52) * 2) / 3,
          y,
          {
            steps: 6,
          },
        )
        await page.mouse.up()
        await dialog.locator('.q-jigsaw').waitFor({ state: 'attached' })
        assert.equal(await dialog.locator('.q-stage .play-cover').count(), 0)
        await dialog.locator('.q-piece').first().waitFor()
        assert.equal(await dialog.locator('.q-piece').count(), 6)
        const ids = await page.evaluate(() =>
          JSON.parse(localStorage.getItem('buft.docking.v1')),
        )
        assert.equal(new Set(ids).size, 3)
      }
      if (i === 8) {
        await dialog.locator('.lumi-sketch').waitFor()
        assert.equal(await dialog.locator('.lumi-sketch g').count(), 3)
      }
      if (i === 4) {
        assert.equal(
          await page.evaluate(() => localStorage.getItem('buft.harbor.v1')),
          null,
        )
        await dialog.getByText('Roadmap', { exact: true }).click()
        assert.equal(
          await page.evaluate(() => localStorage.getItem('buft.harbor.v1')),
          '1',
        )
        await dialog.locator('.full-toggle').click()
        await dialog.locator('[data-full]').waitFor()
        await page.keyboard.press('Escape')
        await dialog.locator('[data-full]').waitFor({ state: 'detached' })
      }
      if (i === 5) {
        await dialog.locator('.e-scan').press('Enter')
        await dialog.locator('.e-war').waitFor()
        assert(page.workers().length > 0, 'No scan worker running')
      }
    }
    await select(7)
    await page.keyboard.press('Escape')
    await page.waitForURL(base + '/#' + order[7])
    await idle()
    await page.waitForFunction(() =>
      document.activeElement?.matches('a.enter-button'),
    )
    const trips = await page.evaluate(() => window.crossings)
    assert.equal(trips.length, reducedMotion === 'reduce' ? 0 : 11)
    await page.goForward()
    await ready(7)
    await page.goBack()
    await dialog.waitFor({ state: 'detached' })
    await page.goto(base + '/p/glite2025')
    await ready(0)
    await dialog.locator('.river-left').click()
    await ready(3)
    await dialog.locator('.lake-link').click()
    await page.waitForURL(base + '/#' + order[3])
    await idle()
    await page.locator('.project-nav [aria-label=Home]').click()
    await page.waitForSelector('.garden-canvas.is-live')
    await page.locator('.stone-door').hover()
    await page.waitForTimeout(450)
    const cv = page.getByRole('link', { name: 'View CV' })
    assert.equal(await cv.getAttribute('aria-haspopup'), null)
    await cv.click()
    await page.waitForURL(base + '/cv')
    await page.getByRole('heading', { name: 'Research' }).waitFor()
    assert.equal(
      await page.locator('.cv-sheet nav a[href^="/p/"]').count(),
      order.length,
    )
    assert.equal(await page.locator('dialog[open]').count(), 0)
    await page.goBack()
    await cv.waitFor()
    assert.deepEqual(errors, [])
    console.log(width, height, reducedMotion, 'passed')
  } catch (e) {
    console.error(
      width,
      page.url(),
      errors,
      await page.evaluate(() => [
        window.crossings,
        document.activeElement?.className,
      ]),
    )
    throw e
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
    await checkFirstPaint(browser)
    for (const args of [
      [1440, 900, 'no-preference'],
      [390, 844, 'reduce'],
      [844, 390, 'no-preference'],
    ])
      await walk(browser, ...args)
  } finally {
    await browser.close()
  }
})()
