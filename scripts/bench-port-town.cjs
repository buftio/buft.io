const { chromium } = require('playwright')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://localhost:8771'
const out = process.argv[3]
const results = {}

function instrument() {
  const stats = (window.transitions = {
    frames: [],
    events: [],
    tasks: [],
    longFrames: [],
  })
  const gl = WebGL2RenderingContext.prototype
  let frame
  for (const name of [
    'drawElements',
    'drawArrays',
    'drawElementsInstanced',
    'drawArraysInstanced',
    'clear',
  ]) {
    const original = gl[name]
    gl[name] = function (...args) {
      if (frame) {
        if (name === 'clear') frame.clears++
        else frame.draws++
      }
      return original.apply(this, args)
    }
  }
  function tick(time) {
    frame = { time, clock: performance.now(), draws: 0, clears: 0 }
    stats.frames.push(frame)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.target.tagName === 'CANVAS' || r.attributeName === 'data-shot')
        stats.events.push({
          time: performance.now(),
          name: r.attributeName,
          value: r.target.getAttribute(r.attributeName),
        })
    }
  }).observe(document, {
    subtree: true,
    attributes: true,
    attributeFilter: ['width', 'height', 'data-shot'],
  })
  for (const type of ['longtask', 'long-animation-frame']) {
    if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const event = { time: entry.startTime, ms: entry.duration }
        if (type === 'longtask') stats.tasks.push(event)
        else
          stats.longFrames.push({
            ...event,
            scripts: entry.scripts
              .filter((s) => s.duration > 7)
              .map((s) => [
                s.sourceFunctionName,
                s.invoker,
                s.duration,
                s.sourceURL?.split('/').pop(),
              ]),
          })
      }
    }).observe({ type })
  }
}

function summary({ frames, events }) {
  const marks = []
  for (const event of events) {
    if (event.mark) marks.push(event)
    else if (event.name === 'data-shot' && marks.length) {
      const after = marks.at(-1).mark
      const mark =
        event.value ||
        (after === 'castle' ? 'cross to blight' : 'return to slide')
      marks.push({ time: event.time, mark })
    }
  }
  return marks.slice(0, -1).map(({ time, mark }, i) => {
    const end = marks[i + 1].time
    const active = frames.filter((f) => f.time >= time && f.time < end)
    const webgl = active.filter((f) => f.draws)
    function gaps(items) {
      return items.slice(1).map((f, i) => Math.round(f.time - items[i].time))
    }
    const r = gaps(active)
    const g = gaps(webgl)
    const rate = (items) => Math.round((items.length * 1000) / (end - time))
    return {
      mark,
      ms: Math.round(end - time),
      rafHz: rate(active),
      drawHz: rate(webgl),
      worstMs: Math.max(0, ...r),
      drawGapMs: Math.max(0, ...g),
      over25: r.filter((t) => t > 25).length,
      over50: r.filter((t) => t > 50).length,
      firstDraw: webgl.length ? Math.round(webgl[0].time - time) : null,
      clearOnly: active.filter((f) => f.clears && !f.draws).length,
    }
  })
}

async function measure(browser, slug) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1.5,
    reducedMotion: 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(instrument)
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  await page.goto(base + '/p/' + slug)
  await page.waitForSelector('.project-window-bar:not([data-loading])')
  await page.waitForSelector('main:not([data-crossing])')
  const wait = (ms) => page.waitForTimeout(ms)
  const mark = (name) =>
    page.evaluate(
      (mark) =>
        window.transitions.events.push({ mark, time: performance.now() }),
      name,
    )
  const click = async (name, selector, ms) => {
    const target = page.locator(selector)
    await target.waitFor()
    await mark(name)
    await target.click()
    await wait(ms)
  }
  const drag = async (name, x, y, dx, dy, steps = 12) => {
    await page.mouse.move(x, y)
    await mark(name)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + dy, { steps })
    await page.mouse.up()
  }
  await wait(750)
  if (slug === 'marketdata2022') {
    await mark('ambient 30')
    await wait(790)
    await click('lift', '.harbor-notes button:nth-child(2)', 930)
    await click('transfer', '.harbor-notes button:nth-child(3)', 920)
    await click('return', '.harbor-notes button:first-child', 1590)
    await drag('orbit', 838, 448, -390, -90, 32)
    await wait(660)
    await click('reset', '.port-controls button:first-of-type', 490)
    await click('expand port', '.port-controls button:last-child', 635)
    await click('shrink port', '.port-controls button:last-child', 650)
  }
  if (slug === 'kontur2017') {
    await mark('lot 25')
    await wait(840)
    await click('stamp', '.k-stamp', 1000)
    await mark('town camera')
    await page.waitForSelector('.k-wallet')
    await wait(2610)
    await mark('inspect')
    await page.mouse.click(165, 576, { button: 'right' })
    await page.waitForSelector('.k-inspect')
    await wait(750)
    await mark('dismiss')
    await page.keyboard.press('Escape')
    await wait(720)
    for (let i = 1; i <= 2; i++) {
      await drag('sale ' + i, 270, 416, 192, -13)
      await wait(566)
      await drag('coin ' + i, 435, 474, 9, 97)
      await wait(270)
    }
    await drag('tax', 268, 619, 176, -48)
    await wait(1350)
    await mark('mint, workshop')
    await page.waitForSelector('.k-tiles', { timeout: 2500 })
    await wait(810)
    await drag('customs', 470, 700, 610, -109)
    await page.waitForSelector('.k-hud .is-open', { timeout: 2000 })
    await wait(1500)
    await mark('gate return')
    await wait(1930)
  }
  if (slug === 'epam2021') {
    await mark('slide idle')
    await wait(950)
    await click('open lens', '.e-scan', 680)
    await mark('scan')
    await page.waitForSelector('.e-war', { timeout: 13000 })
    await wait(350)
    await click('zoom', '[aria-label="Zoom in"]', 700)
    await drag('pan', 570, 376, 190, -75, 24)
    await wait(310)
    await click('fit', '[aria-label="Fit entire slide"]', 810)
    await click('atlas', '.e-atlas', 1180)
    await click('original', '.e-compare', 480)
    await click('restore', '.e-compare', 485)
    await click('next', '[aria-label="Next place"]', 1260)
    await mark('exit atlas')
    await page.keyboard.press('Escape')
    await wait(1150)
    await click('rescan', '.e-scan', 1400)
  }
  await mark('end')
  const report = await page.evaluate(() => window.transitions)
  report.browser = browser.version()
  report.viewport = page.viewportSize()
  report.deviceScaleFactor = await page.evaluate(() => devicePixelRatio)
  results[slug] = report
  if (out) fs.writeFileSync(out, JSON.stringify(results))
  console.log(slug, report.browser, report.viewport, report.deviceScaleFactor)
  console.table(summary(report))
  assert.deepEqual(errors, [])
  await page.close()
}
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    const slugs = process.argv.slice(4)
    for (const slug of slugs.length
      ? slugs
      : ['marketdata2022', 'kontur2017', 'epam2021'])
      await measure(browser, slug)
  } finally {
    await browser.close()
  }
})()
