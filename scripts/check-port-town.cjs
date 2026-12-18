const { assertRemembered } = require('./live-story.cjs')
const { chromium } = require('playwright')
const sharp = require('sharp')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://localhost:8771'
const dir = process.argv[3]
if (dir) fs.mkdirSync(dir, { recursive: true })
async function scene(browser, slug, mobile = false) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    deviceScaleFactor: slug === 'epam2021' ? 1.5 : 1,
    hasTouch: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  if (slug === 'marketdata2022') await require('./harbor-observer.cjs')(page)
  await page.goto(base + '/p/' + slug)
  await page.waitForSelector('.project-window-bar:not([data-loading])')
  await page.waitForSelector('main:not([data-crossing])')
  const wait = (ms) => page.waitForTimeout(ms)
  const shot = async (name, clip) => {
    if (dir)
      await page.screenshot({
        path: dir + '/' + (mobile ? 'mobile-' : '') + name + '.png',
        clip,
      })
  }
  const finish = async () => {
    assert.deepEqual(errors, [])
    await page.close()
    console.log(slug, mobile ? 'portrait, reduced motion' : 'desktop', 'passed')
  }
  return { page, wait, shot, finish }
}
async function lens(browser) {
  const { page, wait, finish } = await scene(browser, 'epam2021')
  const client = await page.context().newCDPSession(page)
  const frames = []
  client.on('Page.screencastFrame', ({ sessionId, data }) => {
    void client.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
    frames.push(Buffer.from(data, 'base64'))
  })
  const scan = page.locator('.e-scan')
  await scan.hover()
  await client.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 83,
    maxWidth: 560,
    maxHeight: 350,
  })
  await wait(150)
  await scan.click()
  await wait(650)
  await client.send('Page.stopScreencast')
  assert(frames.length >= 8, 'Too few lens frames')
  // The purple tissue should grow as the lens opens. A misplaced canvas
  // can leave only the bare glass visible even at a steady 60 fps.
  const samples = []
  for (const image of frames) {
    const pixels = await sharp(image)
      .resize(280, 175)
      .removeAlpha()
      .raw()
      .toBuffer()
    let tissue = 0
    for (let i = 0; i < pixels.length; i += 3) {
      const r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2]
      if (
        r > 100 &&
        b > 130 &&
        r - g > 15 &&
        b - g > 29 &&
        b - r > 3 &&
        g < 178
      )
        tissue++
    }
    samples.push(tissue)
  }
  const min = Math.min(...samples)
  const worst = samples.indexOf(min)
  if (dir) fs.writeFileSync(dir + '/lens-minimum.jpg', frames[worst])
  assert(samples[0] > 1000, 'Missing slide before opening')
  assert(
    min > samples[0] * 0.7,
    `Slide disappeared at frame ${worst}: ${min} / ${samples[0]}`,
  )
  console.log(
    'Lens opening',
    frames.length,
    'frames, minimum tissue pixels',
    min,
  )
  await finish()
}
async function town(browser) {
  const { page, wait, shot, finish } = await scene(browser, 'kontur2017')
  const board = page.locator('.k-stage canvas').first()
  const counter = { x: 350, y: 265, width: 230, height: 256 }
  const office = { x: 325, y: 447, width: 286, height: 296 }
  const drag = async (a, b, name) => {
    const [x, y] = a
    await page.mouse.move(x, y)
    const can = await board.evaluate((e) => e.style.cursor)
    if (can !== 'grab') return false
    await page.mouse.down()
    await page.mouse.move((x + b[0]) / 2, (y + b[1]) / 2, { steps: 3 })
    if (name) await shot(name)
    await page.mouse.move(...b, { steps: 3 })
    await page.mouse.up()
    await wait(90)
    return true
  }
  const deliver = async (a, b, name) => {
    for (let i = 0; i < 40; i++) {
      if (await drag(a, b, name)) return
      await wait(95)
    }
    await shot('no-' + a)
    throw new Error('Nothing to drag from ' + a + ' to ' + b)
  }
  const inspect = async (at, label) => {
    await page.mouse.click(...at, { button: 'right' })
    const info = page.locator('.k-inspect h3')
    await info.waitFor({ timeout: 1500 })
    assert.ok(await info.innerText())
    await wait(200)
    await shot('inspect-' + label)
    await page.keyboard.press('Escape')
    await page.locator('.k-inspect').waitFor({ state: 'detached' })
    await wait(100)
  }
  await wait(1000)
  await shot('intro')
  await page.locator('.k-stamp').click()
  await wait(319)
  await shot('stamp')
  await page.locator('.k-wallet').waitFor()
  await wait(280)
  await shot('register')
  await assertRemembered(page, 'trading')
  await wait(420)
  await shot('printing')
  await wait(140)
  await shot('paper-out')
  await wait(2300)
  await shot('board')
  await inspect([165, 576], 'printer')
  await inspect([455, 406], 'shop')
  await inspect([463, 582], 'tax')
  await inspect([664, 708], 'bank')
  await inspect([1090, 552], 'customs')
  await inspect([270, 408], 'product')
  await deliver([1260, 485], [1098, 488], 'closed-crossing')
  await page.locator('.k-toll.is-on').waitFor({ timeout: 1000 })
  await wait(250)
  await shot('denied')
  const seller = [465, 402],
    tax = [444, 571],
    coin = [435, 474],
    bank = [651, 710],
    paper = [268, 619],
    belt = [280, 406]
  const money = [
    [547, 636],
    [470, 700],
  ]
  const stock = [920, 322]
  async function mint(n) {
    await deliver(belt, seller, n === 0 ? 'taking-goods' : null)
    if (n === 0) {
      await shot('sold', counter)
      await wait(176)
      await shot('drawer', counter)
      await wait(200)
      await shot('shop-rest', counter)
    }
    await deliver(coin, tax)
    if (n === 0) await shot('waiting', office)
    await deliver(belt, seller)
    await deliver(coin, tax)
    if (n === 0) await shot('two-coins', office)
    await deliver(paper, tax, n === 0 ? 'paper-held' : null)
    if (n === 0) {
      await shot('sweep-1', office)
      await wait(181)
      await shot('sweep-2', office)
      await wait(225)
      await shot('sweep-3', office)
      await wait(850)
      await shot('mint-1', office)
      await wait(350)
      await shot('mint-2', office)
      await wait(335)
      await shot('mint-3', office)
      await shot('new-stage')
    }
  }
  async function gold(to, name) {
    for (let i = 0; i < 36; i++) {
      for (const a of money) if (await drag(a, to, name)) return
      await wait(115)
    }
    await shot('no-gold')
    throw Error('gold failed ' + to)
  }
  await mint(0)
  await page.locator('.k-tiles').waitFor()
  await inspect(stock, 'workshop')
  await gold(stock, 'pay-workshop')
  await wait(156)
  await shot('press')
  await wait(540)
  await shot('tile-ready')
  await deliver(stock, [342, 417], 'carry-tile')
  await shot('building')
  await page.mouse.click(342, 417)
  await page.mouse.click(342, 417)
  await wait(1200)
  await shot('extension')
  for (let i = 1; i <= 6; i++) {
    await mint(i)
    await gold(bank)
    if (i === 1) {
      await shot('deposit')
      await wait(370)
      await shot('deposited')
    }
    await page
      .locator('.k-wallet[aria-label="' + i + ' gold"]')
      .waitFor({ timeout: 3000 })
  }
  await page
    .getByText('Connect banks', { exact: false })
    .click({ timeout: 2500 })
  await wait(375)
  await shot('connected')
  await mint(7)
  await gold([1080, 591])
  await wait(100)
  await shot('gate-moving')
  await page.locator('.k-hud .is-open').waitFor({ timeout: 1200 })
  await wait(850)
  await shot('open')
  await page.waitForFunction(
    () =>
      /\b[123]s/i.test(
        document.querySelector('.k-hud .is-open')?.textContent ?? '',
      ),
    null,
    { timeout: 12000 },
  )
  await shot('return')
  const gateY = await page
    .locator('.k-step')
    .evaluate((e) =>
      Math.round(0.5 * (900 + e.getBoundingClientRect().bottom + 12) - 24),
    )
  await page.mouse.move(1259, 481)
  assert.equal(await board.evaluate((e) => e.style.cursor), 'grab')
  await page.mouse.down()
  await page.mouse.move(1240, gateY, { steps: 2 })
  await page.mouse.move(1150, gateY, { steps: 3 })
  await shot('carrying-import', { x: 1000, y: 331, width: 394, height: 326 })
  await page.mouse.move(1024, gateY, { steps: 3 })
  await page.mouse.move(...seller, { steps: 3 })
  await page.mouse.up()
  await wait(440)
  await shot('after-import')
  await page.locator('.k-hud .is-closed').waitFor({ timeout: 5000 })
  await wait(660)
  await shot('closed')
  assert.equal(await page.locator('.k-note').count(), 1)

  await finish()
}
async function tapDelivery(browser) {
  const { page, wait, shot, finish } = await scene(browser, 'kontur2017', true)
  await page.locator('.k-stamp').tap()
  await page.locator('.k-wallet').waitFor()
  await wait(2300)
  const guide = page.locator('.k-guide')
  const route = () =>
    guide.evaluate((el) => {
      const { x, y } = el.getBoundingClientRect()
      const line = new DOMMatrix(
        getComputedStyle(el.firstElementChild).transform,
      )
      return { from: [x + line.e, y + line.f], to: [x, y + 12] }
    })
  const tap = (at) => page.touchscreen.tap(...at)
  await tap((await route()).from)
  await page.waitForFunction(
    () => document.querySelector('.k-guide i').hidden,
    null,
    { timeout: 1500 },
  )
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !document.querySelector('.k-guide i').hidden)
  for (const label of [
    'Shop',
    'Tax office',
    'Shop',
    'Tax office',
    'Tax office',
    'Belt factory',
  ]) {
    await guide.getByText(label).waitFor({ timeout: 3500 })
    await wait(500)
    const move = await route()
    await tap(move.from)
    await tap(move.to)
    await wait(380)
    if (label === 'Shop') {
      const receipt = page.locator('.k-receipt')
      assert.match(await receipt.innerText(), /[01]\/2 coins/)
      await shot('payment')
    }
  }
  await guide
    .getByRole('button', { name: /Supply the shop/ })
    .waitFor({ timeout: 2500 })
  await page.locator('.k-tiles[aria-label="6 belt tiles"]').waitFor()
  await shot('first-belt')
  await finish()
}
async function port(browser, mobile = false) {
  const { page, wait, shot, finish } = await scene(
    browser,
    'marketdata2022',
    mobile,
  )
  const select = async (label) => {
    const button = page.getByRole('button', { name: label, exact: true })
    await button.click()
    assert.equal(await button.getAttribute('aria-pressed'), 'true')
  }
  const crop = mobile
    ? { x: 108, y: 192, width: 180, height: 102 }
    : { x: 710, y: 448, width: 460, height: 266 }
  const still = async () =>
    sharp(await page.screenshot({ clip: crop }))
      .raw()
      .toBuffer()
  const changed = async (before) => {
    const after = await still()
    return before.some((channel, i) => Math.abs(channel - after[i]) > 3)
  }
  await page.locator('.harbor-stage canvas').waitFor()
  const orbit = page.locator('.harbor-stage canvas')
  await wait(550)
  await shot('0-audit')
  const audit = await still()
  await wait(250)
  assert.equal(
    await changed(audit),
    !mobile,
    'Only reduced motion should freeze the harbor',
  )
  const locate = (name, at) =>
    page.evaluate(([name, at]) => portPoint(name, at), [name, at])
  const cargo = () => locate('freight', [0, -0.112, 0])
  const landmarks = [
    ['Monitoring', () => locate('harbor-beacon')],
    ['Roadmap', () => locate(null, [-1.14, 2.16, -0.6])],
    ['Audit', () => locate(null, [-1.7, 0.38, 1.92])],
  ]
  for (const [label, location] of landmarks) {
    const [x, y] = await location()
    if (mobile) await page.touchscreen.tap(x, y)
    else await page.mouse.click(x, y)
    await page
      .locator('.harbor-notes [aria-pressed="true"]')
      .filter({ hasText: label })
      .waitFor({ timeout: 1200 })
    await wait(mobile ? 120 : 1070)
  }
  await page.waitForFunction(() => !portObject('fairway-wake').visible)
  await assertRemembered(page, 'beacon')
  await wait(530)
  if (!mobile) {
    await orbit.press('ArrowLeft')
    const reset = page.getByRole('button', { name: 'Reset scene view' })
    await reset.waitFor()
    await wait(420)
    await reset.press('Enter')
    assert(await orbit.evaluate((node) => node === document.activeElement))
    await wait(650)
  }

  const [boxX, boxY] = await cargo()
  if (mobile) await page.touchscreen.tap(boxX, boxY)
  else await page.mouse.click(boxX, boxY)
  await page
    .locator('.harbor-notes [aria-pressed="true"]')
    .filter({ hasText: 'Roadmap' })
    .waitFor({ timeout: 1200 })
  await wait(mobile ? 130 : 611)
  await shot('1-lifting')
  if (!mobile) {
    await page.waitForFunction(
      () => portObject('fairway-wake').material.uniforms.progress.value > 0.4,
    )
    await shot('1-channel')
    await page.waitForFunction(() => portObject('quay-boom').rotation.y < -1.35)
    assert(
      await page.evaluate(() => portObject('freight').position.y > 0.7),
      'Crane never lifted the crate',
    )
    await shot('3-travel')
  }
  await page.waitForFunction(
    () =>
      portObject('quay-boom').rotation.y === -Math.PI &&
      portObject('fairway-wake').material.uniforms.age.value >= 9.8 &&
      Math.abs(portObject('hoist-lines').scale.y - 0.26) < 0.0001,
  )
  const bottom = await page.evaluate(() => {
    const container = portObject('freight')
    return container
      .localToWorld(container.position.clone().set(0, -0.233, 0))
      .toArray()
  })
  assert(
    Math.abs(bottom[0] + 0.843) < 0.001 && Math.abs(bottom[1] - 0.114) < 0.002,
    'Freight missed cart',
  )
  await shot('2-roadmap')
  await select('Monitoring')
  await wait(mobile ? 135 : 1350)
  await shot('4-monitoring')
  await select('Audit')
  await wait(521)
  await shot('5-return')
  await wait(440)
  await shot('6-lowering')
  await page.waitForFunction(
    () =>
      portObject('quay-boom').rotation.y === 0 &&
      !portObject('fairway-wake').visible &&
      Math.abs(portObject('hoist-lines').scale.y - 0.26) < 0.0001,
  )
  await shot('7-rest')
  const back = await page.evaluate(() => {
    const load = portObject('freight')
    return portObject('harbor-freighter')
      .worldToLocal(load.getWorldPosition(load.position.clone()))
      .toArray()
  })
  assert(
    Math.hypot(back[0], back[1] - 0.116, back[2] + 0.071) < 0.002,
    'Cargo did not return with the boat',
  )
  for (const label of ['Monitoring', 'Roadmap', 'Audit', 'Monitoring']) {
    await select(label)
    await wait(90)
  }
  const [x, y] = mobile ? [226, 258] : [838, 448]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - (mobile ? 139 : 390), y - 60, { steps: 26 })
  await page.mouse.up()
  await wait(890)
  assert.equal(
    await page.locator('.harbor-notes [aria-pressed="true"]').innerText(),
    'Monitoring',
  )
  await shot('8-turn')
  const turned = await still()
  await page.getByRole('button', { name: 'Reset scene view' }).click()
  await wait(650)
  await shot('9-reset')
  assert(await changed(turned), 'Orbit did not change the view')
  const expand = page.locator('.port-controls button').last()
  await expand.click()
  await wait(700)
  await shot('A-full')
  await page.locator('.harbor-stage[data-full]').waitFor()
  await select('Audit')
  await expand.click()

  await page.locator('.harbor-stage:not([data-full])').waitFor()
  await finish()
}
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    await lens(browser)
    await port(browser)
    await port(browser, true)
    await tapDelivery(browser)
    await town(browser)
  } finally {
    await browser.close()
  }
})()
