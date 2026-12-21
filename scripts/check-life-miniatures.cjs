const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')
const {
  site: base,
  withBrowser,
  device,
  observeScenes,
} = require('./lib/browser.cjs')

const output = process.argv[3]
if (output) mkdirSync(output, { recursive: true })

async function inspect(browser, width, height, reduced = false) {
  const phone = width < 500
  const id = width + (reduced ? '-still' : '')
  const page = await browser.newPage(device({ width, height, reduced }))
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.url())
  })
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  page.setDefaultTimeout(12500)
  // Observe the rendered scene. All input still goes through the browser.
  await observeScenes(page)
  await page.addInitScript(() => {
    const play = HTMLAudioElement.prototype.play
    window.spoken = []
    window.requested = []
    HTMLAudioElement.prototype.play = function () {
      window.requested.push(new URL(this.src).pathname)
      if (!this.hasAttribute('data-observed')) {
        this.addEventListener('ended', () =>
          window.spoken.push(new URL(this.currentSrc).pathname),
        )
        this.setAttribute('data-observed', '')
      }
      return play.call(this)
    }
    window.yarn = () => {
      const canvas = document.querySelector('.rug-preview').getContext('2d')
      return [45, 345].map((y) => canvas.getImageData(45, y, 1, 1).data.join())
    }
  })

  const at = (selector) => page.locator(selector)
  const hit = (node) => (phone ? node.tap() : node.click())
  const tap = (x, y) =>
    phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)
  const shot = async (name) => {
    if (output)
      await page.screenshot({ path: output + '/' + id + '-' + name + '.png' })
  }
  const visit = async (slug) => {
    await page.goto(base + '/p/' + slug)
    await at('.project-window-bar:not([data-loading])').waitFor()
    await at('main:not([data-crossing])').waitFor()
    assert(
      await at('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
    )
  }
  const hold = async (pose) => {
    const before = await page.evaluate(pose)
    await page.waitForTimeout(460)
    assert.deepEqual(
      await page.evaluate(pose),
      before,
      'Reduced-motion pose drifted',
    )
  }
  try {
    await visit('glite2025')
    await shot('glite-before')
    const last = (word) =>
      page.waitForFunction(
        (word) => window.spoken.at(-1) === '/words/' + word + '.mp3',
        word,
      )
    assert.deepEqual(
      await page.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .filter((r) => r.name.includes('/words/')),
      ),
      [],
    )
    const ripe = () => page.evaluate(() => piece('strawberry').scale.x)
    assert((await ripe()) < 0.5)
    await hit(at('.glite-orders button[aria-pressed=true]'))
    assert.deepEqual(await page.evaluate(() => window.requested), [])
    await hit(at('.glite-listen[aria-label="Hear desert pronounced"]'))
    await last('desert')
    await at('.glite-story.is-desert').waitFor()
    assert.equal(await at('.glite-dialogue button').textContent(), 'desert')
    await tap(...(phone ? [133, 314] : [788, 480]))
    await page.waitForFunction(
      () => piece('LearnerHeadGesture')?.rotation.y < -0.65,
    )
    await page.waitForFunction(
      () => piece('TutorHeadGesture')?.rotation.y > 0.52,
    )
    await shot('glite-hello')
    if (reduced)
      await hold(() => [
        piece('LearnerHeadGesture').rotation.y,
        piece('TutorArmRGesture').rotation.x,
      ])
    await hit(at('.glite-correction'))
    await at('.glite-story:not(.is-desert)').waitFor()
    if (reduced) {
      await page.waitForFunction(() => piece('strawberry').scale.x === 1)
      await hold(() => piece('strawberry').position.toArray())
      assert(await page.evaluate(() => piece('strawberry').visible))
    } else {
      await page.waitForFunction(() => piece('strawberry').position.z < -0.35)
      const airborne = page.waitForFunction(
        () =>
          piece('strawberry').position.y > 0.96 &&
          piece('LearnerHeadGesture').rotation.x < -0.25,
      )
      await Promise.all([airborne, shot('glite-serve')])
      const caught = page.waitForFunction(
        () => piece('strawberry').position.z > 0.7,
      )
      await Promise.all([caught, shot('glite-toss')])
      await shot('glite-catch')
      await page.waitForFunction(() => !piece('strawberry').visible)
    }
    await hit(at('.glite-orders button[aria-pressed=true]'))
    assert.deepEqual(await page.evaluate(() => window.requested), [
      '/words/desert.mp3',
    ])
    await hit(at('.glite-listen[aria-label="Hear dessert pronounced"]'))
    await last('dessert')
    assert.equal(await at('.glite-dialogue button').textContent(), 'dessert')
    assert.equal(
      await at('.glite-orders')
        .getByRole('button', {
          name: /dessert/i,
          pressed: true,
        })
        .count(),
      1,
    )
    assert(
      await page.evaluate(() => {
        const dust = piece('PowderedSugar')
        return dust.visible && dust.instanceColor.getZ(0) > 0.9
      }),
      'The sand should turn white and settle on the dessert',
    )
    await shot('glite-cake')
    await tap(...(phone ? [190, 317] : [935, 490]))
    await at('.glite-story.is-desert').waitFor()
    await page.waitForFunction(() => !piece('PowderedSugar').visible)
    await hit(at('.glite-lookup'))
    await hit(at('.book-definition .word-sound'))
    await last('desert')
    const book = at('.glite-book')
    const word = at('.book-definition h2')
    const current = at('.word-index button[aria-pressed=true]')
    const size = () => book.evaluate((el) => [el.offsetWidth, el.offsetHeight])
    const cover = await size()
    assert(cover[0] <= 720 && cover[0] < width)
    assert.equal(await at('.word-index button').count(), 6)
    await current.press('ArrowRight')
    assert.equal(await word.textContent(), 'dessert')
    assert(await current.evaluate((el) => el === document.activeElement))
    assert.equal(await at('.book-turn').count(), reduced ? 0 : 1)
    await at('.book-turn').waitFor({ state: 'detached' })
    await shot('dictionary')
    if (phone) {
      const {
        x,
        y,
        width: w,
        height: h,
      } = await at('.book-definition').boundingBox()
      const client = await page.context().newCDPSession(page)
      for (const [type, touchPoints] of [
        ['touchStart', [{ x: x + w * 0.8, y: y + h * 0.4 }]],
        ['touchMove', [{ x: x + w * 0.2, y: y + h * 0.4 }]],
        ['touchEnd', []],
      ])
        await client.send('Input.dispatchTouchEvent', { type, touchPoints })
      await client.detach()
    } else await hit(at('.book-folio button').last())
    assert.equal(await word.textContent(), 'piece of cake')
    await hit(at('.book-folio button').first())
    assert.equal(await word.textContent(), 'dessert')
    const search = at('.dictionary-search input')
    await search.fill('weather')
    await search.press('ArrowLeft')
    assert.equal(await word.textContent(), 'dessert')
    await search.press('Enter')
    assert.equal(await word.textContent(), 'under the weather')
    assert.deepEqual(await size(), cover)
    await at('.book-turn').waitFor({ state: 'detached' })
    assert.deepEqual(await page.evaluate(() => window.spoken), [
      '/words/desert.mp3',
      '/words/dessert.mp3',
      '/words/desert.mp3',
    ])
    assert.deepEqual(
      await page.evaluate(() => window.requested),
      await page.evaluate(() => window.spoken),
    )
    console.log(
      id,
      'Glite greeting, both pronunciations, correction, cake reset and dictionary audio passed',
    )

    await visit('quantori2024')
    const instructions = () => at('.q-turns output').textContent()
    const initial = await instructions()
    await shot('quantori-before')
    if (!reduced) {
      await page.waitForFunction(
        () => piece('dock-rotor')?.quaternion.w > 0.918,
      )
      await shot('quantori-trial')
      await page.waitForFunction(() => piece('dock-rotor').quaternion.w < 0.867)
      await page.waitForFunction(() => piece('pig-walk').rotation.y < -2.69)
    }
    assert.equal(await instructions(), initial)
    await shot('quantori-peek')
    await tap(...(phone ? [343, 366] : [1320, 660]))
    if (!reduced)
      await page.waitForFunction(() => piece('pig-poke').position.y > 0.1)
    await page.waitForFunction(() => piece('pig-head').rotation.z > 0.28)
    if (reduced)
      await hold(() => [
        piece('pig-head').rotation.z,
        piece('dock-rotor').quaternion.w,
      ])
    await shot('quantori-poke')
    if (reduced) {
      await tap(...(phone ? [343, 366] : [1320, 660]))
      await page.waitForFunction(() => piece('pig-head').rotation.z === 0)
    }
    assert.equal(await instructions(), initial, 'Pig tap turned the dial')
    await hit(at('.q-agent button'))
    assert.match(await instructions(), /right twice/)
    await hit(at('[aria-label="Turn right"]'))
    assert.match(await instructions(), /right once/)
    if (!reduced)
      await page.waitForFunction(() => piece('pig-head').rotation.z > 0.28)
    await shot('quantori-sniff')
    await hit(at('[aria-label="Turn right"]'))
    await at('.q-turns').getByText('2 / 3').waitFor()
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft')
    await at('.q-turns').getByText('3 / 3').waitFor()
    for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight')
    await at('.q-stage.is-grail').waitFor()
    await at('.q-stage.is-papers').waitFor()
    assert.deepEqual(
      await page.evaluate(() => piece('pig-walk').position.toArray()),
      [0, 0, 0],
    )
    await shot('quantori-home')
    console.log(
      id,
      'Quantori pig, trial, hint, three rounds and return to research passed',
    )

    await visit('akts2022')
    const colors = () => page.evaluate(() => yarn())
    const ruby = await colors()
    await shot('akts-before')
    await hit(at('.rug-palettes button').nth(1))
    if (!reduced) {
      await page.waitForFunction(
        ([a, b]) => yarn()[0] !== a && yarn()[1] === b,
        ruby,
      )
      await page.waitForTimeout(125)
      await shot('akts-weaving')
    }
    await page.waitForFunction(([, b]) => yarn()[1] !== b, ruby)
    if (reduced) await hold(() => yarn())
    await hit(at('.rug-surprise'))
    await hit(at('.draw-toggle'))
    await hit(at('.rug-brushes button').nth(3))
    await hit(at('.rug-drawing button').first())
    assert.match(
      await at('.rug-drawing button').first().getAttribute('aria-label'),
      /yarn 4/,
    )
    await hit(at('.draw-toggle'))
    await at('dialog').evaluate((d) => {
      d.scrollTop = 0
    })
    const mill = await at('.akts-hills-mill').evaluate((node) => {
      const r = node.getBoundingClientRect()
      return [r.left + r.width * 0.5, r.top + r.height * 0.51]
    })
    await shot('akts-mill')
    await tap(...mill)
    if (!reduced) {
      await page.waitForFunction(() => piece('whistle-cord').scale.y > 1.45)
      await shot('akts-tug')
    }
    await page.waitForFunction(() => piece('mill-steam').count > 30)
    if (!reduced) await page.waitForTimeout(275)
    await shot('akts-rings')
    if (reduced) {
      await hold(() => [
        piece('mill-steam').count,
        piece('shopper-upper').rotation.y,
      ])
      await tap(...mill)
    }
    await page.waitForFunction(() => piece('mill-steam').count === 6)
    assert.equal(
      await at('.workshop-status').count(),
      0,
      'A tap placed an order',
    )
    await hit(at('.make-carpet-button'))
    await at('.workshop-status').waitFor()
    assert.equal(
      await page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('buft.marketdata.workshop.v1'))
            .queue[0].design.pixels[0],
      ),
      3,
    )
    await page.waitForFunction(() => {
      const cloth = piece('warp-output')
      return (
        cloth?.visible &&
        // A new plane has full UVs until its first weaving frame.
        cloth.geometry.attributes.uv.version > 0 &&
        cloth.geometry.attributes.uv.getY(0) > 0.12 &&
        getComputedStyle(document.querySelector('#akts-mill')).opacity === '0'
      )
    })
    if (reduced) {
      assert.equal(
        await page.evaluate(() =>
          piece('warp-output').geometry.attributes.uv.getY(0),
        ),
        1,
      )
      await hold(() => [
        piece('loom-reed').position.y,
        piece('loom-shuttle').position.x,
        piece('loom-roller').rotation.x,
      ])
    } else {
      await page.waitForFunction(() => piece('loom-reed').position.y < 0.8)
      const printed = await page.evaluate(() =>
        piece('warp-output').geometry.attributes.uv.getY(0),
      )
      assert(printed > 0 && printed < 0.8)
      assert(
        await page.evaluate(() => piece('mill-hinge').rotation.x < -0.5),
        'The roof should open while the custom pattern is being woven',
      )
      await shot('akts-loom')
      await page.waitForFunction(() => {
        const cloth = piece('warp-output')
        return (
          cloth &&
          cloth.geometry.attributes.uv.getY(0) === 1 &&
          piece('loom-roller').rotation.x < -18
        )
      })
      await shot('akts-finished')
      await page.waitForFunction(
        () => piece('rug-roll').visible && !piece('warp-output')?.visible,
      )
      assert(
        await page.evaluate(() => piece('mill-hinge').rotation.x === 0),
        'The mill should close before the truck leaves',
      )
      await shot('akts-picked-up')
    }
    console.log(id, 'AKTS weaving, drawing, mill and submitted pattern passed')
    assert.deepEqual(errors, [])
  } catch (error) {
    await shot('failure')
    throw error
  } finally {
    await page.close()
  }
}

withBrowser(async (browser) => {
  await inspect(browser, 1440, 900)
  await inspect(browser, 390, 844)
  await inspect(browser, 390, 844, true)
})
