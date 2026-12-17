const { chromium } = require('playwright')
const { mkdirSync } = require('node:fs')
const assert = require('node:assert/strict')
const site = process.argv[2] || 'http://localhost:8771'
const output = process.argv[3]
if (output) mkdirSync(output, { recursive: true })

async function kickoff(
  browser,
  width,
  height,
  reduced = false,
  interrupt = false,
) {
  const phone = width < 500
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  page.setDefaultTimeout(14500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const shot = async (label) => {
    if (output)
      await page.screenshot({
        path: output + '/' + width + '-' + label + '.png',
      })
  }
  const at = (s) => page.locator('.spera-' + s)
  const hit = (l) => (phone ? l.tap() : l.click())
  const scrollTop = () => page.locator('dialog').evaluate((d) => d.scrollTop)
  const center = async (l) => {
    await l.evaluate((el) =>
      el.scrollIntoView({ block: 'center', behavior: 'instant' }),
    )
    await page.waitForTimeout(130)
  }
  try {
    await page.goto(site + '/p/sperasoft2019')
    await page
      .locator('dialog .project-window-bar:not([data-loading])')
      .waitFor()
    const story = at('story')
    const ramp = at('ramp')
    await shot('valley')
    await center(at('season'))
    await hit(at('season'))
    assert.equal(await at('season').getAttribute('aria-pressed'), 'true')
    await shot('workshop')
    const squad = at('captain')
    await center(squad.nth(1))
    for (const n of [1, 0, 2]) {
      await hit(squad.nth(n))
      assert.equal(await at('captain[aria-pressed=true]').count(), 1)
      assert.equal(await squad.nth(n).getAttribute('aria-pressed'), 'true')
    }
    await shot('captain')
    await center(ramp)
    if (reduced) {
      await ramp.focus()
      await page.keyboard.press('ArrowUp')
      assert.equal(await story.getAttribute('data-jump'), 'adjusting')
      await page.keyboard.press('Escape')
      assert.equal(await story.getAttribute('data-jump'), 'waiting')
      await page.keyboard.press('Enter')
      assert.equal(await story.getAttribute('data-attempt'), 'short')
      for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowUp')
      await page.keyboard.press('Enter')
      await at('story[data-jump="delivered"]').waitFor()
      const advance = at('advance')
      assert.equal(await advance.count(), 1)
      for (let n = 0; n < 6 && (await advance.count()); n++) {
        await hit(advance)
        await page.waitForTimeout(80)
        await shot('step-' + n)
      }
    } else {
      if (!interrupt) {
        await hit(ramp)
        await at('story[data-jump="rolling"]').waitFor()
        await page.waitForTimeout(2100)
        await shot('returning')
        await at('story[data-attempt="short"]').waitFor()
        assert.equal(await story.getAttribute('data-jump'), 'waiting')
      }
      const box = await ramp.boundingBox()
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2
      if (phone) {
        const cdp = await page.context().newCDPSession(page)
        const touch = (type, dy) =>
          cdp.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: dy === undefined ? [] : [{ x, y: y - dy }],
          })
        await touch('touchStart', 0)
        await touch('touchMove', 33)
        await touch('touchCancel')
        await at('story[data-jump="waiting"]').waitFor()
        await touch('touchStart', 0)
        for (let j = 1; j <= 9; j++) await touch('touchMove', j * 5)
        await shot('aim')
        await touch('touchEnd')
        await cdp.detach()
      } else {
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x, y - 50, { steps: 11 })
        await shot('aim')
        await page.mouse.up()
      }
      await at('story[data-jump="rolling"]').waitFor()
      await at('story[data-jump="delivered"]').waitFor()
    }
    if (interrupt) {
      await page.waitForTimeout(1100)
      await page.mouse.wheel(0, -120)
      await page.waitForTimeout(260)
      const before = await scrollTop()
      await at('story[data-arrived="true"]').waitFor()
      assert.equal(await scrollTop(), before)
      console.log(width, 'wheel stopped tracking without stopping delivery')
      return
    }
    await at('story[data-arrived="true"]').waitFor()
    await page.waitForTimeout(1000)
    const match = at('match button')
    const control = await match.boundingBox()
    const field = await at('field').boundingBox()
    assert.ok(
      field.y >= 55 && control.y + control.height <= height,
      'pitch and controls must both be visible',
    )
    await shot('handoff')
    const before = await scrollTop()
    await hit(match)
    await at('field[data-live=true]').waitFor()
    assert.equal(await scrollTop(), before, 'no camera jump at kickoff')
    await page.waitForFunction(
      () => document.querySelector('.spera-score').textContent !== '00',
    )
    await page.waitForTimeout(180)
    await shot('goal')
    await hit(match)
    assert.equal(await match.getAttribute('aria-label'), 'Resume')
    await page.waitForTimeout(1400)
    assert.equal(await at('loose-ball').count(), 6)
    const balls = await at('loose-ball').evaluateAll((els) =>
      els.map((b) => b.getBoundingClientRect().bottom),
    )
    assert.ok(balls.every((bottom) => bottom <= control.y))
    const clock = await story.getAttribute('data-clock')
    await page.waitForTimeout(350)
    assert.equal(
      await story.getAttribute('data-clock'),
      clock,
      'physics should stop at rest',
    )
    assert.deepEqual(errors, [])
    console.log(
      width,
      'art, captain, ramp, catch, chute, kickoff, goal, pause and settled spares',
    )
  } finally {
    await shot('last')
    await page.close()
  }
}
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await kickoff(browser, 1440, 900)
    await kickoff(browser, 390, 844)
    await kickoff(browser, 375, 667, true)
    await kickoff(browser, 1024, 768, false, true)
  } finally {
    await browser.close()
  }
})()
