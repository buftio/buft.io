const assert = require('node:assert/strict')
const { chromium } = require('playwright')

const base = process.argv[2] || 'http://localhost:8771'
const output = process.argv[3]

async function inspect(browser, width, height, reduced) {
  const phone = width < 500
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.url())
  })
  page.setDefaultTimeout(10000)
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.addInitScript(() =>
    Object.defineProperty(document, 'fullscreenEnabled', { value: false }),
  )
  await page.addInitScript(() => {
    const tracker = (window.__THREE_DEVTOOLS__ = new EventTarget())
    let scene
    tracker.addEventListener('observe', ({ detail }) => {
      if (detail.isScene) scene = detail
    })
    window.drops = () =>
      scene?.getObjectsByProperty('name', 'serum-drop').length
    window.watchDelivery = () => {
      window.delivery = []
      const sample = () => {
        const hip = scene?.getObjectByName('hip-contact')
        if (hip) {
          const tip = scene.getObjectByName('syringe-tip')
          const plunger = scene.getObjectByName('plunger')
          const world = (obj) => obj.getWorldPosition(obj.position.clone())
          if (tip && plunger)
            delivery.push({
              gap: world(tip).distanceTo(world(hip)),
              push: plunger.position.x,
              height: world(hip.parent).y,
              stretch: hip.parent.scale.y,
            })
        }
        if (!document.querySelector('.q-stage.is-ready'))
          requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    }
  })
  const get = (selector) => page.locator(selector)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const tap = (x, y) =>
    phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)
  const center = async (element) => {
    const box = await element.boundingBox()
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  const stroke = async (start, end) => {
    if (phone) {
      const session = await page.context().newCDPSession(page)
      for (const [type, touchPoints] of [
        ['touchStart', [start]],
        ['touchMove', [end]],
        ['touchEnd', []],
      ])
        await session.send('Input.dispatchTouchEvent', { type, touchPoints })
      await session.detach()
    } else {
      await page.mouse.move(start.x, start.y)
      await page.mouse.down()
      await page.mouse.move(end.x, end.y)
      await page.mouse.up()
    }
  }
  const shot = async (name, ms = 0) => {
    if (ms) await page.waitForTimeout(ms)
    if (output)
      await page.screenshot({
        path: output + '/' + width + '-' + name + '.png',
      })
  }
  const visit = async (slug) => {
    await page.goto(base + '/p/' + slug)
    await get('.project-window-bar:not([data-loading])').waitFor()
    assert(
      await get('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
    )
  }
  try {
    await visit('glite2025')
    await shot('desert', 400)
    const sun = phone ? [195, 230] : [945, 260]
    const cake = phone ? [190, 317] : [935, 490]
    const lamp = phone ? [314, 273] : [1260, 370]
    await tap(...sun)
    await get('.glite-story:not(.is-desert)').waitFor()
    if (!reduced) await shot('room-rises', 110)
    await shot('cake', reduced ? 120 : 850)
    await tap(...lamp)
    await get('.glite-story:not(.is-lit)').waitFor()
    await shot('lamp-pull', 75)
    await button('Turn café lamp on').click()
    await tap(...cake)
    await get('.glite-story.is-desert').waitFor()
    const pull = get('.glite-pull')
    await page.waitForTimeout(reduced ? 120 : 1100)
    const grip = await center(pull)
    await stroke(grip, { x: grip.x, y: grip.y + 45 })
    await get('.glite-story:not(.is-lit)').waitFor()
    await pull.press('Enter')
    await get('.glite-story.is-lit').waitFor()
    await get('.glite-dialogue button').click()
    const word = get('.book-definition h2')
    assert.equal(await word.textContent(), 'desert')
    const query = get('.dictionary-search input')
    await query.fill('xyz')
    await get('.dictionary-empty').waitFor()
    for (const term of [
      'dessert',
      'desert',
      'break the ice',
      'under the weather',
      'spill the beans',
      'piece of cake',
    ]) {
      await query.fill(term)
      await get('.word-index button').first().click()
      assert.equal(await word.textContent(), term)
    }
    await query.clear()
    await get('.glite-correction').click()
    await button('Open dictionary').click()
    assert.equal(await word.textContent(), 'dessert')
    for (const [run, choices] of [
      [1, [1, 1, 0, 0]],
      [2, [0, 1, 2, 0]],
    ]) {
      for (const choice of choices) {
        const actions = get('.phone-actions button')
        assert(await actions.last().isDisabled())
        if (run === 1) {
          const term = await actions.first().getAttribute('aria-label')
          await actions.first().click()
          assert.equal('Look up ' + (await word.textContent()), term)
        }
        await get('.quiz-choices button').nth(choice).click()
        assert.equal(await get('.quiz-choices .correct').count(), 1)
        await actions.last().click()
      }
      await get('.quiz-result').waitFor()
      assert.match(
        await get('.quiz-result h2').textContent(),
        run === 1 ? /2 of 4/ : /4 of 4/,
      )
      await shot('quiz-' + run, 150)
      await get('.quiz-recap button').first().click()
      assert.equal(await word.textContent(), 'piece of cake')
      await get('.quiz-restart').click()
    }
    console.log(
      width,
      'Glite sun, lamp, cake, dictionary, quiz and replay passed',
    )
    await visit('quantori2024')
    const turns = get('.q-turns')
    const clue = get('.q-agent button')
    await get('.q-full').click()
    await get('.q-stage[data-full]').waitFor()
    await page.keyboard.press('Escape')
    await get('.q-stage:not([data-full])').waitFor()
    const area = await get('.q-stage figure').boundingBox()
    const span = Math.min(260, area.width * 0.52)
    const far = {
      x: area.x + (phone ? 8 : area.width * 0.68 - (span * 11) / 6),
      y: area.y + area.height * (phone ? 0.29 : 0.425),
    }
    const startX = far.x + (span * 11) / 6
    const finger = phone ? await page.context().newCDPSession(page) : null
    const dragTo = async (x) => {
      if (finger)
        await finger.send('Input.dispatchTouchEvent', {
          type: x === startX ? 'touchStart' : 'touchMove',
          touchPoints: [{ x, y: far.y }],
        })
      else {
        await page.mouse.move(x, far.y, { steps: x === startX ? 1 : 8 })
        if (x === startX) await page.mouse.down()
      }
    }
    await dragTo(startX)
    await dragTo(far.x + span / 6)
    await page.waitForTimeout(120)
    assert.match(await turns.locator('output').textContent(), /Molecule 1 of 3/)
    await dragTo(far.x)
    if (finger) {
      await finger.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      })
      await finger.detach()
    } else await page.mouse.up()
    assert.equal(
      await turns.locator('output').textContent(),
      'Molecule 1 of 3. Turn right once.',
    )
    await button('Turn left').click()
    await clue.click()
    await get('.q-clue').waitFor()
    assert.equal(
      await button('Turn right').getAttribute('data-suggested'),
      'true',
    )
    await clue.click()
    await button('Turn left').click()
    await button('Turn right').click()
    await button('Turn right').click()
    await button('Turn right').press('Enter')
    if (!reduced) await shot('binding', 470)
    await turns.getByText('2 / 3').waitFor()
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft')
    await turns.getByText('3 / 3').waitFor()
    const board = await get('.q-stage figure').boundingBox()
    const y = board.y + board.height * (phone ? 0.3 : 0.5)
    const x = board.x + board.width * (phone ? 0.28 : 0.49)
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + (Math.min(260, board.width * 0.52) * 2) / 3, y, {
      steps: 8,
    })
    await page.mouse.up()
    await get('.q-stage.is-grail').waitFor()
    await shot('molecule', reduced ? 60 : 1300)
    await get('.q-jigsaw').waitFor({ state: 'attached' })
    assert.equal(await get('.q-stage .play-cover').count(), 0)
    const pieces = get('.q-piece')
    await pieces.first().waitFor()
    const ids = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('buft.docking.v1')),
    )
    assert.equal(new Set(ids).size, 3)
    await shot('papers', reduced ? 200 : 1800)
    const target = await get('.q-board').boundingBox()
    const cell = (i) => ({
      x: target.x + (((i % 3) + 0.5) * target.width) / 3,
      y: target.y + ((Math.floor(i / 3) + 0.5) * target.height) / 2,
    })
    const point = async ({ x, y }) => tap(x, y)
    const selected = pieces.nth(1)
    await point(await center(selected))
    assert.equal(await selected.getAttribute('aria-pressed'), 'true')
    assert.equal(await get('.q-board path').count(), 0)
    assert.equal(await get('.q-place').count(), 6)
    assert(
      await get('.q-place').evaluateAll((cells) =>
        cells.every(
          (el) => getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)',
        ),
      ),
    )
    await shot('paper-selected', 120)
    await point(cell(3))
    assert.equal(await get('.q-piece.is-locked').count(), 0)
    await point(cell(1))
    await get('.q-piece.is-locked').waitFor()
    const loose = await center(pieces.nth(5))
    await stroke(loose, cell(0))
    await shot('paper-return', 430)
    const back = await center(pieces.nth(5))
    assert(Math.hypot(back.x - loose.x, back.y - loose.y) < 2)
    assert.equal(await get('.q-piece.is-locked').count(), 1)
    for (const i of [5, 4, 3, 2, 0]) {
      const piece = pieces.nth(i)
      if (i === 2 || i === 3) {
        const key = i === 2 ? 'Space' : 'Enter'
        await piece.press(key)
        await get('.q-place').first().waitFor()
        assert.equal(
          await get('.q-place:focus').getAttribute('aria-label'),
          'Top left',
        )
        await page.keyboard.press('Enter')
        assert.equal(await piece.getAttribute('aria-disabled'), 'false')
        if (i === 3) {
          await page.keyboard.press('Escape')
          assert.equal(await get('.q-place').count(), 0)
          await piece.press(key)
          await page.keyboard.press('ArrowDown')
        } else {
          await page.keyboard.press('ArrowRight')
          await page.keyboard.press('ArrowRight')
        }
        await page.keyboard.press(key)
      } else if (i === 5 && !phone) {
        const start = await center(piece)
        await page.mouse.move(start.x, start.y)
        await page.mouse.down()
        const end = cell(i)
        await page.mouse.move((start.x + end.x) / 2, (start.y + end.y) / 2, {
          steps: 3,
        })
        await shot('piece-lifted')
        await page.mouse.move(end.x, end.y, { steps: 5 })
        await page.mouse.up()
      } else {
        await stroke(await center(piece), cell(i))
      }
      assert.equal(
        await piece.getAttribute('aria-disabled'),
        'true',
        'Unplaced paper ' + i,
      )
    }
    await get('.q-jigsaw.is-solved').waitFor()
    await shot('assembled', 600)
    await page.waitForTimeout(970)
    const paper = get('.q-complete img')
    assert.equal(
      await paper.evaluate((img) => img.complete && img.naturalWidth > 0),
      true,
    )
    assert.deepEqual(await paper.boundingBox(), target)
    assert.equal(await get('.q-stage.is-papers').count(), 1)
    if (!reduced) await page.evaluate(() => watchDelivery())
    if (phone) await get('.q-send').tap()
    else await get('.q-send').press('Enter')
    if (!reduced) {
      await get('.q-stage.is-flight').waitFor()
      await shot('rolling', 580)
      await shot('delivery', 920)
      await shot('contact', 390)
      await shot('pig-reaction', 355)
    }
    await get('.q-stage.is-ready').waitFor()
    if (!reduced) {
      const motion = await page.evaluate(() => delivery)
      const contact = motion.findIndex(
        ({ gap, push, stretch }) =>
          gap < 0.005 && push > 0.05 && stretch < 0.96,
      )
      assert(
        contact >= 0,
        'The tip meets the compressed hip as the plunger moves',
      )
      assert(
        motion.slice(0, contact).every(({ height }) => height === 0),
        'Hooves stay on the ground until contact',
      )
      const hop = motion.findIndex(
        ({ height, gap }) => height > 0.45 && gap > 0.15,
      )
      assert(hop > contact, 'The syringe pulls away and the pig jumps')
      assert(
        motion
          .slice(hop)
          .some(({ height, stretch }) => height === 0 && stretch < 0.96),
        'The pig squashes as it lands',
      )
    }
    await shot('night-watch', reduced ? 90 : 1350)
    await button('Start').click()
    await get('.q-stage.is-play').waitFor()
    assert.equal(await get('.q-focus:focus').count(), 1)
    if (phone) {
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('ArrowLeft')
      await page.keyboard.down('Space')
      await page.waitForFunction(() => drops() > 2)
      await page.keyboard.up('Space')
    } else {
      await page.mouse.move(width * 0.3, height * 0.5)
      await page.mouse.down()
      await page.waitForFunction(() => drops() > 2)
      await page.mouse.up()
    }
    await page.waitForFunction(() => drops() === 0)
    assert.equal(await get('dialog').evaluate((el) => el.scrollTop), 0)
    await tap(width * 0.54, height * 0.37)
    await shot('patients', 1400)
    await get('.q-stage.is-lost').waitFor({ timeout: 35000 })
    await shot('lost', 550)
    await button('Try again').click()
    await get('.q-stage.is-play').waitFor()
    await get('.q-stage.is-lost').waitFor({ timeout: 35000 })
    await button('Back to the lab').click()
    await turns.getByText('1 / 3').waitFor()
    await shot('reset', 550)
    console.log(
      width,
      'Quantori hints, turns, drag, research, game and replay passed',
    )
    await visit('akts2022')
    const workshop = () =>
      page.evaluate(() =>
        JSON.parse(localStorage.getItem('buft.marketdata.workshop.v1')),
      )
    const make = get('.make-carpet-button')
    const palette = get('.rug-palettes button')
    const pattern = get('.rug-patterns button')
    const price = async () => Number(await get('.loom-amount b').innerText())
    await get('.loom-ticket summary').click()
    const lines = await get('.loom-ticket dd').allInnerTexts()
    assert.deepEqual(lines.length, 3)
    assert.equal(
      lines.reduce((sum, number) => sum + Math.round(Number(number) * 100), 0),
      Math.round((await price()) * 100),
    )
    await get('.loom-ticket summary').click()
    await get('.rug-surprise').click()
    for (const options of [palette, pattern]) {
      for (const item of await options.all()) {
        await item.click()
        assert.equal(await item.getAttribute('aria-pressed'), 'true')
      }
    }
    await palette.nth(1).click()
    await get('.draw-toggle').click()
    const grid = get('.rug-drawing button')
    const paint = get('.rug-brushes button')
    await paint.nth(3).click()
    const row = () =>
      grid.evaluateAll((nodes) =>
        nodes.slice(0, 9).map((node) => node.ariaLabel),
      )
    const original = await row()
    const estimate = await price()
    await stroke(await center(grid.first()), await center(grid.nth(8)))
    assert((await row()).every((label) => label.endsWith('yarn 4')))
    assert.notEqual(await price(), estimate)
    await button('Undo stroke').click()
    assert.equal(await price(), estimate)
    assert.deepEqual(await row(), original)
    await grid.nth(22).press('ArrowRight')
    await page.keyboard.press('Space')
    await get('.rug-brushes input').uncheck()
    await paint.nth(2).click()
    await grid.nth(20).click()
    await shot('weave', 180)
    await get('.draw-toggle').click()
    await get('.carpet-name input').fill('Forest')
    await make.click()
    await get('.workshop-status').waitFor()
    assert(await make.isDisabled())
    if (!reduced)
      assert.equal(
        await button('Follow my carpet').getAttribute('aria-pressed'),
        'true',
      )
    let saved = await workshop()
    assert.equal(saved.queue[0].design.palette, 'forest')
    assert.deepEqual(saved.queue[0].design.pixels.slice(20, 24), [2, 3, 1, 3])
    await palette.nth(2).click()
    await pattern.nth(1).click()
    await get('.carpet-name input').fill('Moonlight')
    await make.click()
    saved = await workshop()
    assert.equal(saved.queue.length, 2)
    assert.equal(saved.queue[1].design.palette, 'night')
    await page.reload()
    await get('.workshop-status').waitFor()
    const follow = button('Follow my carpet')
    await follow.click()
    if (reduced) {
      for (let i = 0; i < 15 && (await get('.workshop-status').count()); i++) {
        await button('Next stop').click()
        if (await get('.workshop-status').count()) {
          await follow.click()
          await shot('stage-' + i, 110)
        }
      }
    } else {
      await shot('on-the-loom', 600)
      for (const text of [
        'Truck to the warehouse',
        'Invoice checked',
        'Express carpet flight',
        'A customer found',
        'On the way home',
        'At the door',
        'Flying to the party',
      ]) {
        await get('.workshop-status')
          .getByText(text, { exact: false })
          .waitFor({ timeout: 12000 })
        await shot(text.split(' ')[0].toLowerCase(), 680)
        assert.equal(await follow.getAttribute('aria-pressed'), 'true')
        const marker = await center(get('.market-carpet-position'))
        assert(marker.y > 0 && marker.y < height, text + ' left the viewport')
      }
    }
    await get('.workshop-status').waitFor({ state: 'hidden', timeout: 18000 })
    await get('dialog').evaluate((d) => (d.scrollTop = d.scrollHeight))
    saved = await workshop()
    assert.deepEqual(
      saved.carpets.map((item) => item.name),
      ['Forest', 'Moonlight'],
    )
    assert.equal(saved.queue.length, 0)
    const invite = get('.rug-invitation')
    assert.match(await invite.innerText(), /Moonlight/)
    await button('Send up lanterns from the cottage').click()
    assert.equal(await get('.lantern-parade i').count(), 5)
    await shot('valley', reduced ? 60 : 1650)
    await get('dialog').evaluate((d) => (d.scrollTop = d.scrollHeight))
    const guest = button('Fly Forest')
    await shot('party', 400)
    await guest.press('Enter')
    assert.equal(await guest.getAttribute('aria-pressed'), 'true')
    await shot('takeoff', reduced ? 100 : 370)
    await shot('tea-in-flight', reduced ? 100 : 600)
    await guest.press('Space')
    await shot('landing', reduced ? 100 : 920)
    assert.equal((await workshop()).carpets[0].flying, false)
    await page.reload()
    await button('Fly Moonlight').waitFor({ state: 'attached' })
    assert.equal(await guest.getAttribute('aria-pressed'), 'false')
    await invite.click()
    await get('.glite-story:not(.is-desert)').waitFor()
    await get('.project-window-bar:not([data-loading])').waitFor()
    assert.equal(new URL(page.url()).hash, '#cafe/' + saved.carpets[1].id)
    await shot('returned-rug', reduced ? 150 : 950)
    console.log(
      width,
      'AKTS custom yarn, queued delivery, reload, party and café return passed',
    )
    assert.deepEqual(errors, [])
  } catch (error) {
    await shot('failure')
    throw error
  } finally {
    await page.close()
  }
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await inspect(browser, 1440, 900, false)
    await inspect(browser, 390, 844, true)
  } finally {
    await browser.close()
  }
})()
