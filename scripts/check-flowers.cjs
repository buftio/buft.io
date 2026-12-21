const { strict: assert } = require('node:assert')
const { assertLiveStory } = require('./live-story.cjs')
const {
  site,
  projects,
  projectPosition,
  withBrowser,
  device,
  observeScenes,
} = require('./lib/browser.cjs')

async function checkMarks(nav) {
  const row = await nav
    .locator('.project-mark[data-company]')
    .evaluateAll(async (marks) =>
      Promise.all(
        marks.map(async (mark) => {
          const image = mark.querySelector('img')
          if (image) await image.decode()
          const box = mark.getBoundingClientRect()
          const cell = mark.parentElement.getBoundingClientRect()
          return {
            id: mark.dataset.company,
            center: box.y + box.height / 2,
            offset: box.x + box.width / 2 - cell.x - cell.width / 2,
            width: box.width,
          }
        }),
      ),
    )
  assert.deepEqual(
    row.map(({ id }) => id),
    projects.map(({ id }) => id),
  )
  for (const { id, center, offset, width } of row) {
    assert(width > 0, id + ' mark is visible')
    assert(Math.abs(center - row[0].center) < 1, id + ' stays level')
    assert(Math.abs(offset) < 1, id + ' stays centered in its hit area')
  }
}

async function checkLights(page, reduced) {
  const state = await page.evaluate(() => {
    let trail, pool
    window.scenes[0].traverse((object) => {
      const uniforms = object.material?.uniforms
      if (!uniforms?.projectLight) return
      if (object.isPoints) trail = uniforms
      else pool = uniforms
    })
    return {
      moving: trail.moving.value,
      shared: trail.projectLight.value === pool.projectLight.value,
      visits: Array.from(trail.projectLight.value).filter(
        (_, i) => i % 4 === 3,
      ),
      labels: Array.from(
        document.querySelectorAll('.project-nav a:not([aria-label="Home"])'),
        (link) => Number(link.hasAttribute('data-visited')),
      ),
    }
  })
  assert.equal(state.moving, !reduced)
  assert(
    state.shared,
    'The light trail and reflection use the same project colors',
  )
  assert.deepEqual(state.visits, state.labels)
}

async function checkWaterline(page) {
  const track = await page.evaluate(async () => {
    let wave, holder
    window.scenes[0].traverse((object) => {
      const uniforms = object.material?.uniforms
      if (uniforms?.floatPose) wave = uniforms.floatPose.value
      if (uniforms?.split?.value > 0) holder = object.parent
    })
    const samples = []
    for (let i = 0; i < 14; i++) {
      await new Promise(requestAnimationFrame)
      const [pitch, lift, roll] = wave
      const up = holder.up.clone().applyQuaternion(holder.quaternion)
      const normal = holder.up
        .clone()
        .set(
          -Math.sin(roll) * Math.cos(pitch),
          Math.cos(roll) * Math.cos(pitch),
          Math.sin(pitch),
        )
      samples.push({
        lift,
        tiltError: up.distanceTo(normal),
        liftError: Math.abs(holder.position.y - lift),
      })
    }
    return samples
  })
  assert(new Set(track.map(({ lift }) => lift)).size > 1, 'The water is moving')
  assert(
    track.every(
      ({ tiltError, liftError }) => tiltError < 1e-6 && liftError < 1e-6,
    ),
    'The Glite cup and its petals ride the same wave on every frame',
  )
}

function flowerSpot(page, index) {
  return page.evaluate((center) => {
    const { camera, gl } = window.scenes[0].__r3f.root.getState()
    const r = gl.domElement.getBoundingClientRect()
    const point = camera.position.clone().fromArray(center)
    point.y += 0.61
    point.project(camera)
    return [
      r.left + (r.width * (1 + point.x)) / 2,
      r.top + (r.height * (1 - point.y)) / 2,
    ]
  }, projectPosition(index))
}

async function skipOnWater(browser, phone) {
  const page = await browser.newPage(device({ width: phone ? 390 : 1440 }))
  try {
    await observeScenes(page)
    await page.goto(site, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.garden-canvas.is-live[data-assembling]')
    await page.waitForTimeout(1100)
    const [x, y] = await flowerSpot(page, 0)
    const scale = await page.evaluate(() => {
      let value
      window.scenes[0].traverse(({ material }) => {
        if (material?.uniforms?.blooms)
          value = material.uniforms.blooms.value[0]
      })
      return value
    })
    assert.equal(scale, 0, 'Glite has not bloomed yet')
    if (phone) await page.touchscreen.tap(x, y)
    else {
      await page.mouse.move(x, y)
      assert.notEqual(
        await page
          .locator('.garden-canvas canvas')
          .evaluate((el) => el.style.cursor),
        'pointer',
      )
      // Release after the skip has revealed the flower under the mouse.
      await page.mouse.click(x, y, { delay: 100 })
    }
    await page
      .locator('.garden-canvas[data-assembling]')
      .waitFor({ state: 'detached', timeout: 700 })
    await page.waitForTimeout(1000)
    assert.equal(new URL(page.url()).pathname, '/')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    const [u, v] = await flowerSpot(page, 0)
    if (phone) await page.touchscreen.tap(u, v)
    else await page.mouse.click(u, v)
    await page.waitForURL('**/p/glite2025', { timeout: 5000 })
    console.log(
      phone ? 'Touch' : 'Mouse',
      'empty water skips, grown flower opens',
    )
  } finally {
    await page.close()
  }
}

async function visit(browser, phone, { reduced = false, legacy = false } = {}) {
  const page = await browser.newPage(
    device({
      width: phone ? 390 : 1440,
      reduced,
      deviceScaleFactor: phone ? 2 : 1,
    }),
  )
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  page.setDefaultTimeout(7800)
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.addInitScript((legacy) => {
    if (legacy)
      Object.defineProperty(document, 'startViewTransition', {
        value: undefined,
      })
  }, legacy)
  const checkWaves = !legacy && !reduced
  await observeScenes(page)
  const watch = () =>
    page.evaluate(() => {
      window.journeys = []
      const main = document.querySelector('main')
      new MutationObserver(() => {
        if (main.hasAttribute('data-launch')) window.journeys.push('launch')
      }).observe(main, { attributes: true, attributeFilter: ['data-launch'] })
      new MutationObserver(() => {
        const step = document.documentElement.dataset.passage
        if (step && step !== window.journeys.at(-1)) window.journeys.push(step)
      }).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-passage'],
      })
    })
  const locate = (selector) => page.locator(selector)
  const enter = async (i) => {
    await locate(
      'dialog[data-project="' +
        projects[i].slug +
        '"] .project-window-bar:not([data-loading])',
    ).waitFor()
    await locate('main:not([data-crossing])').waitFor({ state: 'attached' })
    await assertLiveStory(page, projects[i])
    const title = phone ? '.world-name' : '.dialog-nav .current'
    await locate(title + ' [data-company="' + projects[i].id + '"]').waitFor()
    if (i === 0 && !phone) await checkMarks(locate('.dialog-nav'))
    assert.equal(new URL(page.url()).pathname, '/p/' + projects[i].slug)
  }
  const back = async (i) => {
    if (phone) await locate('.lake-link').tap()
    else await page.keyboard.press('Escape')
    await locate('dialog').waitFor({ state: 'detached' })
    await locate('main:not([data-crossing])').waitFor({ state: 'attached' })
    await locate(
      '.project-nav a.current[aria-label="' + projects[i].name + '"]',
    ).waitFor()
    await locate('.project-nav .current[data-visited]').waitFor()
    await locate('.lotus-credit[href="/p/' + projects[i].slug + '"]').waitFor()
    assert.equal(new URL(page.url()).hash, '#' + projects[i].slug)
    assert.equal(
      await page.evaluate(() =>
        document.documentElement.hasAttribute('data-passage'),
      ),
      false,
    )
  }
  const tap = async (index) => {
    const [x, y] = await flowerSpot(page, index)
    if (phone) return page.touchscreen.tap(x, y)
    await page.mouse.move(x, y)
    await page.waitForTimeout(190)
    await page.mouse.click(x, y)
  }
  try {
    await page.goto(site)
    await locate('.garden-canvas.is-live').waitFor()
    await page.waitForTimeout(920)
    if (checkWaves) await checkWaterline(page)
    await checkLights(page, reduced)
    await checkMarks(locate('.project-nav'))
    await locate('.lotus-credit:visible [data-company="glite"]').waitFor()
    assert.equal(await locate('.project-nav [data-visited]').count(), 0)
    assert.equal(
      await locate('.lotus-credit:visible').first().textContent(),
      'Glite',
    )
    const call = locate('.visitor-call')
    const redstart = call.locator('i')
    const ledge = await redstart.boundingBox()
    if (phone) await call.tap()
    else if (legacy) await call.click()
    else await call.press('Space')
    await locate('.visitor-call[aria-pressed="true"]').waitFor()
    await page.waitForFunction(
      (x) =>
        document.querySelector('.visitor-call i').getBoundingClientRect().x >
        x + 48,
      ledge.x,
    )
    await page.waitForTimeout(reduced ? 80 : 850)
    const wrist = await redstart.boundingBox()
    assert(wrist.y < ledge.y - 21, 'the bird should land higher on the wrist')
    if (phone) await redstart.tap()
    else await redstart.click()
    await page.waitForFunction(
      (x) =>
        Math.abs(
          document.querySelector('.visitor-call i').getBoundingClientRect().x -
            x,
        ) < 8,
      ledge.x,
    )
    await locate('.visitor-call[aria-pressed="false"]').waitFor()
    await page.evaluate(() => document.activeElement.blur())
    if (!phone && !legacy) {
      const departing = locate('main[data-scene="lake"][data-launch]').waitFor({
        state: 'attached',
      })
      await page.keyboard.press('Enter')
      await departing
      await page.keyboard.press('Escape')
      await page.waitForTimeout(525)
      assert.equal(
        await locate('dialog,main[data-crossing]').count(),
        0,
        'Escape during departure cancels the journey',
      )
    }
    await watch()
    if (legacy) await page.keyboard.press('Enter')
    else if (reduced) await locate('.lotus-credit:visible').tap()
    else await tap(0)
    await enter(0)
    await back(0)
    await checkLights(page, reduced)
    const journeys = await page.evaluate(() => window.journeys)
    if (reduced) assert.deepEqual(journeys, [])
    else if (legacy) assert.deepEqual(journeys, ['launch'])
    else assert.deepEqual(journeys, ['launch', 'holding', 'revealing'])
    if (!legacy && !reduced) {
      for (const [i, p] of projects.entries()) {
        if (i > 0) await page.keyboard.press('ArrowRight')
        await page.waitForURL(site + '/#' + p.slug)
        await page.waitForTimeout(810)
        await tap(i)
        await enter(i)
        await back(i)
        if (!phone) await page.mouse.move(60, 275)
      }
    }
    if (!phone) {
      await locate('.project-nav a[aria-label="Quantori"]').focus()
      await page.keyboard.press('ArrowRight')
      await locate(
        '.project-nav a[aria-label="Yandex"]:focus.current',
      ).waitFor()
      await checkMarks(locate('.project-nav'))
      await page.keyboard.press('Enter')
      await enter(2)
      await back(2)
    }
    if (!reduced && !legacy) {
      await page.reload()
      await locate('.garden-canvas.is-live').waitFor()
      assert.equal(
        await locate('.project-nav [data-visited]').count(),
        projects.length,
      )
      await checkLights(page, reduced)
      if (!phone) {
        const boxes = await locate(
          '.project-nav [data-visited] .nav-title',
        ).evaluateAll((labels) =>
          labels.map((label) => {
            const { left, right } = label.getBoundingClientRect()
            return {
              left,
              right,
              visible: getComputedStyle(label).opacity !== '0',
            }
          }),
        )
        assert(
          boxes.every(
            ({ left, visible }, index) =>
              visible && (!index || left > boxes[index - 1].right),
          ),
          'Visited names are visible and clear of one another',
        )
      }
    }
    assert.deepEqual(errors, [])
    console.log(
      phone ? 'Touch' : 'Mouse',
      reduced ? 'reduced' : legacy ? 'no view transitions' : 'all 9 models',
      'passed',
    )
  } finally {
    await page.close()
  }
}

async function checkPacing(browser) {
  const page = await browser.newPage({ reducedMotion: 'no-preference' })
  try {
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    const now = Date.now()
    await page.clock.install({ time: now })
    await page.goto(site + '/#sperasoft2019')
    await page.locator('.garden-canvas.is-live').waitFor()
    await page.clock.pauseAt(now + 30000)
    const main = page.locator('main')
    await page
      .locator('a.enter-button')
      .first()
      .evaluate((link) => link.click())
    for (let i = 0; i < 3; i++) await page.clock.fastForward(48)
    assert.equal(await main.getAttribute('data-scene'), 'lake')
    assert.equal(await main.getAttribute('data-fade-only'), null)

    await page.clock.runFor(300)
    for (let i = 0; i < 180; i++) {
      if ((await main.getAttribute('data-scene')) === 'sperasoft') break
      await page.clock.runFor(16)
      await page.waitForTimeout(16)
    }
    assert.equal(await main.getAttribute('data-scene'), 'sperasoft')
    assert.equal(await main.locator('dialog > .crossing canvas').count(), 1)
    const zoom = () =>
      page
        .locator('.project-dialog > article')
        .evaluate((el) => getComputedStyle(el).animationName)
    assert.equal(await main.getAttribute('data-fade-only'), '')
    assert.equal(await zoom(), 'none')
    await page.clock.runFor(640)
    assert.equal(await main.getAttribute('data-fade-only'), null)
    // The real compositor takes the snapshot between virtual camera frames.
    await page.locator('.lake-link').evaluate((link) => link.click())
    assert.equal(await main.getAttribute('data-match'), 'sperasoft')
    assert.equal(await zoom(), 'travel-zoom')
    console.log('Passed adaptive camera pacing')
  } finally {
    await page.close()
  }
}

withBrowser(async (browser) => {
  for (const phone of [false, true]) await skipOnWater(browser, phone)
  await checkPacing(browser)
  await visit(browser, false)
  await visit(browser, true)
  await visit(browser, false, { legacy: true })
  await visit(browser, true, { reduced: true })
}).catch((e) => {
  console.error(e)
  process.exitCode = 1
})
