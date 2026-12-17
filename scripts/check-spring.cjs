const { chromium } = require('playwright')
const assert = require('node:assert/strict')

const site = process.argv[2] || 'http://localhost:8771'
async function run(browser, phone, flat, still) {
  const page = await browser.newPage({
    viewport: phone
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    isMobile: phone,
    hasTouch: phone,
    deviceScaleFactor: phone ? 2 : 1,
    reducedMotion: still ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.setDefaultTimeout(8500)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 320))
  })
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  if (flat)
    await page.addInitScript(() =>
      Object.defineProperty(window, 'WebGL2RenderingContext', {
        value: undefined,
      }),
    )
  const client = phone ? await page.context().newCDPSession(page) : null
  const tap = (x, y) =>
    phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)
  const draw = async (...points) => {
    for (const [i, [x, y]] of points.entries()) {
      if (client)
        await client.send('Input.dispatchTouchEvent', {
          type: i ? 'touchMove' : 'touchStart',
          touchPoints: [{ x, y }],
        })
      else {
        await page.mouse.move(x, y, { steps: i ? 3 : 1 })
        if (!i) await page.mouse.down()
      }
    }
    if (client)
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      })
    else await page.mouse.up()
  }
  const at = (s) => page.locator(s)
  const restored = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem('buft.spring.v1') || 'null')?.depth,
    )
  const water = (mask) =>
    at('#surface[data-ready][data-water="' + mask + '"]').waitFor()
  try {
    await page.goto(site + '/play/carving#water')
    await water(0)
    assert.equal(await at('#surface[data-flat]').count(), Number(flat))
    const [start, bath, wheel, lotus, perch] = flat
      ? [
          [188, 328],
          [227, 412],
          [112, 490],
          [288, 513],
          [254, 395],
        ]
      : phone
        ? [
            [174, 361],
            [219, 416],
            [121, 484],
            [295, 478],
            [245, 401],
          ]
        : [
            [674, 328],
            [775, 431],
            [565, 589],
            [940, 590],
            [834, 387],
          ]
    await tap(...perch)
    assert.equal(
      await restored(),
      undefined,
      'the bird should not peck a hole in the stone',
    )
    await draw(
      bath,
      ...(phone
        ? [
            [160, 439],
            [109, 425],
            [85, 455],
          ]
        : [
            [702, 453],
            [577, 410],
            [504, 458],
            [495, 530],
          ]),
      wheel,
    )
    const dry = await restored()
    assert(dry)
    await water(0)
    await draw(
      start,
      ...(phone
        ? [
            [178, 389],
            [186, 401],
          ]
        : [
            [682, 363],
            [696, 391],
            [726, 420],
          ]),
      bath,
    )
    await water(3)
    await tap(...bath)
    await tap(...lotus)
    await water(7)
    assert(await at('.spring-return').count())
    const full = await restored()
    assert.notEqual(full, dry)
    await at('#reset').click()
    await water(0)
    assert.equal(await restored(), undefined)
    await at('#undo').click()
    await water(7)
    assert.equal(await restored(), full)
    await page.keyboard.press('Control+z')
    await water(3)
    await page.keyboard.press('Control+z')
    await water(0)
    assert.equal(await restored(), dry)
    await at('#reset').click()
    await at('#surface').focus()
    for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowDown')
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Enter')
    await water(1)
    for (let i = 1; i <= 2; i++) {
      await at('.spring-skip button').nth(i).focus()
      await page.keyboard.press('Enter')
    }
    await water(7)
    const fullAgain = await restored()
    await page.reload()
    await water(7)
    assert.equal(await restored(), fullAgain)
    if (!phone && !flat) {
      await page
        .locator('#surface')
        .evaluate((el) =>
          el
            .getContext('webgl2')
            .getExtension('WEBGL_lose_context')
            .loseContext(),
        )
      await at('#surface[data-flat]').waitFor()
      await water(7)
      assert.equal(await restored(), fullAgain)
    }
    await at('#reset').click()
    await water(0)
    assert.deepEqual(errors, [])
    console.log(
      phone ? 'Touch' : 'Mouse',
      flat ? '2D' : '3D',
      still ? 'reduced' : 'motion',
      'passed',
    )
  } catch (e) {
    console.log(
      'water',
      await at('#surface').getAttribute('data-water'),
      errors,
    )
    throw e
  } finally {
    await page.close()
  }
}
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      '--mute-audio',
    ],
  })
  try {
    await run(browser, false, false, false)
    await run(browser, true, false, false)
    await run(browser, true, false, true)
    await run(browser, true, true, true)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
