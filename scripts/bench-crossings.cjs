const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { projects } = require('../src/lib/projects.ts')
const { assertLiveStory, storyLoop, storyDoor } = require('./live-story.cjs')
const site = process.argv[2] || 'http://localhost:8771'

const route = process.argv[3] || 'tour'
const phone = process.argv[4] === 'phone'
assert(['tour', 'reverse', 'lake', 'paths', 'river'].includes(route))

function instrument() {
  const stats = (window.travelStats = { frames: [], stages: [] })
  const gl = WebGL2RenderingContext.prototype
  let draws = 0
  for (const name of [
    'drawElements',
    'drawArrays',
    'drawElementsInstanced',
    'drawArraysInstanced',
  ]) {
    const draw = gl[name]
    gl[name] = function (...args) {
      draws++
      return draw.apply(this, args)
    }
  }

  // Count animation frames containing WebGL work separately from browser
  // frames. An idle scene can be scaled by the compositor without redrawing.
  function frame(time) {
    stats.frames.push({ time, draws })
    draws = 0
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  const observer = new MutationObserver(() => {
    const root = document.querySelector('main')
    if (!root) return
    const scene = root.dataset.crossing ? root.dataset.scene || 'swap' : 'idle'
    if (scene !== stats.stages.at(-1)?.scene)
      stats.stages.push({ time: performance.now(), scene })
  })
  observer.observe(document, {
    subtree: true,
    attributes: true,
    attributeFilter: ['data-crossing', 'data-scene'],
  })
}

function sample({ frames, stages }) {
  const [from, swap, to, end] = stages
  assert.equal(swap?.scene, 'swap')
  assert.equal(end?.scene, 'idle')
  function camera(start, stop) {
    if (!['lake', 'glite', 'quantori', 'marketdata'].includes(start.scene))
      return
    const renders = frames.filter(
      (f) => f.time >= start.time && f.time < stop.time && f.draws,
    )
    return Math.round((renders.length * 1000) / (stop.time - start.time))
  }
  const gapsDuring = (start, stop) => {
    const times = frames.filter(
      (f) => f.time >= start.time && f.time < stop.time,
    )
    return Math.round(
      Math.max(0, ...times.slice(1).map((f, i) => f.time - times[i].time)),
    )
  }
  const active = frames.filter((f) => f.time >= from.time && f.time < end.time)
  const gaps = active.slice(1).map((f, i) => f.time - active[i].time)
  const settled = frames
    .filter((f) => f.time > end.time && f.draws)
    .map((f) => f.draws)
    .sort((a, b) => a - b)
  return {
    origin: from.scene,
    destination: to.scene,
    browserHz: Math.round((active.length * 1000) / (end.time - from.time)),
    settledDraws: settled[Math.floor(settled.length / 2)],
    departureHz: camera(from, swap),
    arrivalHz: camera(to, end),
    outGap: gapsDuring(from, swap),
    inGap: gapsDuring(to, end),
    swapMs: Math.round(to.time - swap.time),
    worstGapMs: Math.round(Math.max(0, ...gaps)),
    over25ms: gaps.filter((g) => g > 25).length,
    totalMs: Math.round(end.time - from.time),
  }
}

async function measure(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(instrument)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  async function styleTime() {
    const { metrics } = await cdp.send('Performance.getMetrics')
    return metrics.find((m) => m.name === 'RecalcStyleDuration').value
  }
  const waterfront = route === 'river'
  const paths = route === 'paths' || waterfront
  const order = paths
    ? storyLoop.map((id) => projects.find((p) => p.id === id))
    : route === 'reverse'
      ? projects.toReversed()
      : projects
  await page.goto(site + '/#' + order[0].slug)
  await page.waitForSelector('.garden-canvas.is-live')
  await page.waitForTimeout(1250)
  const count = (await page.locator('.project-nav a').count()) - 1
  assert.equal(count, projects.length)
  const results = []
  const enter = 'a.enter-button',
    leave = '.lake-link'
  const itinerary = order
    .slice(1)
    .map((p) =>
      paths
        ? storyDoor(p.id, waterfront)
        : '.dialog-nav button[aria-label="' + p.name + '"]',
    )
  const path =
    route === 'lake'
      ? Array(count).fill([enter, leave]).flat()
      : [enter, ...itinerary, leave]
  for (const [i, control] of path.entries()) {
    if (route === 'lake' && i > 0 && i % 2 === 0) {
      await page
        .locator('.project-nav a')
        .nth(i / 2 + 1)
        .click()
      await page.waitForTimeout(780)
    }
    if (paths) {
      const passage = page.locator(control).first()
      await passage.waitFor()
      // Sample the actual waterfront, including a live boat if present.
      // Clicking a link below the fold skips its scene and zooms into a void.
      await passage.scrollIntoViewIfNeeded()
      if (waterfront && control !== enter && control !== leave)
        await page.locator('.river[data-live] canvas').waitFor()
      await page.waitForTimeout(350)
    }
    const before = await styleTime()
    await page.evaluate((selector) => {
      window.travelStats.stages = []
      window.travelStats.frames = []
      document.querySelector(selector).closest('a,button').click()
    }, control)
    await page.waitForFunction(
      () => window.travelStats.stages.at(-1)?.scene === 'idle',
    )
    const styleMs = Math.round(1000 * ((await styleTime()) - before))
    await page.waitForTimeout(380)
    const stats = await page.evaluate(() => window.travelStats)
    const result = { ...sample(stats), styleMs }
    results.push(result)
    const destination = route === 'lake' ? i / 2 : i
    if (control === leave)
      assert.equal(await page.locator('.garden-canvas.is-live').count(), 1)
    else await assertLiveStory(page, order[destination])
    assert.equal(
      result.destination,
      control === leave ? 'lake' : order[destination].id,
    )
  }
  assert.deepEqual(errors, [])
  if (process.env.JSON_OUTPUT) console.log(JSON.stringify(results))
  else console.table(results)
}

;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  })
  try {
    await measure(
      await browser.newPage({
        viewport: phone
          ? { width: 390, height: 844 }
          : { width: 1440, height: 900 },
        isMobile: phone,
        hasTouch: phone,
        deviceScaleFactor: 1.5,
        reducedMotion: 'no-preference',
      }),
    )
  } finally {
    await browser.close()
  }
})()
