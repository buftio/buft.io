const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { projects } = require('../src/lib/projects.ts')
const site = process.argv[2] || 'http://localhost:8771'

async function check(browser, touch) {
  const width = touch ? 390 : 1440
  const height = touch ? 844 : 900
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: touch ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.addInitScript(() =>
    Object.defineProperty(document, 'fullscreenEnabled', { value: false }),
  )
  const at = (s) => page.locator(s)
  const hit = (target) => (touch ? target.tap() : target.click())
  const active = async (i) => {
    await page.waitForFunction(
      (i) =>
        document
          .querySelectorAll('.project-nav a')
          [i + 1]?.matches('[aria-current="step"]'),
      i,
    )
    assert.equal(await at('dialog').count(), 0)
  }
  const client = touch ? await page.context().newCDPSession(page) : null
  async function drag(x, y, dx, steps) {
    for (let i = 0; i <= steps; i++) {
      const cx = x + (i * dx) / steps
      if (client)
        await client.send('Input.dispatchTouchEvent', {
          type: i === 0 ? 'touchStart' : 'touchMove',
          touchPoints: [{ x: cx, y }],
        })
      else {
        await page.mouse.move(cx, y)
        if (i === 0) await page.mouse.down()
      }
    }
    if (client)
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      })
    else await page.mouse.up()
  }
  try {
    await page.goto(site)
    await at('.garden-canvas.is-live').waitFor()
    await active(-1)
    if (!touch) {
      await page.keyboard.press('ArrowDown')
      await active(0)
      await page.keyboard.press('ArrowUp')
      await active(-1)
    }
    await drag(width * 0.72, height * 0.3, -18, 2)
    await page.waitForTimeout(200)
    await active(-1)
    await drag(width * 0.72, height * 0.3, -width * (touch ? 0.34 : 0.14), 7)
    await active(0)
    if (touch) {
      await drag(width * 0.92, height * 0.24, -width * 0.84, 6)
      await page.waitForTimeout(150)
      await active(1)
      await drag(width * 0.1, height * 0.24, width * 0.78, 6)
      await page.waitForTimeout(150)
      await active(0)
    }
    console.log(width, 'short drag stays put, one swipe selects one project')
    const tabs = at('.project-nav a')
    const point = async (i) => {
      const b = await tabs.nth(i + 1).boundingBox()
      return [b.x + b.width / 2, b.y + b.height / 2]
    }
    const [x, y] = await point(0)
    const [end] = await point(5)
    await drag(x, y, end - x, 12)
    await page.waitForTimeout(450)
    await active(5)
    await drag(end, y, x - end, 12)
    await page.waitForTimeout(450)
    await active(0)
    await hit(tabs.nth(1))
    await at(
      'dialog[data-project="' +
        projects[0].slug +
        '"] .project-window-bar:not([data-loading])',
    ).waitFor()
    await at('main:not([data-crossing])').waitFor()
    console.log(width, 'scrub in both directions, lift to stay, tap to enter')
    if (!touch) {
      const choices = at('.dialog-nav button')
      await choices.first().focus()
      await page.keyboard.press('End')
      assert(
        await choices.last().evaluate((el) => el === document.activeElement),
      )
      await page.keyboard.press('ArrowRight')
      assert(
        await choices.first().evaluate((el) => el === document.activeElement),
      )
      await page.keyboard.press('Tab')
      assert.equal(await at('.dialog-nav button:focus').count(), 0)
    }
    await hit(at('.lake-link'))
    await at('dialog').waitFor({ state: 'detached' })
    await at('main:not([data-crossing])').waitFor()
    await active(0)
    await page.goto(site + '/p/quantori2024')
    await at('.project-window-bar:not([data-loading])').waitFor()
    const expand = page.getByRole('button', {
      name: 'Full screen',
      exact: true,
    })
    await hit(expand)
    const collapse = page.getByRole('button', { name: 'Exit full screen' })
    await collapse.waitFor()
    assert(await at('.project-window-bar').evaluate((el) => el.inert))
    await hit(collapse)
    await expand.waitFor()
    assert(await expand.evaluate((el) => el === document.activeElement))
    await page.goto(site + '/play/carving/relief.html')
    const pct = () => at('#progress').evaluate((m) => m.value)
    const stone = at('#surface')
    await at('.game[data-guide]').waitFor()
    const box = await stone.boundingBox()
    const x0 = box.x + box.width * 0.3
    const row = box.y + box.height * 0.56
    await drag(x0, row, box.width * 0.4, 15)
    await at('.game:not([data-guide])').waitFor()
    await page.waitForTimeout(100)
    const mark = await stone.evaluate((c) => c.toDataURL())
    await hit(at('#reset'))
    await at('.game[data-guide] #chisel svg').waitFor()
    await hit(at('#undo'))
    assert(
      (await stone.evaluate((c) => c.toDataURL())) === mark,
      'Undo reset should restore the exact carving',
    )
    await page.keyboard.press('Control+z')
    await at('.game[data-guide]').waitFor()
    await stone.focus()
    await page.keyboard.down('ArrowLeft')
    await page.waitForTimeout(300)
    await page.keyboard.up('ArrowLeft')
    await page.keyboard.down('ArrowRight')
    await page.waitForTimeout(620)
    await page.keyboard.up('ArrowRight')
    await page.waitForTimeout(50)
    assert((await pct()) > 0)
    await drag(
      box.x + box.width * 0.03,
      box.y + box.height * 0.06,
      box.width * 0.04,
      5,
    )
    await at('#glint').waitFor()
    const spark = await at('#glint').boundingBox()
    assert(
      spark.x > box.x + box.width * 0.1 && spark.x < box.x + box.width * 0.9,
      'Hint must land inside the arch',
    )
    await hit(at('#reset'))
    assert.equal(await pct(), 0)
    console.log(width, 'undo, keyboard chisel and remaining-stone guide passed')
    assert.deepEqual(errors, [])
    console.log(
      width,
      'keyboard focus, lake return, full screen and exit passed',
    )
  } catch (error) {
    console.error(
      page.url(),
      await page.evaluate(() => [
        document.querySelector('.project-nav .current')?.ariaLabel,
        document.activeElement?.className,
        window.scrollY,
      ]),
      errors,
    )
    throw error
  } finally {
    await page.close()
  }
}
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await check(browser, false)
    await check(browser, true)
  } finally {
    await browser.close()
  }
})()
