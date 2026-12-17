const { chromium } = require('playwright')
const sharp = require('sharp')
const fs = require('node:fs')
const assert = require('node:assert/strict')

const base = process.argv[2] || 'http://localhost:8771'
const dir = process.argv[3]
if (dir) fs.mkdirSync(dir, { recursive: true })

async function scene(browser, slug, mobile, reduced, check) {
  const label = [
    slug,
    mobile ? 'phone' : 'desktop',
    reduced ? 'still' : 'live',
  ].join('-')
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    hasTouch: mobile,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  if (slug === 'marketdata2022') await require('./harbor-observer.cjs')(page)
  await page.goto(base + '/p/' + slug)
  await page.waitForSelector('.project-window-bar:not([data-loading])')
  await page.waitForSelector('main:not([data-crossing])')
  const wait = (ms) => page.waitForTimeout(ms)
  const save = (name, image) => {
    if (dir) fs.writeFileSync(dir + '/' + label + '-' + name + '.png', image)
  }
  const tap = (x, y) =>
    mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)
  await wait(250)
  const initial = await page.screenshot()
  save('initial', initial)
  await check({ page, mobile, reduced, initial, tap, wait, save })
  assert.deepEqual(errors, [])
  await page.close()
  console.log(label, 'passed')
}

async function count(image, [left, top, width, height], test) {
  const pixels = await sharp(image)
    .extract({ left, top, width, height })
    .removeAlpha()
    .raw()
    .toBuffer()
  let n = 0
  for (let i = 0; i < pixels.length; i += 3)
    if (test(pixels[i], pixels[i + 1], pixels[i + 2])) n++
  return n
}
const lamp = (r, g, b) => r > 80 && g > 169 && b > 180 && b - r > 27
const red = (r, g, b) => r > 73 && r > 2.25 * g && r > 1.48 * b
const flash = (r, g, b) => r > 242 && g > 242 && b > 236

async function frame(page, timeout, message, matches) {
  const stop = Date.now() + timeout
  while (Date.now() < stop) {
    const image = await page.screenshot()
    if (await matches(image)) return image
  }
  assert.fail(message)
}

async function harbor({ page, mobile, reduced, initial, tap, wait, save }) {
  const crop = ([x, y], r) => [x - r, y - r, 2 * r, 2 * r]
  const beacon = () => page.evaluate(() => portPoint('harbor-beacon'))
  const visible = async (name) =>
    page.waitForFunction(
      (n) => portObject(n).visible && portObject(n).scale.x > 0.82,
      name,
      { timeout: 3500 },
    )
  const selected = () =>
    page.locator('.harbor-notes [aria-pressed="true"]').innerText()
  const [x, y] = await beacon()
  if (reduced) {
    const tower = crop([x, y], 21)
    await tap(50, 409)
    await wait(250)
    const lit = await page.screenshot()
    save('reply', lit)
    assert.equal(
      await selected(),
      'Audit',
      'Tapping a tug changed the project stage',
    )
    const moored = [33, 388, 35, 35]
    const glow = (r, g, b) => r > 138 && g > 188 && b > 208
    assert(
      (await count(lit, moored, glow)) >
        (await count(initial, moored, glow)) + 80,
      'Tug stayed dark',
    )
    const halo = (r, g, b) => r > 239 && g > 222 && b > 198
    assert(
      (await count(lit, tower, halo)) >
        (await count(initial, tower, halo)) + 100 &&
        (await count(lit, tower, flash)) >
          (await count(initial, tower, flash)) + 40,
      'No lighthouse reply',
    )
    await wait(500)
    const still = (img) =>
      sharp(img)
        .extract({ left: 0, top: 180, width: 390, height: 250 })
        .raw()
        .toBuffer()
    assert(
      (await still(lit)).equals(await still(await page.screenshot())),
      'Harbor kept moving',
    )
    await tap(x, y)
    await visible('harbor-call')
    await visible('harbor-reply')
  } else {
    await tap(x, y)
    await visible('harbor-call')
    const tower = crop(await beacon(), mobile ? 21 : 45)
    const call = await page.screenshot()
    assert(
      (await count(call, tower, flash)) > (mobile ? 140 : 900),
      'Lighthouse did not signal',
    )
    save('call', call)
    let first
    for (const label of ['reply', 'echo']) {
      await visible('harbor-reply')
      const position = await page.evaluate(() => portPoint('harbor-reply'))
      const boat = crop(position, mobile ? 14 : 32)
      const light = await page.screenshot()
      save(label, light)
      const pixels = await count(light, boat, lamp)
      assert(
        pixels > (mobile ? 34 : 100),
        'No visible tug ' +
          label +
          ' at ' +
          position +
          ' (' +
          pixels +
          ' cyan pixels)',
      )
      if (first)
        assert.notDeepEqual(
          first,
          position,
          'The reply did not move with the tug',
        )
      first = position
      await page.waitForFunction(() => !portObject('harbor-reply').visible)
    }
  }
  assert.equal(await selected(), 'Monitoring')
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 145, y - 43, { steps: 8 })
  await page.mouse.up()
  const reset = page.getByRole('button', { name: 'Reset scene view' })
  await reset.waitFor({ timeout: 1500 })
  assert.equal(await selected(), 'Monitoring')
  await reset.click()
}

async function orchard({ page, mobile, reduced, initial, tap, wait, save }) {
  const plant = mobile ? [291, 183, 30, 32] : [592, 299, 45, 35]
  const mouth = mobile ? [179, 180, 38, 32] : [548, 375, 42, 40]
  const [x, y] = mobile ? [208, 183] : [532, 387]
  const ripe = mobile ? 150 : 305
  const bitten = mobile ? 125 : 295
  assert(
    (await count(initial, plant, red)) > ripe &&
      (await count(initial, mouth, red)) < 50,
  )
  if (reduced) await tap(307, 199)
  else await tap(x, y)
  if (!reduced) {
    await wait(450)
    save('hop', await page.screenshot())
    await wait(820)
    save('pickup', await page.screenshot())
  }
  const snack = await frame(
    page,
    6400,
    'Rabbit did not bring back the tomato',
    async (image) =>
      (await count(image, mouth, red)) > bitten &&
      (await count(image, plant, red)) < 95,
  )
  save('snack', snack)
  if (reduced) {
    await wait(700)
    assert((await count(await page.screenshot(), mouth, red)) > bitten)
    await tap(x, y)
    await wait(150)
    assert((await count(await page.screenshot(), plant, red)) > ripe)
  }
  assert.equal(await page.locator('.k-inspect, .k-wallet').count(), 0)
  const stamp = page.locator('.k-stamp')
  if (mobile) await stamp.tap()
  else await stamp.click()
  await page.locator('.k-wallet').waitFor()
  const guide = page.locator('.k-guide')
  await guide.getByText('Shop').waitFor()
  await wait(2200)
  if (mobile) {
    const { from, to } = await guide.evaluate((el) => {
      const { x, y } = el.getBoundingClientRect()
      const line = new DOMMatrix(
        getComputedStyle(el.firstElementChild).transform,
      )
      return { from: [x + line.e, y + line.f], to: [x, y + 12] }
    })
    await tap(...from)
    await tap(...to)
  } else {
    await page.mouse.move(270, 405)
    await page.mouse.down()
    await page.mouse.move(456, 405, { steps: 6 })
    await page.mouse.up()
  }
  await page.locator('.k-receipt').waitFor({ timeout: 2000 })
  save('sale', await page.screenshot())
}

;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    for (const [mobile, reduced] of [
      [false, false],
      [true, false],
      [true, true],
    ]) {
      await scene(browser, 'marketdata2022', mobile, reduced, harbor)
      await scene(browser, 'kontur2017', mobile, reduced, orchard)
    }
  } finally {
    await browser.close()
  }
})()
