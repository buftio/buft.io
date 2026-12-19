// node scripts/check-voyages.cjs http://127.0.0.1:3262
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { projects } = require('../src/lib/projects.ts')
const { assertLiveStory } = require('./live-story.cjs')

const site = process.argv[2] || 'http://localhost:8771'
const mill = projects.find((project) => project.id === 'akts')
const cafe = projects.find((project) => project.id === 'glite')
const lab = projects.find((project) => project.id === 'lumiprobe')

// A successful URL change alone cannot distinguish sailing from a fallback.
// Sample the actual canvas and the hinges on the live room in the same frame.
function instrument() {
  const scenes = []
  let lake
  const gl = WebGL2RenderingContext.prototype
  const link = gl.linkProgram
  gl.linkProgram = function (program) {
    if (this.canvas === lake && document.querySelector('main[data-launch]'))
      window.bloom.links++
    return link.call(this, program)
  }
  window.__THREE_DEVTOOLS__ = new EventTarget()
  window.__THREE_DEVTOOLS__.addEventListener('observe', ({ detail }) => {
    if (detail.isScene) scenes.push(detail)
  })
  window.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('.enter-button')) {
        const zoom = (window.flight = [])
        const sizes = (window.shelfBottle = [])
        lake = document.querySelector('.garden-canvas canvas')
        const bloom = (window.bloom = { shared: true, opened: 0, links: 0 })
        function watch() {
          const root = document.querySelector('main[data-launch]')
          if (!root) return
          if (root.querySelector('dialog')) {
            const flower = root.querySelector('dialog > .crossing canvas')
            if (flower) {
              bloom.shared &&= flower === lake
              bloom.opened++
            }
            if (root.hasAttribute('data-assembling') && !window.flask) {
              const label = root.querySelector('.lumi-label:first-child')
              if (label) {
                const r = label.getBoundingClientRect()
                window.flask = [
                  (r.left + r.width / 2) / innerWidth,
                  (r.top + r.height / 2) / innerHeight,
                ]
              }
            }
            for (const scene of scenes) {
              const view = scene.__r3f?.root.getState()
              if (view?.gl.domElement.closest('.garden-canvas'))
                zoom.push(view.camera.zoom)
              if (flower && root.dataset.match === 'lumiprobe') {
                const bottle = scene.getObjectByName('shelf-bottle-0')
                if (bottle) sizes.push(bottle.scale.x)
              }
            }
          }
          requestAnimationFrame(watch)
        }
        requestAnimationFrame(watch)
      }
      const river = e.target.closest('.river')
      if (!river) return
      const original = river.querySelector('canvas')
      const trip = (window.trip = {
        moving: 0,
        shared: true,
        angles: [],
        floated: false,
      })
      function record() {
        const main = document.querySelector('main[data-shore]')
        if (!main || window.trip !== trip) return
        trip.moving++
        trip.shared &&= main.querySelector('.crossing canvas') === original
        if (main.hasAttribute('data-assembling')) {
          for (const scene of scenes) {
            const chair = scene.getObjectByName('StoolA')
            if (!chair || !scene.__r3f) continue
            const guest = scene.getObjectByName('Learner')
            if (guest.position.distanceTo(chair.position) > 0.001)
              trip.floated = true
            trip.angles.push(
              scene.getObjectByName('SideWall').parent.rotation.z,
            )
          }
        }
        requestAnimationFrame(record)
      }
      requestAnimationFrame(record)
    },
    true,
  )
}

async function test(browser, phone) {
  const page = await browser.newPage({
    viewport: phone
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.addInitScript(instrument)
  page.setDefaultTimeout(12000)
  const boarding = page.locator('main[data-shore] .crossing canvas')
  const right = page.locator('.river-right')
  const tug = right.locator('.river-ferry')
  const tap = (el) => (phone ? el.tap() : el.click())
  async function land(project) {
    await page
      .locator(
        'main:not([data-crossing]) dialog[data-project="' +
          project.slug +
          '"] .project-window-bar:not([data-loading])',
      )
      .waitFor()
    await assertLiveStory(page, project)
    assert.equal(
      await page
        .locator(
          'main[data-assembling],main[data-launch],main[data-shore],.crossing canvas',
        )
        .count(),
      0,
    )
  }
  async function shore() {
    await page
      .locator('.project-dialog')
      .evaluate((el) =>
        el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }),
      )
    await page.locator('.river[data-live] canvas').waitFor()
  }
  try {
    await page.goto(site + '/#' + cafe.slug)
    await page.locator('.garden-canvas.is-live').waitFor()
    await tap(page.locator('a.enter-button'))
    await land(cafe)
    const { zoom, bloom } = await page.evaluate(() => ({
      zoom: window.flight,
      bloom: window.bloom,
    }))
    assert(bloom.shared && bloom.opened >= 3, 'The flower left the lake canvas')
    assert.equal(bloom.links, 0, 'A lake shader linked during the crossing')
    assert(
      zoom.some((z) => z > 1.05) && Math.max(...zoom) > Math.min(...zoom),
      'The garden camera froze while the café loaded',
    )

    // The sample molecule has no selected puzzle. Keep the lake's purple
    // bottle in view even while the rest of the shelf is sliding in.
    await page.goto(site + '/#' + lab.slug)
    await page.locator('.garden-canvas.is-live').waitFor()
    await tap(page.locator('a.enter-button'))
    await land(lab)
    const flask = await page.evaluate(() => window.flask)
    assert(
      flask?.every((p) => Math.abs(p - 0.5) < 0.2),
      'Lost the purple bottle on arrival at the bench: ' + flask,
    )
    const sizes = await page.evaluate(() => window.shelfBottle)
    assert(
      sizes.some((s) => s < 0.1) && sizes.at(-1) === 1,
      'The shelf bottle should grow into the place of the flower’s flask',
    )

    await page.goto(site + '/#' + mill.slug)
    await page.locator('.garden-canvas.is-live').waitFor()
    await tap(page.locator('a.enter-button'))
    await page
      .locator('main[data-launch][data-assembling] .crossing canvas')
      .waitFor()
    await page.keyboard.press('Escape')
    await page
      .locator('main:not([data-crossing]) .garden-canvas.is-live canvas')
      .waitFor()
    assert.equal(
      await page.locator('dialog, .crossing canvas, main[data-launch]').count(),
      0,
    )

    await page.goto(site + '/p/' + mill.slug)
    await land(mill)
    await shore()
    if (phone) await tap(tug)
    else await right.press('Enter')
    await land(cafe)
    assert.equal(new URL(page.url()).hash, '#cafe')
    const { moving, shared, angles, floated } = await page.evaluate(
      () => window.trip,
    )
    assert(shared && moving >= 3, 'The original river must cross the page')
    assert(
      angles.some((r) => r > 0.7) &&
        angles.some((r) => r > 0.05 && r < 0.7) &&
        Math.abs(angles.at(-1)) < 0.04,
      'Café wall did not unfold',
    )
    assert(!floated, 'Guest separated from stool')
    await shore()
    await tap(page.locator('.river-left .river-houses'))
    await land(mill)
    assert(
      await page.evaluate(() => trip.shared && trip.moving >= 3),
      'Upstream crossing skipped',
    )
    await page.goBack()
    await land(cafe)
    await page.goForward()
    await land(mill)

    // Losing either renderer must leave the destination usable.
    await shore()
    await tap(tug)
    await boarding.evaluate((c) =>
      c.getContext('webgl2').getExtension('WEBGL_lose_context')?.loseContext(),
    )
    await land(cafe)
    await shore()
    await page
      .locator('.river canvas')
      .evaluate((c) =>
        c
          .getContext('webgl2')
          .getExtension('WEBGL_lose_context')
          ?.loseContext(),
      )
    await page.locator('.river:not([data-live])').waitFor()
    await tap(page.locator('.river-left .river-houses'))
    await land(mill)
    assert.equal(await page.evaluate(() => trip.moving), 0)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await shore()
    await tap(tug)
    await land(cafe)
    assert.equal(await page.evaluate(() => trip.moving), 0)

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    for (const stage of ['leaving', 'arriving']) {
      await page.goto(site + '/p/' + mill.slug)
      await land(mill)
      await shore()
      await tap(tug)
      if (stage === 'arriving')
        await page.waitForFunction(
          () => !!document.querySelector('main[data-shore][data-assembling]'),
        )
      else await boarding.waitFor()
      await page.keyboard.press('Escape')
      await page
        .locator('main:not([data-crossing]) .garden-canvas.is-live')
        .waitFor()
      assert.equal(
        await page.locator('dialog,.crossing canvas,main[data-shore]').count(),
        0,
      )
    }
    assert.deepEqual(errors, [])
    console.log(
      phone ? 'Phone touch' : 'Desktop keyboard',
      'passed lake flight, live crossings, room motion, history, context loss, reduced motion and Escape',
    )
  } finally {
    await page.close()
  }
}

;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  })
  try {
    await test(browser, false)
    await test(browser, true)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
