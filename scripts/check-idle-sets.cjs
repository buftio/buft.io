const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')
const { chromium } = require('playwright')
const sharp = require('sharp')
const { settledPitch } = require('./live-story.cjs')
const base = process.argv[2] || 'http://localhost:8771'
const output = process.argv[3]
if (output) mkdirSync(output, { recursive: true })

async function check(browser, width, height, reduced = false) {
  const phone = width < 500
  const id = width + (reduced ? '-still' : '')
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(15000)
  const problems = []
  page.on('pageerror', (e) => problems.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  const at = (selector) => page.locator(selector)
  const wait = (ms) => page.waitForTimeout(ms)
  const hit = (selector) => (phone ? at(selector).tap() : at(selector).click())
  const snap = (label) =>
    page.screenshot({
      path: output ? `${output}/${id}-${label}.png` : undefined,
    })
  async function open(slug) {
    await page.goto(base + '/p/' + slug)
    await at('dialog .project-window-bar:not([data-loading])').waitFor()
    await at('dialog canvas').first().waitFor()
    await page.addStyleTag({
      content: 'nextjs-portal {display:none!important}',
    })
    await wait(850)
  }

  async function sample(label, selector, webgl = true) {
    const target = at(selector).first()
    const { x, y, width: w, height: h } = await target.boundingBox()
    const area = {
      left: Math.max(0, Math.floor(x)),
      top: Math.max(0, Math.floor(y)),
      width: Math.floor(Math.min(w, width - x)),
      height: Math.floor(Math.min(h, height - y)),
    }
    const pixels = (image) =>
      sharp(image).extract(area).removeAlpha().raw().toBuffer()
    const before = await pixels(await snap(label))
    const clears = await at('dialog canvas')
      .first()
      .evaluate(async (canvas) => {
        const gl = canvas.getContext('webgl2')
        const original = gl.clear
        let n = 0
        gl.clear = function (mask) {
          n++
          return original.call(this, mask)
        }
        await new Promise((resolve) => setTimeout(resolve, 860))
        gl.clear = original
        return n
      })
    if (webgl) assert.equal(clears, 0, label + ' repainted WebGL')
    const after = await pixels(await snap(label + '-later'))
    let changed = 0
    for (let i = 0; i < before.length; i += 3) {
      const diff =
        Math.abs(before[i] - after[i]) +
        Math.abs(before[i + 1] - after[i + 1]) +
        Math.abs(before[i + 2] - after[i + 2])
      if (diff > 25) changed++
    }
    console.log(
      id,
      label,
      changed,
      'pixels changed,',
      clears,
      'WebGL clears in 860 ms',
    )
    if (reduced) assert.equal(changed, 0, label + ' moved with reduced motion')
    else assert(changed > 5, label + ' did not move')
  }

  async function coffee(label, hour) {
    const steam = at('.hiring-steam')
    const { x, y, width: w, height: h } = await steam.boundingBox()
    const opacity = await steam.evaluate((el) => +getComputedStyle(el).opacity)
    assert(Math.abs(opacity - (0.72 - hour * 0.2)) < 0.01)
    const image = await snap(label)
    const stripe = Math.round(w * 0.48)
    const row = await sharp(image)
      .extract({
        left: Math.round(x + (w - stripe) / 2),
        top: Math.round(y + h * 1.17),
        width: stripe,
        height: 1,
      })
      .removeAlpha()
      .raw()
      .toBuffer()
    for (let i = 0; i < row.length; i += 3)
      assert(
        row[i] > 100 && row[i] > row[i + 1] * 1.7 && row[i] > row[i + 2] * 1.7,
        label + ' steam missed red cup',
      )
    return x + w / 2
  }

  async function office() {
    await open('yandex2023')
    await sample('coffee', '.hiring-steam', reduced)
    await coffee('office', 0)
    await hit('.hiring-light')
    assert.equal(await at('.hiring-dust').count(), 0)
    await coffee('unlit', 0)
    await hit('.hiring-light')
    await at('.hiring-dust').waitFor()
    await hit('.hiring-brief .hiring-next')
    let prior = 0
    for (let hour = 0; hour < 4; hour++) {
      if (hour && (await at('.hiring-skip').isVisible()))
        await hit('.hiring-skip')
      await at('.hiring-file').waitFor()
      await at('.hiring-skip').waitFor({ state: 'hidden' })
      await wait(450)
      await at('dialog').evaluate((el) =>
        el.scrollTo({ top: 0, behavior: 'instant' }),
      )
      if (hour === 3) {
        assert.equal(await at('.hiring-steam').count(), 0)
        await snap('cold')
        break
      }
      const x = await coffee('interview-' + hour, hour)
      assert(x > prior + 2)
      prior = x
      if (!hour) await sample('interview', '.hiring-steam')
      await hit('.hiring-stamp.is-reject')
      await hit('.hiring-receipt .hiring-next')
    }
  }

  async function lab() {
    await open('lumiprobe')
    await sample('conservatory', '.lumi-window')
    const bubbles = await at('.lumi-fizz circle').evaluateAll(
      (nodes) => nodes.flatMap((n) => n.getAnimations()).length,
    )
    assert.equal(bubbles, reduced ? 0 : 9)
    if (!phone) {
      await sample('standby', '.lumi-standby')
      const orbit = await at('.lumi-electron').evaluate((el) => {
        const animation = el.getAnimations()[0]
        const duration = animation.effect.getComputedTiming().duration
        animation.pause()
        return Array.from({ length: 16 }, (_, i) => {
          animation.currentTime = (duration * i) / 16
          const matrix = el.ownerSVGElement
            .getScreenCTM()
            .inverse()
            .multiply(el.getScreenCTM())
          const p = new DOMPoint(50, 35).matrixTransform(matrix)
          return {
            x: p.x,
            y: p.y,
            radius: Math.hypot((p.x - 50) / 34, (p.y - 35) / 12),
            aspect:
              Math.hypot(matrix.a, matrix.b) / Math.hypot(matrix.c, matrix.d),
          }
        })
      })
      for (const { radius, aspect } of orbit) {
        assert(Math.abs(radius - 1) < 0.02, 'electron left its track')
        assert(Math.abs(aspect - 1) < 0.02, 'electron changed shape')
      }
      assert(
        orbit[0].x < 17 &&
          orbit[8].x > 83 &&
          orbit[4].y < 24 &&
          orbit[12].y > 46,
        'electron did not complete an orbit',
      )
    }
    await hit('.lumi-board-primary')
    await at('.lumi-atom:enabled').first().waitFor()
    await at('.lumi-standby').waitFor({ state: 'hidden' })
  }

  async function sky() {
    await open('sperasoft2019')
    const moon = at('.spera-orbit i')
    const before = await moon.boundingBox()
    await sample('sky', '.spera-valley')
    const after = await moon.boundingBox()
    if (reduced) assert.deepEqual(before, after)
    else assert(before.x - after.x > 3, 'moon did not move')
    await hit('.spera-to-match')
    await settledPitch(page)
    for (const selector of ['.spera-orbit i', '.spera-clouds']) {
      assert(
        await at(selector).evaluate((el) =>
          el.getAnimations().every((a) => a.playState === 'paused'),
        ),
        selector + ' still moving offscreen',
      )
    }
    if (!reduced)
      await at('.spera-pennant')
        .first()
        .evaluate((el) => {
          el.getAnimations()[0].currentTime = 0
        })
    await sample('pitch', '.spera-pennant')
  }

  try {
    await office()
    await lab()
    await sky()
    assert.deepEqual(problems, [])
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
