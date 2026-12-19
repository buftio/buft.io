const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')
const sharp = require('sharp')
const { settledPitch, assertRemembered } = require('./live-story.cjs')
const base = process.argv[2] || 'http://localhost:8771'
const captures = process.argv[3]
if (captures) mkdirSync(captures, { recursive: true })

async function changed(before, after, area) {
  const [a, b] = await Promise.all(
    [before, after].map((image) =>
      sharp(image).extract(area).removeAlpha().raw().toBuffer(),
    ),
  )
  let pixels = 0
  for (let i = 0; i < a.length; i += 3) {
    const diff =
      Math.abs(a[i] - b[i]) +
      Math.abs(a[i + 1] - b[i + 1]) +
      Math.abs(a[i + 2] - b[i + 2])
    if (diff > 75) pixels++
  }
  return pixels
}

async function check(browser, width, height, reduced = false) {
  const phone = width < 500
  const name = width + (reduced ? '-still' : '')
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  const at = (selector) => page.locator(selector)
  const wait = (ms) => page.waitForTimeout(ms)
  const hit = (element) => (phone ? element.tap() : element.click())
  async function hitInPlace(element) {
    const { x, y, width, height } = await element.boundingBox()
    if (phone) await page.touchscreen.tap(x + width / 2, y + height / 2)
    else await page.mouse.click(x + width / 2, y + height / 2)
  }
  const snap = (label) =>
    page.screenshot({
      path: captures ? `${captures}/${name}-${label}.png` : undefined,
    })

  async function open(slug) {
    await page.goto(base + '/p/' + slug)
    await at('dialog .project-window-bar:not([data-loading])').waitFor()
    await at('dialog canvas').first().waitFor()
    await page.addStyleTag({
      content: 'nextjs-portal {display:none!important}',
    })
    if (slug === 'sperasoft2019') {
      await hit(at('.spera-to-match'))
      await settledPitch(page)
    }
    await wait(1000)
    await at('dialog canvas')
      .first()
      .evaluate((canvas) => {
        const gl = canvas.getContext('webgl2')
        const clear = gl.clear
        window.clears = 0
        gl.clear = function (mask) {
          window.clears++
          return clear.call(this, mask)
        }
      })
  }
  const clears = () => page.evaluate(() => window.clears)
  async function idle(label) {
    const before = await clears()
    await wait(600)
    assert.equal((await clears()) - before, 0, label + ' repainted at rest')
  }

  async function lamp() {
    await open('lumiprobe')
    const moth = at('.lumi-moth')
    const light = at('.lumi-pendant')
    const side = (where) =>
      at(`.lumi-perch[data-side="${where}"]:not([data-flying])`).waitFor()
    await idle('lamp')
    const pose = await moth.boundingBox()
    await snap('lamp')
    await hitInPlace(moth)
    if (!reduced) {
      await at('.lumi-perch[data-flying]').waitFor()
      await wait(540)
      const air = await moth.boundingBox()
      assert(air.y > pose.y + (phone ? 5 : 35), 'moth did not take off')
      assert(
        await moth.evaluate((el) => {
          const wing = el.querySelector('.lumi-wing')
          const a = el.getBoundingClientRect()
          const b = wing.getBoundingClientRect()
          const flight = wing
            .getAnimations()
            .find((animation) => animation.animationName === 'lumi-flap')
          return (
            getComputedStyle(wing).backgroundImage.includes('moth.webp') &&
            flight?.playState === 'running' &&
            a.width > 20 &&
            Math.hypot(
              a.x - b.x,
              a.y - b.y,
              a.width - b.width,
              a.height - b.height,
            ) < 1
          )
        }),
        'The wing frames must animate in place around the moving body',
      )
      if (phone)
        assert(air.y + air.height < (await at('.lumi-intro p').boundingBox()).y)
      await snap('flight')
    } else {
      assert.equal(
        await light.evaluate(
          (el) => el.getAnimations({ subtree: true }).length,
        ),
        0,
      )
    }
    await side('right')
    assert((await moth.boundingBox()).x > pose.x + (phone ? 42 : 110))
    await snap('perched')
    await hitInPlace(light)
    await side('left')
    if (!reduced) {
      await light.press('Enter')
      await at('.lumi-perch[data-flying]').waitFor()
      await wait(320)
      await hitInPlace(light)
      await side('left')
    }
    assert(Math.abs((await moth.boundingBox()).x - pose.x) < 10)
    assert.equal(await clears(), 0, 'lamp redrew the chemistry bench')
    await hit(at('.lumi-board-primary'))
    await at('.lumi-atom:enabled').first().waitFor()
    const carbon = at('.lumi-dish.is-carbon')
    const reward = at('.lumi-reaction')
    assert.equal(await reward.count(), 0)
    await hit(carbon)
    await at('.lumi-clipboard.is-solved').waitFor()
    assert.equal(await at('.lumi-laurels svg').count(), 2)
    assert.equal(await at('.lumi-board-primary:enabled').count(), 1)
    if (reduced) {
      assert.equal(await reward.locator('canvas').count(), 0)
      assert.equal(
        await reward.evaluate(
          (el) => el.getAnimations({ subtree: true }).length,
        ),
        0,
      )
    } else {
      await page.waitForFunction(
        () => document.querySelector('.lumi-reaction canvas')?.width > 0,
      )
      await wait(260)
      await snap('molecule')
      await page.waitForFunction(
        () => document.querySelector('.lumi-reaction canvas')?.width === 0,
      )
    }
    await wait(150)
    await idle('solved bottle')
    await assertRemembered(page, 'bottle')
    await hit(at('.lumi-board-primary'))
    assert.equal(await reward.count(), 0)
    await hit(carbon)
    assert.equal(await reward.count(), 0)
    await hit(at('.lumi-label').first())
    await hit(carbon)
    await reward.waitFor()
    await hit(at('.lumi-board-primary'))
    assert.equal(await reward.count(), 0)
    console.log(
      name,
      'moth out and back, bottle award, replay, no idle WebGL clears',
    )
  }

  async function stands() {
    await open('sperasoft2019')
    await idle('stadium')
    const fan = (i) => at(`[data-fan="${i}"]`)
    const area = async (first, last) => {
      const a = await fan(first).boundingBox()
      const b = await fan(last).boundingBox()
      return {
        left: Math.floor(a.x) - 2,
        top: Math.floor(a.y),
        width: Math.ceil(a.width) + 4,
        height: Math.floor(b.y + b.height - a.y),
      }
    }
    const upper = await area(0, 2)
    const lower = await area(6, 8)
    const away = await area(17, 25)
    const starter = await area(4, 4)
    const baseline = await snap('stadium')
    const poke = async () => {
      await hitInPlace(fan(4))
      if (!phone) await page.mouse.move(0, 0)
      const start = Date.now()
      return async (ms, label) => {
        await wait(Math.max(0, start + ms - Date.now()))
        return snap(label)
      }
    }
    const sample = await poke()
    const down = await sample(330, 'wave')
    if (reduced) {
      assert.equal(await changed(baseline, down, lower), 0)
      assert((await changed(baseline, down, starter)) > 8)
      await idle('reduced crowd')
      await wait(400)
    } else {
      const opposite = await sample(850, 'away')
      const late = await sample(2300, 'late')
      const moving = await changed(baseline, down, lower)
      const far = await changed(baseline, opposite, away)
      const jump = await changed(baseline, late, starter)
      console.log(
        name,
        'changed pixels in lower stand, opposite stand, late fan',
        moving,
        far,
        jump,
      )
      assert(moving > 50 && far > 50 && jump > 20)
      await wait(1380)
      await idle('after wave')
      const reverse = await poke()
      const up = await reverse(330, 'reverse')
      assert(
        (await changed(baseline, up, upper)) > 50,
        'second wave did not reverse',
      )
      assert((await changed(baseline, up, lower)) < moving / 3)
    }
    const action = at('.spera-match button')
    assert.equal(await action.getAttribute('aria-label'), 'Kick off')
    await hit(action)
    await at('.spera-field[data-live="true"]').waitFor()
    await hit(action)
    await at('.spera-match button[aria-label="Resume"]').waitFor()
    console.log(name, 'zero idle WebGL clears, crowd, kickoff and pause')
  }
  try {
    await lamp()
    await stands()
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    await check(browser, 1440, 900)
    await check(browser, 390, 844)
    await check(browser, 390, 844, true)
  } finally {
    await browser.close()
  }
})()
