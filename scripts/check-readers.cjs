const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')
const base = process.argv[2] || 'http://localhost:8771'
const shots = process.argv[3]
if (shots) mkdirSync(shots, { recursive: true })

async function readers(browser, width, height) {
  const phone = width < 500
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: phone ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(9000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.addInitScript(() => {
    window.print = () => {
      window.printed = true
    }
  })
  const at = (s) => page.locator(s).first()
  const hit = (el) => (phone ? el.tap() : el.click())
  const snap = async (name) => {
    if (shots)
      await page.screenshot({ path: shots + '/' + width + '-' + name + '.png' })
  }
  const settle = async () => {
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(250)
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
  }
  const roundTrip = async (path, back, mode = 'button') => {
    const link = at('a[href="' + path + '"]')
    await link.evaluate((el) =>
      el.scrollIntoView({ block: 'center', behavior: 'instant' }),
    )
    await settle()
    const y = await page.evaluate(() => scrollY)
    const start = page.url()
    if (mode === 'escape') await link.press('Enter')
    else await hit(link)
    await page.waitForURL(base + path)
    const shrine = path.includes('carving')
    await at(
      shrine
        ? '#surface[data-ready]'
        : '.project-window-bar:not([data-loading])',
    ).waitFor()
    const button = page.getByRole('button', {
      name: 'Back to ' + back,
      exact: true,
    })
    await button.waitFor()
    await settle()
    await snap(back + '-' + path.split('/').pop())
    if (mode === 'escape') await page.keyboard.press('Escape')
    else if (mode === 'back') await page.goBack()
    else await hit(button)
    await page.waitForURL(start)
    await settle()
    if (mode === 'escape')
      assert(
        await link.evaluate((el) => document.activeElement === el),
        'keyboard focus lost',
      )
    const offset = await page.evaluate(() => scrollY)
    assert(
      Math.abs(offset - y) < 3,
      back + ' ' + path + ' moved from ' + y + ' to ' + offset,
    )
  }
  try {
    await page.goto(base + '/cv')
    await settle()
    await snap('cv')
    await hit(at('.cv-save'))
    await page.waitForFunction(() => window.printed)
    await page.emulateMedia({ media: 'print' })
    assert(!(await at('.cv-save').isVisible()))
    assert(await at('.cv-site').isVisible())
    await page.emulateMedia({ media: 'screen' })
    await roundTrip('/p/kontur2017', 'CV')
    await roundTrip('/p/glite2025', 'CV', 'escape')
    await roundTrip('/play/carving', 'CV')
    await roundTrip('/p/lumiprobe', 'CV', 'back')
    await hit(at('a[href="/thanks"]'))
    await page.waitForURL(base + '/thanks')
    await settle()
    await snap('thanks')
    const pictures = at('.visit-sketch')
    assert.equal(await page.locator('.visit-sketch').count(), 6)
    for (const sketch of await page.locator('.visit-sketch').all()) {
      await sketch.focus()
      const { target, width, height, moves } = await sketch.evaluate((el) => ({
        target: el.getAttribute('href'),
        width: el.clientWidth,
        height: el.clientHeight,
        moves: el
          .querySelector('[data-sketch]')
          .getAnimations({ subtree: true }).length,
      }))
      assert.match(target, /^\/p\//)
      assert(width >= 44 && height >= 44, target + ' credit tap area')
      assert.equal(moves > 0, !phone, target + ' motion preference')
    }
    await pictures.scrollIntoViewIfNeeded()
    await settle()
    await snap('sketches')
    await roundTrip('/p/kontur2017', 'Thanks')
    await hit(at('.thanks .brand'))
    await page.waitForURL(base + '/')
    await at('.garden-canvas.is-live').waitFor()
    const missing = await page.goto(base + '/off-the-map')
    assert.equal(missing.status(), 404)
    await settle()
    await snap('lost')
    const home = at('.lost .enter-button')
    if (phone) await hit(at('.paper-crossing'))
    else {
      await home.focus()
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector('.moon-wake')).opacity ===
          '1',
      )
      await snap('moon')
      await page.keyboard.press('Enter')
    }
    await page.waitForURL(base + '/')
    await at('.garden-canvas.is-live').waitFor()
    assert.match(await at('.world').getAttribute('aria-label'), /paper boat/)
    await page.waitForTimeout(780)
    await snap('home')
    await page.keyboard.press('ArrowRight')
    await at('.project-company').waitFor({ state: 'attached' })
    await hit(at('.site-header .brand'))
    await at('.hero-actions').waitFor()
    assert.doesNotMatch(
      await at('.world').getAttribute('aria-label'),
      /paper boat/,
    )
    await at('.site-header a[href^="mailto:"]').waitFor()
    const studio = at('.story-caption .work-link[href="/p/sperasoft2019"]')
    assert.equal(await studio.textContent(), 'Halo and FIFA')
    if (phone) await hit(studio)
    else await studio.press('Enter')
    await page.waitForURL(base + '/p/sperasoft2019')
    await at('.spera-story').waitFor()
    assert.deepEqual(errors, [])
    console.log(width, 'print, CV and credit returns, 404 and lake passed')
  } finally {
    await page.close()
  }
}
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const w of [1440, 390, 320])
      await readers(browser, w, w === 1440 ? 900 : w === 390 ? 844 : 568)
  } finally {
    await browser.close()
  }
})()
