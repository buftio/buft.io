const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { writeFileSync } = require('node:fs')
const base = process.argv[2] || 'http://localhost:8771'
const width = Number(process.argv[3]) || 1440
const height = width < 700 ? 844 : 900
const dpr = Number(process.argv[4]) || 1
const cpu = Number(process.argv[6] || process.env.CPU) || 1
const results = []

function monitor() {
  const record = (window.probe = {
    frames: [],
    clicks: [],
    resizes: [],
    lost: 0,
    tasks: [],
  })
  let current
  function sample(time) {
    current = { t: time, draws: 0 }
    record.frames.push(current)
    requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
  document.addEventListener(
    'click',
    () => record.clicks.push(performance.now()),
    true,
  )
  document.addEventListener('webglcontextlost', () => record.lost++, true)
  new PerformanceObserver((list) =>
    list.getEntries().forEach((entry) => {
      record.tasks.push([entry.startTime, entry.duration])
    }),
  ).observe({ type: 'longtask' })
  const proto = WebGL2RenderingContext.prototype
  const wrapped = new WeakSet()
  for (const method of [
    'drawArrays',
    'drawElements',
    'drawArraysInstanced',
    'drawElementsInstanced',
  ]) {
    const draw = proto[method]
    proto[method] = function (...args) {
      if (!wrapped.has(this) && this.canvas.closest?.('dialog')) {
        wrapped.add(this)
        const canvas = this.canvas
        new MutationObserver(() =>
          record.resizes.push([performance.now(), canvas.width, canvas.height]),
        ).observe(canvas, {
          attributes: true,
          attributeFilter: ['width', 'height'],
        })
      }
      if (current && wrapped.has(this)) current.draws++
      return draw.apply(this, args)
    }
  }
}

function stats(frames) {
  const gaps = frames
    .slice(1)
    .map(({ t }, i) => t - frames[i].t)
    .sort((a, b) => a - b)
  const length = frames.length
  const ms = length > 1 ? frames[length - 1].t - frames[0].t : 0
  return {
    length,
    ms: Math.round(ms),
    fps: ms ? Math.round((1000 * (length - 1)) / ms) : 0,
    p95: Math.round(gaps[Math.floor(gaps.length * 0.95)] || 0),
    max: Math.round(gaps.at(-1) || 0),
  }
}

async function run(browser) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    hasTouch: width < 700,
    isMobile: width < 700,
    reducedMotion: 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(monitor)
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  page.setDefaultTimeout(11000)
  const at = (s) => page.locator(s)
  const click = (s, i = 0) =>
    width < 700 ? at(s).nth(i).tap() : at(s).nth(i).click()
  const wait = (ms) => page.waitForTimeout(ms)
  const cdp = await page.context().newCDPSession(page)
  const throttle = (rate) =>
    cdp.send('Emulation.setCPUThrottlingRate', { rate })
  const open = async (slug) => {
    if (cpu > 1) await throttle(1)
    await page.goto(base + '/p/' + slug)
    await at('dialog .project-window-bar:not([data-loading])').waitFor()
    await at('dialog canvas').first().waitFor()
    await wait(550)
    if (cpu > 1) await throttle(cpu)
  }
  const measure = async (name, ms, selector, delay = 0, onset = null) => {
    const start = await page.evaluate(() => performance.now())
    if (selector) await click(selector)
    const from =
      onset ??
      (selector ? await page.evaluate(() => window.probe.clicks.at(-1)) : start)
    await wait(
      Math.max(
        0,
        ms + delay + from - (await page.evaluate(() => performance.now())),
      ),
    )
    const { frames, lost, tasks, resizes, size } = await page.evaluate(
      ([a, b]) => {
        const { frames, lost, tasks, resizes } = window.probe
        const canvas = document.querySelector('dialog canvas')
        return {
          frames: frames.filter((f) => f.t >= a && f.t < b),
          lost,
          tasks: tasks.filter(([t]) => t >= a && t < b),
          resizes: resizes.filter(([t]) => t >= a && t < b),
          size: [canvas.width, canvas.height],
        }
      },
      [from + delay, from + delay + ms],
    )
    const active = frames.filter((f) => f.draws)
    const raf = stats(frames),
      webgl = stats(active)
    const first = active.length ? Math.round(active[0].t - from - delay) : null
    const calls = Math.round(
      active.reduce((n, f) => n + f.draws, 0) / (active.length || 1),
    )
    const row = {
      name,
      ms,
      size,
      raf,
      webgl,
      first,
      calls,
      lost,
      tasks,
      resizes,
    }
    results.push(row)
    assert.equal(lost, 0, 'WebGL context lost during ' + name)
    console.log(
      name,
      size.join('x'),
      'rAF',
      raf.fps,
      'Hz, p95/max ms',
      raf.p95 + '/' + raf.max,
      'GL',
      webgl.length,
      'frames',
      webgl.fps,
      'Hz over',
      webgl.ms,
      'ms, p95/max ms',
      webgl.p95 + '/' + webgl.max,
      'calls/frame',
      calls,
      'first ms',
      first,
      'resizes',
      resizes.length,
      'lost',
      lost,
    )
    return from
  }
  await open('yandex2023')
  await measure('office.arrival', 2650, '.hiring-brief .hiring-next')
  await at('.hiring-file').waitFor()
  await measure('office.idle', 450)
  await measure('office.reject', 1180, '.hiring-stamp.is-reject')
  await measure('office.next', 800, '.hiring-receipt .hiring-next')
  await measure('office.skip', 420, '.hiring-skip')
  await measure('office.interview', 660, '.hiring-question')
  await click('.hiring-stamp.is-reject')
  await click('.hiring-receipt .hiring-next')
  await click('.hiring-skip')
  for (let i = 0; i < 3; i++) await click('.hiring-question', i)
  await at('#hiring-salary').press('ArrowRight')
  await at('#hiring-salary').press('ArrowRight')
  await click('.hiring-offer button')
  await measure('office.hire', 1240, '.hiring-stamp.is-hire')
  await open('lumiprobe')
  await measure('lab.board', 670, '.lumi-board-primary')
  await at('.lumi-atom:enabled').first().waitFor()
  await wait(240)
  await measure('lab.idle', 450)
  const solved = await measure('lab.stopper', 630, '.lumi-dish.is-carbon')
  await measure('lab.return', 655, null, 700, solved)
  await at('.lumi-board-primary:enabled').waitFor()
  await measure('lab.next', 665, '.lumi-board-primary')
  await at('.lumi-atom:enabled').first().waitFor()
  await measure('lab.new-bead', 245, '.lumi-dish.is-carbon')
  await open('sperasoft2019')
  await measure('pitch.reveal', 850, '.spera-to-match')
  await at('.spera-world[data-floodlights]').waitFor()
  await measure('pitch.idle', 450)
  await measure('pitch.fan', 1100, '[data-fan="4"]')
  await measure('pitch.kickoff', 2000, '.spera-match button', 470)
  await click('.spera-match button')
  await wait(220)
  await measure('pitch.pause', 450)
  await measure('pitch.resume', 1400, '.spera-match button')
  if (process.env.FULL_MATCH) {
    await page.waitForFunction(
      () => document.querySelector('.spera-score')?.textContent !== '00',
      null,
      { timeout: 75000 },
    )
    await measure('pitch.goal', 1100)
    await at('.spera-match button[aria-label="Play again"]').waitFor({
      timeout: 90000,
    })
    await measure('pitch.replay', 1100, '.spera-match button', 470)
  }
  assert.deepEqual(errors, [])
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    await run(browser)
  } finally {
    await browser.close()
    if (process.argv[5])
      writeFileSync(
        process.argv[5],
        JSON.stringify({ base, width, height, dpr, cpu, results }, null, 2),
      )
  }
})()
