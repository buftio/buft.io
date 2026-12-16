const { chromium } = require('playwright')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const sharp = require('sharp')
async function center(image, [left, top, width, height], color) {
  const pixels = await sharp(image)
    .extract({ left, top, width, height })
    .removeAlpha()
    .raw()
    .toBuffer()
  let count = 0,
    total = 0
  for (let i = 0; i < pixels.length; i += 3) {
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2]
    if (!color(r, g, b)) continue
    count++
    total += Math.floor(i / 3 / width)
  }
  return count ? total / count + top : 0
}
const red = (r, g, b) => r > 120 && r > g * 1.48 && r > b * 1.42
const white = (r, g, b) => r > 230 && g > 220 && b > 168
const positions = (image, phone) =>
  Promise.all([
    center(image, phone ? [190, 325, 32, 31] : [937, 520, 82, 78], red),
    center(image, phone ? [143, 344, 9, 16] : [838, 563, 15, 36], white),
  ])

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
  const [rest, down] = await positions(initial, phone)
  assert(rest && down, 'Missing cargo or lantern')
  const threshold = phone ? 4 : 10
  let rise = 0,
    lift = 0
  let settled = false
  const deadline = Date.now() + 12500
  if (reduced) {
    await page.waitForTimeout(2850)
    const still = await page.screenshot()
    assert.deepEqual(await positions(still, phone), [rest, down])
    save('rest', still)
  } else {
    while (Date.now() < deadline) {
      await page.waitForTimeout(275)
      const img = await page.screenshot()
      const [box, light] = await positions(img, phone)
      if (!box || !light) continue
      if (!rise && down - light > threshold && rest - box < 2) {
        rise = down - light
        save('signal', img)
      }
      if (rise && !lift && rest - box > threshold) {
        lift = rest - box
        save('lift', img)
      }
      if (lift && Math.abs(box - rest) < 0.5 && Math.abs(light - down) < 0.5) {
        settled = true
        save('rest', img)
        break
      }
    }
    assert(
      rise && lift && settled,
      'Expected dockhand signal, cargo lift, then rest',
    )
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
  return (
    'Lantern raised ' +
    rise.toFixed(1) +
    ' px before cargo lifted ' +
    lift.toFixed(1) +
    ' px'
  )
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
