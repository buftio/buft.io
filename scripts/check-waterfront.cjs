// node scripts/check-waterfront.cjs http://localhost:8771
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { projects } = require('../src/lib/projects.ts')
const base = process.argv[2] || 'http://localhost:8771'

async function check(browser, phone) {
  const page = await browser.newPage({
    viewport: phone
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    hasTouch: phone,
    isMobile: phone,
    deviceScaleFactor: 2,
    reducedMotion: phone ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (/GL_INVALID|shader error|program not valid/i.test(m.text()))
      errors.push(m.text())
  })
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.addInitScript(() => {
    window.waterFrames = 0
    const firstSize = new MutationObserver((changes) => {
      const sizes = changes.filter(
        ({ target }) =>
          target instanceof HTMLCanvasElement &&
          target.closest('.market-canvas, .spera-canvas'),
      )
      if (!sizes.length) return
      firstSize.disconnect()
      window.intermediateSizes = sizes.flatMap(
        ({ target, attributeName: side, oldValue }) =>
          oldValue && Number(oldValue) !== target[side]
            ? [`${side} ${oldValue} → ${target[side]}`]
            : [],
      )
    })
    firstSize.observe(document, {
      subtree: true,
      attributeFilter: ['width', 'height'],
      attributeOldValue: true,
    })
    const clear = WebGL2RenderingContext.prototype.clear
    WebGL2RenderingContext.prototype.clear = function (mask) {
      if (this.canvas.closest?.('.river')) window.waterFrames++
      clear.call(this, mask)
    }
  })
  const river = page.locator('dialog .river')
  const top = () =>
    page
      .locator('dialog')
      .evaluate((el) => el.scrollTo({ top: 0, behavior: 'instant' }))
  const bottom = () =>
    page
      .locator('dialog')
      .evaluate((el) =>
        el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }),
      )
  const frames = () => page.evaluate(() => window.waterFrames)
  const quiet = async () => {
    await page.waitForTimeout(200)
    const draws = await frames()
    await page.waitForTimeout(300)
    assert.equal(await frames(), draws, 'Idle or hidden water kept rendering')
  }
  try {
    for (const { id, slug } of projects) {
      await page.goto(base + '/p/' + slug)
      await page.locator('.project-window-bar:not([data-loading])').waitFor()
      assert.equal(await river.getAttribute('data-hour'), id)
      if (id === 'akts' || id === 'sperasoft') {
        assert.deepEqual(
          await page.evaluate(() => window.intermediateSizes),
          [],
          id + ' allocated extra drawing buffers at startup',
        )
      }
      await page.waitForTimeout(120)
      if (
        await river.evaluate(
          (el) => el.getBoundingClientRect().top >= innerHeight,
        )
      ) {
        assert.equal(
          await river.locator('canvas').count(),
          0,
          id + ' started offscreen',
        )
      }
      await bottom()
      await page.waitForFunction(
        () => document.querySelector('dialog .river img')?.complete,
      )
      const width = await river.locator('img').evaluate(async (img) => {
        await img.decode()
        return img.naturalWidth
      })
      assert(width > 0, id + ' failed to decode its waterfront')
      await page.waitForSelector('.river[data-live] canvas')
      const pixels = await river
        .locator('canvas')
        .evaluate((c) => c.width * c.height)
      assert(pixels >= 60000 && pixels < 1103000, id + ' pixel budget')
      assert((await frames()) > 0)
      for (const target of [
        '.river-left .river-houses',
        '.river-right .river-houses',
        '.river-ferry',
      ]) {
        assert(
          await river.locator(target).evaluate((el) => {
            const r = el.getBoundingClientRect()
            return (
              r.width >= 44 &&
              r.height >= 44 &&
              document.elementFromPoint(
                r.x + r.width / 2,
                r.y + r.height / 2,
              ) === el
            )
          }),
          id + ' blocked ' + target,
        )
      }
      if (id !== 'glite') continue
      if (phone) await quiet()
      else {
        const seen = await frames()
        await page.waitForFunction((prior) => window.waterFrames > prior, seen)
      }
      await top()
      await quiet()
      await bottom()
      const canvas = river.locator('canvas')
      const loss = await canvas.evaluateHandle((c) =>
        c.getContext('webgl2').getExtension('WEBGL_lose_context'),
      )
      if (await loss.evaluate((ext) => !!ext)) {
        await loss.evaluate((ext) => ext.loseContext())
        await page.waitForSelector('.river:not([data-live])')
        assert(
          await river.locator('img').evaluate((img) => img.naturalWidth > 0),
        )
        await loss.evaluate((ext) => ext.restoreContext())
        await page.waitForSelector('.river[data-live]')
      }
      await loss.dispose()
    }
    assert.deepEqual(errors, [])
    console.log(
      phone ? 'Phone, reduced motion' : 'Desktop',
      'passed all nine waterfronts',
    )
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
    await check(browser, false)
    await check(browser, true)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
