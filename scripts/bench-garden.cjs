const { chromium } = require('playwright')
const assert = require('node:assert/strict')

const site = process.argv[2] || 'http://localhost:8771'

function instrument() {
  const stats = (window.gardenStats = { frames: [], lcp: 0, ready: 0 })
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries())
      stats.lcp = Math.round(entry.startTime)
  }).observe({ type: 'largest-contentful-paint', buffered: true })
  const observer = new MutationObserver(() => {
    if (!document.querySelector('.garden-canvas.is-live')) return
    stats.ready = Math.round(performance.now())
    observer.disconnect()
  })
  observer.observe(document, {
    attributes: true,
    subtree: true,
    childList: true,
  })

  const gl = WebGL2RenderingContext.prototype
  let draws = 0,
    triangles = 0
  for (const [method, count, instances] of [
    ['drawElements', 1],
    ['drawArrays', 2],
    ['drawElementsInstanced', 1, 4],
    ['drawArraysInstanced', 2, 3],
  ]) {
    const draw = gl[method]
    gl[method] = function (...args) {
      draws++
      if (args[0] === this.TRIANGLES)
        triangles += (args[count] * (instances ? args[instances] : 1)) / 3
      return draw.apply(this, args)
    }
  }
  const frame = (t) => {
    if (draws) stats.frames.push({ t, draws, triangles })
    triangles = draws = 0
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}

async function sample(browser) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1.5,
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 60,
    downloadThroughput: 10_000_000 / 8,
    uploadThroughput: 3_000_000 / 8,
  })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await page.addInitScript(instrument)
  await page.goto(site, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.gardenStats.ready > 0)
  await page.waitForTimeout(1250)
  const measures = await page.evaluate(() => {
    const { lcp, ready, frames } = window.gardenStats
    const { draws, triangles } = frames.at(-1)
    const bytes = performance
      .getEntriesByType('resource')
      .reduce((sum, r) => sum + r.transferSize, 0)
    return {
      lcpMs: lcp,
      sceneMs: ready,
      resourcesKiB: Math.round(bytes / 1024),
      draws,
      triangles,
    }
  })
  await cdp.send('Performance.enable')
  const scriptTime = async () =>
    (await cdp.send('Performance.getMetrics')).metrics.find(
      (m) => m.name === 'ScriptDuration',
    ).value
  const before = await scriptTime()
  await page.evaluate(() => {
    window.gardenStats.frames = []
    const links = document.querySelectorAll('.project-nav a')
    ;[4, 7, 1, 5, 8, 0].forEach((i, n) =>
      setTimeout(() => links[i].click(), 480 * n),
    )
  })
  await page.waitForTimeout(3200)
  const scriptMs = Math.round(1000 * ((await scriptTime()) - before))
  const motion = await page.evaluate(() => {
    const { frames } = window.gardenStats
    const intervals = frames
      .slice(1)
      .map((f, i) => f.t - frames[i].t)
      .sort((a, b) => a - b)
    return {
      fps: Math.round(
        (1000 * (frames.length - 1)) / (frames.at(-1).t - frames[0].t),
      ),
      p95Ms: Number(intervals[Math.floor(intervals.length * 0.95)].toFixed(1)),
      canvasWidth: document.querySelector('.garden-canvas canvas').width,
    }
  })
  assert.deepEqual(errors, [])
  await page.close()
  return { ...measures, scriptMs, ...motion }
}

async function lakeMotion(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.addInitScript(instrument)
  await page.goto(site)
  await page.waitForSelector('.garden-canvas.is-live')
  await page.mouse.move(800, 671)
  await page.waitForTimeout(2400)
  const fps = () =>
    page.evaluate(async () => {
      const { frames } = window.gardenStats
      const before = frames.length
      const start = performance.now()
      await new Promise((resolve) => setTimeout(resolve, 900))
      return Math.round(
        (1000 * (frames.length - before)) / (performance.now() - start),
      )
    })
  const idle = await fps()
  await page.mouse.click(800, 671)
  const ripple = await fps()
  await page.waitForTimeout(1600)
  await page.getByLabel('Night view').evaluate((button) => button.click())
  const nightTransition = await fps()
  await page.waitForTimeout(1600)
  const moonlight = await fps()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(700)
  const reduced = await fps()
  await page.close()
  return { idle, ripple, nightTransition, moonlight, reduced }
}

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  })
  try {
    const samples = []
    for (let i = 0; i < 3; i++) samples.push(await sample(browser))
    const median = Object.fromEntries(
      Object.keys(samples[0]).map((key) => [
        key,
        samples.map((s) => s[key]).sort((a, b) => a - b)[1],
      ]),
    )
    console.table({ ...samples, median })
    console.table({ fps: await lakeMotion(browser) })
  } finally {
    await browser.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
