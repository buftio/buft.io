const assert = require('node:assert/strict')
const sharp = require('sharp')
const { cafeFrame, cafePlate } = require('../src/worlds/glite/framing.ts')
const { site, withBrowser, device, phone } = require('./lib/browser.cjs')

async function firstLight(browser, reduced) {
  const page = await browser.newPage(
    device({ width: reduced ? 390 : 1440, reduced }),
  )
  const { promise, resolve } = Promise.withResolvers()
  const posters = []
  page.setDefaultTimeout(8500)
  try {
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/garden-'))
        posters.push(request.url())
    })
    await page.route('**/sitting.glb*', async (route) => {
      await promise
      await route.continue()
    })
    await page.goto(site, { waitUntil: 'domcontentloaded' })
    await page.locator('.garden-canvas.has-water').waitFor()
    await page.locator('.lake-dawn').waitFor({ state: 'hidden' })
    const live = page.locator('.garden-canvas.is-live')
    assert.equal(await live.count(), 0, 'The traveler is still downloading')
    assert.equal(
      await page
        .locator('.garden-canvas')
        .evaluate((el) => getComputedStyle(el).opacity),
      '1',
    )
    const assembling = page.locator('.garden-canvas[data-assembling]')
    assert.equal(await assembling.count(), reduced ? 0 : 1)
    if (!reduced) {
      for (const key of ['Control', 'Alt', 'Shift', 'Meta+Shift+4'])
        await page.keyboard.press(key)
      assert.equal(
        await assembling.count(),
        1,
        'Browser shortcuts keep dawn playing',
      )
      await page.mouse.click(800, 675)
      await assembling.waitFor({ state: 'detached', timeout: 1000 })
    }
    await page.locator('.lotus-credit:visible').first().waitFor()
    resolve()
    await live.waitFor()
    if (!reduced) {
      await page.reload()
      await live.waitFor()
      await assembling.waitFor({ state: 'detached', timeout: 1000 })
    }
    assert.deepEqual(posters, [], 'A working lake should skip the poster')
    console.log(
      reduced ? 'Reduced' : 'Animated',
      'lake drew before the traveler',
    )
  } finally {
    resolve()
    await page.close()
  }
}

async function missingScripts(browser) {
  const page = await browser.newPage(phone)
  try {
    await page.route('**/_next/static/chunks/**.js*', (route) => route.abort())
    const poster = page.waitForResponse('**/garden-phone.webp', {
      timeout: 8500,
    })
    await page.goto(site)
    assert((await poster).ok())
    assert.equal(await page.locator('.lake-dawn[data-kindled]').count(), 0)
    console.log('The still loads when the application scripts fail')
  } finally {
    await page.close()
  }
}

async function retry(browser, name) {
  const page = await browser.newPage(phone)
  try {
    page.setDefaultTimeout(7500)
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    let offline = true
    let retried = false
    await page.route(
      new RegExp('/' + name + '\\.(avif|webp|glb)(\\?|$)'),
      (route) => {
        if (offline) return route.abort('failed')
        retried = true
        return route.continue()
      },
    )
    await page.goto(site + '/')
    const retry = page.getByRole('button', { name: 'Retry 3D scene' })
    await retry.waitFor()
    await page.locator('.garden-poster img').evaluate((img) => img.decode())
    offline = false
    await retry.tap()
    await page.locator('.garden-canvas.is-live').waitFor()
    assert(retried)
    assert.equal(await retry.count(), 0)
    console.log(name, 'downloaded after Retry')
  } finally {
    await page.close()
  }
}

async function slowVisit(browser, fault) {
  const model = fault === 'model'
  const slug = model ? 'glite2025' : 'kontur2017'
  const page = await browser.newPage(phone)
  const { promise, resolve } = Promise.withResolvers()
  let stalled = true
  let requests = 0
  try {
    page.setDefaultTimeout(8500)
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    await page.goto(site + '/#' + slug)
    await page.locator('.garden-canvas.is-live').waitFor()
    await page.route(
      model ? '**/glite-room.glb*' : '**/_next/static/chunks/**.js',
      async (route) => {
        requests++
        if (!stalled) return route.continue()
        if (fault === 'offline') return route.abort('failed')
        await promise
        return route.continue()
      },
    )
    await page.locator('a.enter-button').tap()
    await page.waitForURL('**/p/' + slug)
    await page.locator('main:not([data-crossing])').waitFor()
    const fallback = page.locator(
      model ? '.glite-cafe .scene-still' : '.story-print',
    )
    await fallback.waitFor()
    await fallback.locator('img').evaluate((img) => img.decode())
    await page.locator('.lake-link').waitFor()
    assert(requests > 0)
    if (model) {
      assert.equal(requests, 1, 'load the café model once')
      const box = await page.locator('.glite-cafe').boundingBox()
      const still = await fallback.locator('img').boundingBox()
      const { zoom, left, top } = cafeFrame(box.width, box.height)
      const near = (a, b) =>
        assert(Math.abs(a - b) < 1, 'The café preview jumps on load')
      near(still.width, cafePlate.width * zoom)
      near(still.height, cafePlate.height * zoom)
      near(still.x + still.width / 2, box.x + box.width / 2 - left)
      near(still.y + still.height / 2, box.y + box.height / 2 - top)
    }
    if (!model) {
      assert.match(await fallback.innerText(), /Kontur/)
      assert.equal(
        await fallback.locator('button').count(),
        fault === 'offline' ? 1 : 0,
      )
    }
    stalled = false
    resolve()
    if (fault === 'offline') await fallback.locator('button').tap()
    await page.locator('.project-window-bar:not([data-loading])').waitFor()
    await page.locator(model ? '.glite-cafe canvas' : '.k-stamp').waitFor()
    await fallback.waitFor({ state: 'detached' })
    if (model) assert.equal(requests, 1)
    console.log(slug, fault, 'illustration, navigation and recovery passed')
  } finally {
    resolve()
    await page.close()
  }
}

async function progressiveLens(browser) {
  const page = await browser.newPage(
    device({ reduced: true, deviceScaleFactor: 1.5 }),
  )
  const { promise, resolve } = Promise.withResolvers()
  let detailed = 0,
    whole = 0
  const errors = []
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => errors.push(e.message))
  try {
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    await page.route('**/slides/**/0/0_0.webp', (r) => {
      whole++
      return r.continue()
    })
    await page.route('**/slides/**/2/*.webp', async (r) => {
      detailed++
      await promise
      await r.continue()
    })
    await page.goto(site + '/#epam2021')
    await page.locator('.garden-canvas.is-live').waitFor()
    const enter = page.locator('a.enter-button')
    const opening = page.waitForResponse('**/slides/**/0/0_0.webp')
    await enter.hover()
    await opening
    assert.equal(detailed, 0, 'Hover started the desktop tile grid')
    await enter.click()
    await page
      .locator(
        'dialog[data-project="epam2021"] .project-window-bar:not([data-loading])',
      )
      .waitFor()
    const scan = page.locator('.e-scan')
    await scan.click({ trial: true })
    assert(detailed > 0)
    const sample = async () => {
      const frame = await page.locator('.e-stage figure canvas').screenshot()
      const image = sharp(frame).removeAlpha()
      const { width, height } = await image.metadata()
      const r = Math.floor(Math.min(width, height) / 4)
      return image
        .extract({ left: r, top: r, width: r * 2, height: r * 2 })
        .raw()
        .toBuffer()
    }
    const early = await sample()
    assert(whole === 1, 'The lens must reuse the preview it warmed')
    resolve()
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(450)
    const late = await sample()
    assert.equal(early.length, late.length)
    let exposed = 0,
      changes = 0,
      delta = 0
    for (let i = 0; i < early.length; i += 3) {
      if (early[i + 2] - early[i + 1] > 28) exposed++
      const difference = Math.abs(early[i + 1] - late[i + 1])
      if (difference > 8) changes++
      delta += difference
    }
    const pixels = early.length / 3
    assert(
      exposed / pixels > 0.09,
      'Expected tissue beneath the lens before detail',
    )
    assert(changes / pixels > 0.03, 'Expected the sharper layer to arrive')
    assert(
      delta / pixels < 20,
      'The preview and the final field of view disagree',
    )
    await scan.click()
    await page.locator('.e-zoom').waitFor()
    assert.equal(detailed, 9)
    assert.deepEqual(errors, [])
    console.log(
      'One overview on hover, complete lens while all nine detail tiles are paused, sharp after release',
    )
  } finally {
    resolve()
    await page.close()
  }
}

async function restoreFrame(browser, slug) {
  const page = await browser.newPage(
    device({ width: 390, touch: false, reduced: true }),
  )
  try {
    page.setDefaultTimeout(7500)
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    await page.goto(site + '/p/' + slug)
    await page.locator('.project-window-bar:not([data-loading])').waitFor()
    const canvas = page.locator('dialog canvas').first()
    const sample = async () =>
      sharp(await canvas.screenshot())
        .resize(100)
        .removeAlpha()
        .raw()
        .toBuffer()
    const before = await sample()
    await canvas.evaluate((el) => {
      const loss = el.getContext('webgl2').getExtension('WEBGL_lose_context')
      el.addEventListener(
        'webglcontextlost',
        () => {
          setTimeout(() => loss.restoreContext(), 100)
        },
        { once: true },
      )
      el.addEventListener(
        'webglcontextrestored',
        () => {
          el.dataset.restored = 'true'
        },
        { once: true },
      )
      loss.loseContext()
    })
    await page.locator('dialog canvas[data-restored]').waitFor()
    const after = await sample()
    assert.equal(before.length, after.length)
    const diff =
      before.reduce((sum, b, i) => sum + Math.abs(b - after[i]), 0) /
      before.length
    assert(
      diff < 3,
      slug + ' should reappear after graphics recovery, difference ' + diff,
    )
    console.log(slug, 'idle scene recovered after WebGL context loss')
  } finally {
    await page.close()
  }
}

// Draw two empty skies after a resize. With no textured model between them,
// the second frame must still replace the first in the post-processing pass.
async function solidFrames(browser) {
  const page = await browser.newPage({
    viewport: { width: 640, height: 480 },
    reducedMotion: 'reduce',
  })
  try {
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    await page.addInitScript(() => {
      window.__THREE_DEVTOOLS__ = new EventTarget()
      window.__THREE_DEVTOOLS__.addEventListener(
        'observe',
        ({ detail: renderer }) => {
          if (!renderer.isWebGLRenderer) return
          const render = renderer.render.bind(renderer)
          renderer.render = (scene, camera) => {
            if (scene.isScene && !renderer.getRenderTarget())
              window.view = { renderer, scene, camera }
            render(scene, camera)
          }
        },
      )
    })
    await page.goto(site + '/p/glite2025')
    await page.locator('.project-window-bar:not([data-loading])').waitFor()
    const result = await page.evaluate(() => {
      const { renderer, scene, camera } = window.view
      const gl = renderer.getContext()
      renderer.setSize(320, 240, false)
      scene.visible = false
      scene.background = null
      return [0xff0000, 0x0000ff].map((color) => {
        renderer.setClearColor(color, 1)
        renderer.render(scene, camera)
        const pixel = new Uint8Array(4)
        gl.readPixels(
          gl.drawingBufferWidth >> 1,
          gl.drawingBufferHeight >> 1,
          1,
          1,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          pixel,
        )
        return [
          gl.getError(),
          renderer.info.render.calls,
          pixel[0] > pixel[2] ? 'red' : 'blue',
        ]
      })
    })
    assert.deepEqual(result, [
      [0, 2, 'red'],
      [0, 2, 'blue'],
    ])
    console.log('Successive untextured frames passed')
  } finally {
    await page.close()
  }
}

async function controls(browser, reducedMotion) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    reducedMotion,
  })
  try {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(8500)
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    await page.goto(site + '/')
    await page.locator('.garden-canvas.is-live').waitFor()
    await page.locator('.project-nav a').nth(1).press('Enter')
    await page.waitForURL(/#glite/)
    await page.keyboard.press('Enter')
    await page.waitForURL(/p\/glite/)
    const settle = async () => {
      const slug = new URL(page.url()).pathname.split('/').pop()
      await page
        .locator(
          'dialog[data-project="' +
            slug +
            '"] .project-window-bar:not([data-loading])',
        )
        .waitFor()
      await page
        .locator('#project-heading:focus')
        .waitFor({ state: 'attached' })
      await page.locator('[data-crossing]').waitFor({ state: 'detached' })
    }
    for (const name of ['sperasoft', 'kontur', 'marketdata', 'yandex']) {
      await settle()
      await page
        .locator(
          (name === 'sperasoft' ? '.river-right' : 'article a') +
            '[data-path="' +
            name +
            '"]',
        )
        .first()
        .press('Enter')
      await page.waitForURL(new RegExp('/p/' + name))
    }
    await settle()
    await page.keyboard.press('Escape')
    await page.waitForURL(/#yandex/)
    await page.locator('[data-crossing]').waitFor({ state: 'detached' })
    await page
      .locator('.project-nav a.current[aria-label="Yandex"]:focus')
      .waitFor()
    await page.keyboard.press('ArrowRight')
    await page.waitForURL(/#akts/)

    for (const [path, selector] of [
      ['/play/carving', '#surface[data-ready]'],
      ['/p/sperasoft2019', '.spera-ramp'],
      ['/p/lumiprobe', '.lumi-switch'],
    ]) {
      await page.goto(site + path)
      const game = page.locator(selector)
      await game.focus()
      const handled = await game.evaluate((control) =>
        [
          { key: 'ArrowLeft', altKey: true },
          { key: 'ArrowRight', metaKey: true },
          { key: 'r', ctrlKey: true },
        ].filter(
          (options) =>
            !control.dispatchEvent(
              new KeyboardEvent('keydown', {
                ...options,
                bubbles: true,
                cancelable: true,
              }),
            ),
        ),
      )
      assert.deepEqual(handled, [], selector + ' should preserve browser keys')
    }
    assert.deepEqual(errors, [])
    console.log(
      reducedMotion,
      'project return focus and browser shortcuts passed',
    )
  } finally {
    await page.close()
  }
}

withBrowser(async (browser) => {
  for (const reduced of [false, true]) await firstLight(browser, reduced)
  await missingScripts(browser)
  await progressiveLens(browser)
  await solidFrames(browser)
  for (const slug of ['quantori2024', 'epam2021'])
    await restoreFrame(browser, slug)
  for (const model of ['sitting', 'rock', 'valley']) await retry(browser, model)
  for (const fault of ['model', 'script', 'offline'])
    await slowVisit(browser, fault)
  for (const mode of ['reduce', 'no-preference']) await controls(browser, mode)
})
