const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')

const base = process.argv[2] || 'http://localhost:8771'
const output = process.argv[3]
if (output) mkdirSync(output, { recursive: true })

function observe() {
  const scenes = []
  window.__THREE_DEVTOOLS__ = new EventTarget()
  window.__THREE_DEVTOOLS__.addEventListener('observe', ({ detail }) => {
    if (detail.isScene) scenes.push(detail)
  })
  window.piece = (name) =>
    scenes.find((scene) => scene.getObjectByName(name))?.getObjectByName(name)
  const gl = WebGL2RenderingContext.prototype
  const clear = gl.clear
  gl.clear = function (mask) {
    if (this.getParameter(this.FRAMEBUFFER_BINDING) === null)
      this.canvas.paints = (this.canvas.paints || 0) + 1
    return clear.call(this, mask)
  }
  window.count = () =>
    document.querySelector('.k-stage figure canvas').paints || 0
  window.pose = () => {
    const engine = piece('freight-train')
    const crank = piece('coupling-rods')
    return [engine.position.x, crank.position.x, crank.position.y]
  }
}

async function check(browser, width, reduced = false) {
  const phone = width < 500
  const id = width + (reduced ? '-still' : '')
  const page = await browser.newPage({
    viewport: { width, height: phone ? 844 : 900 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const errors = []
  const shot = async (name) => {
    if (output)
      await page.screenshot({ path: output + '/' + id + '-' + name + '.png' })
  }
  const wait = (t) => page.waitForTimeout(t)
  const read = () => page.evaluate(() => pose())
  const paints = () => page.evaluate(() => count())
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  page.setDefaultTimeout(9500)
  await page.addInitScript(observe)
  try {
    await page.goto(base + '/p/kontur2017')
    await page.locator('.project-window-bar:not([data-loading])').waitFor()
    await wait(680)
    const start = await read()
    await shot('train')
    if (reduced) {
      const before = await paints()
      await wait(600)
      assert.deepEqual(await read(), start)
      assert.equal(
        await paints(),
        before,
        'Empty lot repainted in reduced motion',
      )
    } else {
      await page.waitForFunction(
        () => piece('registration-letter').rotation.x < -0.28,
      )
      const [x, dx, y] = await read()
      assert(x > start[0])
      const angle = -(x + 6.5) / 0.185
      assert.ok(Math.abs(dx - Math.cos(angle) * 0.094) < 0.0001)
      assert.ok(Math.abs(y - 0.29 - Math.sin(angle) * 0.094) < 0.0001)
      await shot('gust')
    }
    const stamp = page.locator('.k-stamp')
    if (phone) await stamp.tap()
    else await stamp.click()
    await page.waitForFunction(
      () =>
        piece('mailbox-flag')?.rotation.x > 1.47 &&
        piece('registration-letter').position.z < -0.39,
    )
    await shot('accepted')
    await page.locator('.k-wallet').waitFor()
    await wait(2580)
    if (!phone) {
      await page.mouse.click(165, 576, { button: 'right' })
      await page.locator('.k-inspect canvas').waitFor()
      await wait(440)
      const covered = await paints()
      const before = await read()
      const rotation = () =>
        page.locator('.k-inspect canvas').evaluate((c) => c.paints || 0)
      const first = await rotation()
      await wait(670)
      assert.equal(
        await paints(),
        covered,
        'Factory kept rendering behind the inspector',
      )
      assert.deepEqual(await read(), before)
      assert((await rotation()) - first > 5, 'Turntable stopped')
      await shot('inspector')
      await page.keyboard.press('Escape')
      await page.locator('.k-inspect').waitFor({ state: 'detached' })
      await page.waitForFunction((x) => pose()[0] > x, before[0])
      const after = await read()
      assert(after[0] - before[0] < 0.45, 'Train jumped when closing inspector')
    }
    assert.deepEqual(errors, [])
    console.log(
      id,
      'Kontur lot, mail, registration',
      phone ? 'passed' : 'and inspector pause / resume passed',
    )
  } finally {
    await page.close()
  }
}
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await check(browser, 1440)
    await check(browser, 390)
    await check(browser, 390, true)
  } finally {
    await browser.close()
  }
})()
