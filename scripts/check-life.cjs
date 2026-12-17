const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')
const sharp = require('sharp')
const { observeLake } = require('./lake-observer.cjs')
const site = process.argv[2] || 'http://localhost:8771'
const output = process.argv[3]
if (output) mkdirSync(output, { recursive: true })

async function changed(a, b) {
  const [x, y] = await Promise.all(
    [a, b].map((img) => sharp(img).removeAlpha().raw().toBuffer()),
  )
  assert.equal(x.length, y.length)
  let changed = 0
  for (let i = 0; i < x.length; i += 3)
    if (
      Math.abs(x[i] - y[i]) +
        Math.abs(x[i + 1] - y[i + 1]) +
        Math.abs(x[i + 2] - y[i + 2]) >
      80
    )
      changed++
  return changed
}

async function check(browser, width, height, reduced) {
  const phone = width < 500
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  page.setDefaultTimeout(12500)
  const at = (selector) => page.locator(selector)
  const wait = (ms) => page.waitForTimeout(ms)
  const id = width + (reduced ? '-still' : '')
  const snap = async (label, clip) =>
    page.screenshot({
      clip,
      path: output ? output + '/' + id + '-' + label + '.png' : undefined,
    })
  const hit = (loc) => (phone ? loc.tap() : loc.click())
  await page.addInitScript(() => {
    window.purrs = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      const samples = this.buffer.getChannelData(0)
      const peak = samples.reduce((a, b) => Math.max(a, Math.abs(b)), 0)
      window.purrs.push({
        peak,
        seconds: this.buffer.duration,
        context: this.context,
      })
      return start.apply(this, args)
    }
  })
  try {
    await page.goto(site + '/p/yandex2023')
    await at('.project-window-bar:not([data-loading])').waitFor()
    const cat = page.getByRole('button', { name: 'Pet the sleeping cat' })
    await cat.waitFor()
    await wait(620)
    const box = await cat.boundingBox()
    const clip = {
      x: Math.floor(box.x) - 14,
      y: Math.floor(box.y) - 30,
      width: Math.round(box.width) + 28,
      height: Math.round(box.height) + 38,
    }
    const asleep = await snap('asleep', clip)
    await wait(920)
    const inhale = await snap('inhale', clip)
    const breathing = await changed(asleep, inhale)
    if (!reduced) assert(breathing > 10, 'No movement at the desk')
    else assert.equal(breathing, 0)
    assert.equal(await page.evaluate(() => window.purrs.length), 0)
    await hit(cat)
    await wait(440)
    const awake = await snap('awake', clip)
    const lifted = await changed(awake, inhale)
    assert(lifted > 100, 'Cat did not raise its head')
    await snap('office')
    await page.waitForFunction(() => window.purrs.length)
    const sound = await page.evaluate(() => ({
      peak: window.purrs[0].peak,
      seconds: window.purrs[0].seconds,
    }))
    assert(sound.peak > 0.015 && sound.peak < 0.35 && sound.seconds > 1)
    await cat.press('Enter')
    await wait(470)
    await snap('stretch', clip)
    assert.equal(
      await page.evaluate(() => window.purrs.length),
      1,
      'purrs overlap',
    )
    await hit(at('.hiring-brief .hiring-next'))
    await at('.hiring-file').waitFor()
    await wait(580)
    const info = at('.hiring-daybar')
    const before = await info.innerText()
    await hit(cat)
    await wait(410)
    await snap('interview')
    assert.equal(await info.innerText(), before)
    await at('.hiring-cat[data-awake]').waitFor()
    await hit(at('.lake-link'))
    await at('.hiring-story').waitFor({ state: 'detached' })
    await page.waitForFunction(() =>
      window.purrs.every((x) => x.context.state === 'closed'),
    )
    console.log(
      id,
      'cat',
      breathing,
      'breathing pixels,',
      lifted,
      'pet reaction pixels, purr',
      sound,
      'checks intact and audio closed',
    )

    await page.addInitScript(observeLake)
    await page.goto(site)
    await at('.garden-canvas.is-live').waitFor()
    const stone = at('.stone-door')
    await stone.waitFor()
    const x = phone ? 96 : 808,
      y = phone ? 481 : 701
    if (!phone) await page.mouse.move(x, y)
    await wait(650)
    const rock = await stone.boundingBox()
    const patch = {
      x: Math.round(rock.x + 11),
      y: Math.round(rock.y + 11),
      width: Math.round(rock.width - 22),
      height: Math.round(rock.height - 22),
    }
    const unlit = await snap('carving', patch)
    await (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
    if (!reduced) {
      await wait(580)
      await snap('jump')
      await page.waitForFunction(() =>
        window.waves.some(([x, , r]) => {
          const first = window.waves[0]
          return r < 0.6 && Math.abs(first[0] - x) > 0.4
        }),
      )
      const [tap, splash] = await page.evaluate(() => [
        window.waves[0],
        window.waves.at(-1),
      ])
      const leap = Math.hypot(splash[0] - tap[0], splash[1] - tap[1])
      assert(leap > 0.9 && leap < 1.65, 'Landing is too far from the tap')
      await page.waitForFunction(() =>
        window.waves.some(
          ([x, z, r]) => r > Math.hypot(x + 1.11125, z + 0.7685) + 0.43,
        ),
      )
      const lit = await snap('glow', patch)
      const highlights = await changed(unlit, lit)
      assert(highlights > 45, 'The doorway did not glow')
      console.log(
        id,
        'fish landed',
        leap.toFixed(2),
        'units away, rock lit',
        highlights,
        'pixels',
      )
    } else {
      await wait(550)
      assert.equal(await page.evaluate(() => window.waves.length), 0)
    }
    await hit(stone)
    await at('#surface[data-ready]').waitFor()
    await page.goto(site + '/play/carving/relief.html')
    await at('.game[data-guide]').waitFor()
    const bird = at('#redstart')
    const perch = await bird.boundingBox()
    await hit(bird)
    if (!reduced) {
      await at('#redstart[data-flying]').waitFor()
      await wait(470)
      await snap('flying')
    }
    await at('#redstart[data-left]').waitFor()
    assert((await bird.boundingBox()).x < perch.x - 80)
    const pct = () => at('#progress').evaluate((p) => p.value)
    assert.equal(await pct(), 0)
    const slab = at('#surface')
    const b = await slab.boundingBox()
    const cx = b.x + b.width * 0.45,
      cy = b.y + b.height * 0.63
    await (phone ? page.touchscreen.tap(cx, cy) : page.mouse.click(cx, cy))
    const dust = () =>
      at('#chips').evaluate((el) => {
        const rgba = el
          .getContext('2d')
          .getImageData(0, el.height * 0.88, el.width, el.height * 0.04).data
        return rgba.some((value, i) => i % 4 === 3 && value > 0)
      })
    if (reduced) {
      await wait(320)
      assert.equal(await dust(), false)
      assert.equal(await bird.getAttribute('data-left'), '')
    } else {
      await at('#redstart:not([data-left]):not([data-flying])').waitFor()
      assert(await dust(), 'No chips on the sill')
      await snap('perched')
      await wait(1850)
      assert.equal(await dust(), false)
    }
    console.log(id, 'redstart changed perches, carving and chips passed')
    await page.goto(site + '/thanks')
    for (const plate of await at('.thanks [data-plate]').all()) {
      await plate.hover()
      const animations = await plate.evaluate(
        (svg) => svg.getAnimations({ subtree: true }).length,
      )
      assert.equal(animations > 0, !reduced)
    }
    assert.equal(await at('.thanks [data-plate]').count(), 4)
    console.log(id, 'four credit engravings passed')
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await check(browser, 1440, 900, false)
    await check(browser, 390, 844, false)
    await check(browser, 390, 844, true)
  } finally {
    await browser.close()
  }
})()
