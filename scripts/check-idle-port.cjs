const { chromium } = require('playwright')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const sharp = require('sharp')
const base = process.argv[2] || 'http://localhost:8771'
const dir = process.argv[3]
if (dir) fs.mkdirSync(dir, { recursive: true })

async function scene(browser, slug, phone, reduced, check) {
  const viewport = phone
    ? { width: 390, height: 844 }
    : { width: 1440, height: 900 }
  const id = viewport.width + '-' + slug + (reduced ? '-still' : '')
  const page = await browser.newPage({
    viewport,
    hasTouch: phone,
    deviceScaleFactor: 1,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  if (slug === 'marketdata2022') await require('./harbor-observer.cjs')(page)
  await page.goto(base + '/p/' + slug)
  await page.waitForSelector('.project-window-bar:not([data-loading])')
  await page.waitForSelector('main:not([data-crossing])')
  const save = (name, image) => {
    if (dir) fs.writeFileSync(dir + '/' + id + '-' + name + '.png', image)
  }
  const initial = await page.screenshot()
  save('start', initial)
  const tap = (el) => (phone ? el.tap() : el.click())
  const result = await check({ initial, page, phone, reduced, save, tap })
  assert.deepEqual(errors, [])
  await page.close()
  console.log(id, result)
}

async function harbor({ initial, page, phone, reduced, save, tap }) {
  const watch = () =>
    page.evaluate(() => ({
      cargo: portPoint('freight', [0, -0.13, 0]),
      lamp: portPoint('dockhand-lantern', [0, -0.062, 0]),
      flash: portObject('freighter-distress').scale.x,
      wake: portObject('fairway-wake').visible,
    }))
  const read = async ([x, y], img) => {
    const r = phone ? 5 : 9
    const { channels } = await sharp(img)
      .extract({ left: x - r, top: y - r, width: r * 2, height: r * 2 })
      .stats()
    return channels[0].max
  }
  const idle = await watch()
  assert(!idle.wake)
  assert((await read(idle.cargo, initial)) > 130, 'Cargo missing from the boat')
  let rise = 0
  if (reduced) {
    await page.waitForTimeout(2800)
    assert.deepEqual(await watch(), idle)
    const still = await page.screenshot()
    const water = (img) =>
      sharp(img)
        .extract({ left: 0, top: 180, width: 390, height: 250 })
        .raw()
        .toBuffer()
    assert(
      (await water(still)).equals(await water(initial)),
      'Reduced motion should leave the water still',
    )
    save('rest', still)
  } else {
    await page.waitForFunction(
      () => portObject('dockhand-sleeve').rotation.z < -0.4,
    )
    const down = await watch()
    await page.waitForFunction(
      () => portObject('dockhand-sleeve').rotation.z > 0.68,
    )
    const up = await watch()
    rise = down.lamp[1] - up.lamp[1]
    assert(rise > (phone ? 4 : 10), 'Dockhand never raised the lantern')
    const lit = await page.screenshot()
    assert((await read(up.lamp, lit)) > 220, 'Lantern not lit')
    save('signal', lit)
    await page.waitForFunction(
      () => portObject('dockhand-sleeve').rotation.z < -0.4,
    )
    await page.waitForFunction(
      () => portObject('freighter-distress').scale.x > 0.87,
    )
    const boat = await watch()
    save('flash', await page.screenshot())
    assert(
      !boat.wake && Math.abs(boat.cargo[0] - idle.cargo[0]) < 4,
      'Freighter left before the signal',
    )
    assert(boat.flash > 0.45)
  }
  assert.equal(
    await page.locator('.harbor-notes [aria-pressed=true]').innerText(),
    'Audit',
  )
  const monitoring = page.getByRole('button', {
    name: 'Monitoring',
    exact: true,
  })
  await tap(monitoring)
  assert.equal(await monitoring.getAttribute('aria-pressed'), 'true')
  return 'Lantern rose ' + rise + ' px while the freighter waited offshore'
}

async function optics({ initial, page, phone, reduced, save, tap }) {
  const dial = page.locator('.e-focus-dial')
  const measure = () =>
    dial.evaluate((el) => {
      const matrix = el.getScreenCTM()
      const lens = el.ownerSVGElement.getBoundingClientRect()
      const grip = document.querySelector('.e-focus-grip')
      return {
        angle: Math.atan2(matrix.b, matrix.a),
        grip: new DOMMatrix(getComputedStyle(grip).transform).e,
        offset: Math.hypot(
          matrix.e - lens.x - lens.width / 2,
          matrix.f - lens.y - lens.height / 2,
        ),
      }
    })
  if (reduced) await page.waitForTimeout(2250)
  else
    await page.waitForFunction(
      () => document.querySelector('.e-focus-dial').getCTM().b > 0.016,
    )
  const focus = await measure()
  assert(focus.offset < 0.2, 'Calibration ring slipped off center')
  if (reduced) {
    assert.equal(focus.angle, 0)
    assert.equal(focus.grip, 0)
  } else {
    assert(focus.angle > 0)
    assert(
      Math.abs(focus.grip - 514 * focus.angle) < 0.35,
      'Grip and dial drifted apart',
    )
  }
  const image = await page.screenshot()
  save('focus', image)
  const slide = (img) =>
    sharp(img)
      .extract(
        phone
          ? { left: 181, top: 244, width: 63, height: 42 }
          : { left: 908, top: 268, width: 104, height: 91 },
      )
      .raw()
      .toBuffer()
  assert(
    (await slide(initial)).equals(await slide(image)),
    'The slide moved with the dial',
  )
  if (!reduced) {
    const lens = page.locator('.e-objective')
    await lens.evaluate((el) => (el.style.transform = 'translateY(150vh)'))
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('.e-focus-dial'))
          .animationPlayState === 'paused',
    )
    await lens.evaluate((el) => el.style.removeProperty('transform'))
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('.e-focus-dial'))
          .animationPlayState === 'running',
    )
  }
  await tap(page.locator('.e-scan'))
  await page.locator('.e-zoom').waitFor()
  assert.equal(await dial.count(), 0)
  save('open', await page.screenshot())
  return (
    'Dial offset ' + focus.offset.toFixed(2) + ' px, slide still, scan opened'
  )
}
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    for (const [phone, reduced] of [
      [false, false],
      [true, false],
      [true, true],
    ]) {
      await scene(browser, 'epam2021', phone, reduced, optics)
      await scene(browser, 'marketdata2022', phone, reduced, harbor)
    }
  } finally {
    await browser.close()
  }
})()
