const { assertRemembered } = require('./live-story.cjs')
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

const base = process.argv[2] || 'http://localhost:8771'

async function checkLockedSlide(page, mobile) {
  const lens = page.locator('.e-stage figure canvas')
  const box = await lens.boundingBox()
  const x = box.x + box.width * 0.5
  const y = box.y + box.height * 0.25
  const clip = { x: x - 40, y: y - 10, width: 80, height: 20 }
  const snapshot = () => page.screenshot({ clip, animations: 'disabled' })
  // The ready signal can arrive one compositor frame before the last slide tile.
  let before = await snapshot()
  for (let frame = 0; frame < 5; frame++) {
    const next = await snapshot()
    if (before.equals(next)) break
    before = next
  }
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 52, y + 6, { steps: 4 })
  await page.mouse.up()
  await page.mouse.dblclick(x, y)
  await page.mouse.wheel(0, -360)
  if (mobile) {
    const client = await page.context().newCDPSession(page)
    const pinch = (type, distance) =>
      client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: distance
          ? [
              { x: x - distance, y },
              { x: x + distance, y },
            ]
          : [],
      })
    await pinch('touchStart', 12)
    await pinch('touchMove', 22)
    await pinch('touchMove', 46)
    await pinch('touchEnd', 0)
    await client.detach()
  }
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  )
  assert(before.equals(await snapshot()), 'Slide moved before scan')
  assert.equal(await page.locator('.e-stage button').count(), 1)
  assert.equal(await page.locator('.e-scan').innerText(), 'Look inside')
}

async function check(browser, width, height, reducedMotion) {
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
  page.setDefaultTimeout(25000)
  const click = (selector) => page.locator(selector).click()
  const fat = async () =>
    Number(await page.locator('.e-meter').getAttribute('data-fat'))
  async function checkControls() {
    const boxes = await page
      .locator('.e-atlas,.e-full,.e-zoom')
      .evaluateAll((nodes) =>
        nodes.map((n) => n.getBoundingClientRect().toJSON()),
      )
    assert.equal(boxes.length, 3)
    boxes.forEach((a, i) => {
      assert(a.left >= 0 && a.right <= width)
      for (const b of boxes.slice(i + 1))
        assert(
          a.right <= b.left ||
            a.left >= b.right ||
            a.bottom <= b.top ||
            a.top >= b.bottom,
          JSON.stringify(boxes),
        )
    })
  }
  try {
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    await page.addInitScript(() => {
      Object.defineProperty(document, 'fullscreenEnabled', { value: false })
      window.opened = false
      new MutationObserver((records) => {
        if (records.some((r) => r.attributeName === 'data-opening'))
          window.opened = true
      }).observe(document, {
        attributes: true,
        subtree: true,
        attributeFilter: ['data-opening'],
      })
    })
    await page.goto(base + '/p/epam2021')
    await page.waitForSelector('.project-window-bar:not([data-loading])')
    await page.waitForSelector('main:not([data-crossing])')
    await checkLockedSlide(page, width < 500)
    await click('.e-scan')
    if (reducedMotion !== 'reduce') {
      await page.waitForSelector('[data-opening]')
      assert.deepEqual(
        await page
          .locator('.e-stage button:visible')
          .evaluateAll((buttons) => buttons.map((b) => b.textContent.trim())),
        ['Skip'],
      )
      await page.mouse.move(width / 2, height / 2)
      await page.mouse.wheel(0, -460)
      await page.waitForSelector('.e-stage[data-shot="castle"]', {
        timeout: 6000,
      })
      if (width < 500) await page.touchscreen.tap(width / 2, height / 2)
      else {
        await page.mouse.down()
        await page.mouse.move(width / 3, height / 3, { steps: 4 })
        await page.mouse.up()
      }
      await page.waitForSelector('.e-stage[data-shot="blight"]', {
        timeout: 6000,
      })
      await page.mouse.dblclick(width / 2, height / 2)
      await page.mouse.wheel(0, 200)
      assert.deepEqual(
        await page
          .locator('.e-stage button:visible')
          .evaluateAll((buttons) => buttons.map((b) => b.textContent.trim())),
        ['Skip'],
      )
    }
    await page.waitForSelector('.e-war')
    assert.equal(
      await page.evaluate(() => window.opened),
      reducedMotion !== 'reduce',
    )
    await checkControls()
    assert((await fat()) >= 300)
    await click('.e-mine')
    await page.waitForFunction(
      () => Number(document.querySelector('.e-meter').dataset.fat) < 270,
    )
    const firstPost = page.getByRole('button', {
      name: 'Build first lighthouse for 80 fat',
    })
    const budget = await fat()
    if (width < 500) await firstPost.tap()
    else await firstPost.press('Enter')
    await firstPost.waitFor({ state: 'detached' })
    await assertRemembered(page, 'lantern')
    await page.waitForFunction(
      (before) =>
        Number(document.querySelector('.e-meter').dataset.fat) < before - 40,
      budget,
    )
    const scale = () =>
      document.querySelector('.e-scale span:last-child').textContent
    const landing = await page.evaluate(scale)
    if (width <= 390) {
      await page.waitForFunction(
        (before) =>
          document.querySelector('.e-scale span:last-child').textContent !==
          before,
        landing,
      )
      const next = page.locator('.e-extend')
      await next.waitFor()
      await page.waitForTimeout(540)
      const box = await next.boundingBox()
      assert(box.width >= 44 && box.height >= 44)
      const price = await fat()
      await next.tap()
      await page.waitForFunction(
        (b) => Number(document.querySelector('.e-meter').dataset.fat) < b - 40,
        price,
      )
      await next.waitFor({ state: 'detached' })
    }
    const beforeZoom = await page.evaluate(scale)
    await click('[aria-label="Zoom in"]')
    await page.waitForFunction(
      (before) =>
        document.querySelector('.e-scale span:last-child').textContent !==
        before,
      beforeZoom,
    )
    await click('[aria-label="Fit entire slide"]')
    await page.waitForFunction((before) => {
      const label = document.querySelector(
        '.e-scale span:last-child',
      ).textContent
      return (
        label !== before && label.endsWith('mm') && parseFloat(label) >= 0.5
      )
    }, landing)
    await click('.e-atlas')
    await page.waitForSelector('.e-guide')
    const balance = await fat()
    await click('.e-full')
    await page.waitForSelector('[data-full]')
    await checkControls()
    await click('.e-full')
    await click('.e-compare')
    assert.equal(
      await page.locator('.e-compare').getAttribute('aria-pressed'),
      'true',
    )
    const seam = page.getByRole('slider', {
      name: 'Reveal the microscope slide',
    })
    await page.waitForFunction(
      () => document.querySelector('.e-divider input')?.value === '50',
    )
    await seam.press('End')
    assert.equal(await seam.inputValue(), '100')
    await seam.press('Home')
    assert.equal(await seam.inputValue(), '0')
    await seam.press('ArrowRight')
    assert.equal(await seam.inputValue(), '1')
    await click('[aria-label="Next place"]')
    assert.equal(await seam.count(), 0)
    assert.equal(
      await page.locator('.e-compare').getAttribute('aria-pressed'),
      'false',
    )
    await click('.e-place')
    assert.equal(await page.locator('.e-page p').count(), 2)
    assert.equal(await fat(), balance)
    if (width >= 390) {
      await click('.e-place')
      const next = '[aria-label="Next place"]'
      for (
        let i = 0;
        i < 25 && !(await page.locator('.e-quarter-mill').count());
        i++
      )
        await click(next)
      const mill = page.locator('.e-quarter-mill')
      await mill.waitFor({ timeout: 5500 })
      assert.equal(await mill.getAttribute('href'), '/p/akts2022')
      await mill.click({ trial: true })
      if (process.argv[3])
        await page.screenshot({
          path: process.argv[3] + '/epam-loom-' + width + '.png',
        })
      await click('.e-place')
      assert(!(await mill.isVisible()))
      await click('.e-place')
      await click('.e-compare')
      assert(!(await mill.isVisible()))
      await click('.e-compare')
      await mill.click({ trial: true })
      await click('.e-full')
      assert(!(await mill.isVisible()))
      await click('.e-full')
      await mill.click({ trial: true })
      await click(next)
      assert(!(await mill.isVisible()))
      assert.equal(await fat(), balance)
    }
    await page.keyboard.press('Escape')
    await page.waitForFunction(
      (b) => Number(document.querySelector('.e-meter').dataset.fat) > b,
      balance,
    )
    await click('.e-scan')
    await page.waitForSelector('.e-scan:disabled')
    assert.equal(await page.locator('[data-opening]').count(), 0)
    assert.deepEqual(errors, [])
    console.log(width, height, reducedMotion, 'passed')
  } catch (error) {
    if (process.argv[3])
      await page.screenshot({
        path: process.argv[3] + '/epam-fail-' + width + '.png',
      })
    throw error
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
    await check(browser, 1280, 800, 'no-preference')
    await check(browser, 320, 568, 'reduce')
    await check(browser, 390, 844, 'no-preference')
  } finally {
    await browser.close()
  }
})()
