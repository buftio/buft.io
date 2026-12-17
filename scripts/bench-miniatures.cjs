const { chromium } = require('playwright')
const { writeFileSync } = require('node:fs')
const assert = require('node:assert/strict')

const [base = 'http://localhost:8771', story = 'glite', scale = '1', output] =
  process.argv.slice(2)
const deviceScaleFactor = Number(scale)
const cpu = Number(process.env.CPU || 1)
const touch = story === 'carving-phone'
const viewport = touch
  ? { width: 390, height: 844 }
  : { width: 1440, height: 900 }

function sample() {
  const trace = (window.pacing = {
    frames: [],
    tasks: [],
    delays: [],
    marks: [],
  })
  for (const [type, key] of [
    ['longtask', 'tasks'],
    ['long-animation-frame', 'delays'],
  ]) {
    if (PerformanceObserver.supportedEntryTypes.includes(type))
      new PerformanceObserver((list) => {
        for (const item of list.getEntries())
          trace[key].push({
            start: item.startTime,
            ms: item.duration,
            renderStart: item.renderStart,
            scripts: item.scripts?.map((script) => ({
              start: script.startTime,
              ms: script.duration,
              invoker: script.invoker,
              layout: script.forcedStyleAndLayoutDuration,
            })),
          })
      }).observe({ type })
  }
  const gl = WebGL2RenderingContext.prototype
  let frame
  const tick = (timestamp) => {
    frame = {
      timestamp,
      at: performance.now(),
      draws: 0,
      triangles: 0,
      programs: 0,
      uploads: 0,
    }
    trace.frames.push(frame)
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  const methods = [
    'drawElements',
    'drawArrays',
    'drawElementsInstanced',
    'drawArraysInstanced',
  ]
  for (const [i, key] of methods.entries()) {
    const draw = gl[key]
    gl[key] = function (...args) {
      if (frame) {
        if (!frame.draws++) frame.firstDraw = performance.now()
        if (args[0] === this.TRIANGLES)
          frame.triangles +=
            (args[1 + (i % 2)] * (i >= 2 ? args[4 - (i % 2)] : 1)) / 3
      }
      return draw.apply(this, args)
    }
  }
  for (const [name, key] of [
    ['linkProgram', 'programs'],
    ['bufferData', 'uploads'],
  ]) {
    const method = gl[name]
    gl[name] = function (...args) {
      if (frame) frame[key]++
      return method.apply(this, args)
    }
  }
}

const round = (x) => Math.round(x * 10) / 10
function gaps(values) {
  const diffs = values
    .slice(1)
    .map((t, i) => t - values[i])
    .sort((a, b) => a - b)
  const at = (f) => round(diffs[Math.floor((diffs.length - 1) * f)] || 0)
  return {
    hz: round((diffs.length * 1000) / (values.at(-1) - values[0])) || 0,
    p95: at(0.95),
    max: at(1),
    over50: diffs.filter((x) => x > 50.5).length,
  }
}
function summarize(trace) {
  return trace.marks.slice(0, -1).map(({ name, at }, i) => {
    const end = trace.marks[i + 1].at
    const frames = trace.frames.filter((f) => f.at >= at && f.at < end)
    const renders = frames.filter((f) => f.draws)
    const prior = trace.frames.findLast((f) => f.at < at)
    const before = trace.frames.findLast((f) => f.at < at && f.draws)
    const raf = gaps([prior, ...frames].filter(Boolean).map((f) => f.at))
    const webgl = gaps(
      [before, ...renders].filter(Boolean).map((f) => f.firstDraw),
    )
    const tasks = trace.tasks.filter((t) => t.start >= at && t.start < end)
    const draws = renders.map((f) => f.draws)
    return {
      name,
      ms: round(end - at),
      rafHz: raf.hz,
      rafP95: raf.p95,
      rafMax: raf.max,
      raf50: raf.over50,
      drawHz: webgl.hz,
      drawP95: webgl.p95,
      drawMax: webgl.max,
      draw50: webgl.over50,
      peak: Math.max(0, ...draws),
      programs: frames.reduce((n, f) => n + f.programs, 0),
      uploads: frames.reduce((n, f) => n + f.uploads, 0),
      tasks: tasks.length,
      taskMax: round(Math.max(0, ...tasks.map((t) => t.ms))),
    }
  })
}

async function glite({ page, section, button }) {
  const correction = page.locator('.glite-correction')
  const turn = () => correction.click()
  const lamp = () => page.locator('.glite-scene-controls button').last().click()
  await section('desert idle', 1100)
  await section('desert to cafe', 1100, turn)
  await section('strawberry toss', 2140)
  await section('cafe idle', 950)
  await section('lamp off', 850, lamp)
  await section('cafe to desert', 1100, turn)
  await section('lamp on', 850, lamp)
  await section('sun to cafe', 1100, () => page.mouse.click(945, 260))
  await page.locator('.glite-story:not(.is-desert)').waitFor()
  await section('plate to desert', 1100, () => page.mouse.click(935, 490))
  await page.locator('.glite-story.is-desert').waitFor()
  await section('repeat cafe', 1100, turn)
  await section('pan', 300, async () => {
    for (let i = 0; i < 30; i++) {
      await page.mouse.move(482 + i * 28, 400 + Math.sin(i * 0.38) * 230)
      await page.waitForTimeout(14)
    }
  })
  await section('dictionary', 960, () => button('Open dictionary').click())
  await section('quiz', 480, async () => {
    await page.locator('.quiz-choices button').first().click()
    await button('Next idiom question').click()
  })
}
async function quantori({ page, section, button }) {
  const get = (selector) => page.locator(selector)
  const right = button('Turn right')
  await section('dock idle', 880)
  await section('hint', 950, () => get('.q-agent button').click())
  await section('rotate', 450, () => right.click())
  await section('bind', 0, async () => {
    await right.click()
    await get('.q-turns').getByText('2 / 3').waitFor()
  })
  await section('keyboard', 0, async () => {
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft')
    await get('.q-turns').getByText('3 / 3').waitFor()
  })
  await section('drag and bind', 0, async () => {
    await page.mouse.move(645, 410)
    await page.mouse.down()
    await page.mouse.move(818, 410, { steps: 12 })
    await page.mouse.up()
    await get('.is-grail').waitFor()
  })
  await section('grail', 0, () => get('.q-jigsaw').waitFor())
  await section('research', 1430)
  await section('pig', 680, () => page.mouse.click(1205, 630))
  await section('jigsaw', 0, async () => {
    const piece = get('.q-piece').first(),
      box = await piece.boundingBox(),
      board = await get('.q-board').boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(
      board.x + board.width / 6,
      board.y + board.height / 4,
      { steps: 18 },
    )
    await page.mouse.up()
    await get('.q-piece.is-locked').waitFor()
    for (let i = 1; i < 6; i++) {
      await get('.q-piece').nth(i).press('Enter')
      if (i >= 3) await page.keyboard.press('ArrowDown')
      for (let col = 0; col < i % 3; col++)
        await page.keyboard.press('ArrowRight')
      await page.keyboard.press('Enter')
    }
    await get('.q-jigsaw.is-solved').waitFor()
  })
  await section('solved', 1200)
  await section('flight', 0, async () => {
    await get('.q-send').click()
    await get('.q-stage.is-ready').waitFor({ timeout: 6000 })
  })
  await section('patient', 920)
  await section('play', 0, async () => {
    await button('Start').click()
    await page.mouse.move(760, 320)
    await page.mouse.down()
    await page.waitForTimeout(1820)
    await page.mouse.up()
    await get('.q-stage.is-lost').waitFor({ timeout: 26000 })
  })
  await section('lost', 850)
  await section('reset', 1000, () => button('Back to the lab').click())
  await page.locator('.q-turns').getByText('1 / 3').waitFor()
}

async function akts({ page, section, button }) {
  const get = (selector) => page.locator(selector)
  const follow = button('Follow my carpet')
  await section('mill idle', 880)
  await section('design', 200, async () => {
    await get('.rug-palettes button').nth(1).click()
    await get('.rug-patterns button').nth(2).click()
    await get('.draw-toggle').click()
    const grid = await get('.rug-drawing').boundingBox()
    await page.mouse.move(grid.x + 9, grid.y + 12)
    await page.mouse.down()
    await page.mouse.move(
      grid.x + grid.width * 0.6,
      grid.y + grid.height * 0.9,
      { steps: 25 },
    )
    await page.mouse.up()
    await get('.draw-toggle').click()
  })
  const until = (text) =>
    get('.workshop-status').getByText(text).waitFor({ timeout: 12000 })
  await section('weaving', 0, async () => {
    await get('.make-carpet-button').click()
    if ((await follow.getAttribute('aria-pressed')) !== 'true')
      await follow.click()
    await until('Truck to the warehouse')
  })
  for (const [name, next] of [
    ['truck', 'Invoice checked'],
    ['invoice', 'Express carpet flight'],
    ['delivery', 'A customer found'],
    ['shop', 'On the way home'],
    ['home', 'At the door'],
    ['arrival', 'Flying to the party'],
  ]) {
    await section(name, 0, () => until(next))
  }
  await section('terrace', 0, async () => {
    await get('.workshop-status').waitFor({ state: 'hidden' })
    await get('dialog').evaluate((d) => (d.scrollTop = d.scrollHeight))
  })
  const guest = get('.party-hit').first()
  await section('party idle', 790)
  await section('take off', 1050, () => guest.press('Enter'))
  await section('land', 1050, () => guest.press('Space'))
  assert.equal(await guest.getAttribute('aria-pressed'), 'false')
}

async function carving({ page, section }) {
  const { bench } = require('./carve-stone.cjs')
  const { stroke, tap, turn, square, shape, cut } = await bench(page, touch)
  const path = (n, point) =>
    Array.from({ length: n }, (_, i) => point(i / (n - 1)))
  await section('workbench idle', 900)
  await section('engrave', 250, () =>
    stroke(path(66, (t) => [-1.42 + 2.77 * t, 0.72 * Math.sin(t * 7.8)])),
  )
  await section('turn', 260, async () => {
    await turn()
    await stroke(
      path(62, (t) => [1.67 * Math.sin(t * 6.28), 1.35 * Math.cos(t * 6.28)]),
    )
    await turn()
  })
  await section('align', 530, square)
  await section('shape', 220, async () => {
    await shape()
    await stroke(
      path(75, (t) => [1.07 * Math.sin(t * 11), 1.08 * Math.cos(t * 11)]),
    )
  })
  await section('split', 690, async () => {
    await cut()
    await stroke(path(39, (t) => [-1.73 + t * 3.87, -1.24 - 0.12 * t]))
  })
  await section('undo', 380, () => tap('#undo'))
  await section('redo', 380, () => tap('#redo'))
  await section('reset', 560, () => tap('#reset'))
  await section('workbench settled', 1130)
}
async function main() {
  const scenarios = {
    glite: ['glite2025', glite],
    quantori: ['quantori2024', quantori],
    akts: ['akts2022', akts],
    carving: ['', carving],
    'carving-phone': ['', carving],
  }
  const [slug, run] = scenarios[story]
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({
      viewport,
      deviceScaleFactor,
      hasTouch: touch,
      isMobile: touch,
    })
    if (cpu > 1) {
      const session = await page.context().newCDPSession(page)
      await session.send('Emulation.setCPUThrottlingRate', { rate: cpu })
    }
    page.setDefaultTimeout(7000)
    await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(sample)
    await page.goto(base + (slug ? '/p/' + slug : '/play/carving'))
    await page
      .locator(
        slug
          ? '.project-window-bar:not([data-loading])'
          : '#surface[data-ready]',
      )
      .waitFor()
    await page.waitForTimeout(750)
    const mark = (name) =>
      page.evaluate((name) => {
        window.pacing.marks.push({ name, at: performance.now() })
      }, name)
    const section = async (name, ms, act) => {
      await mark(name)
      if (act) await act()
      if (ms) await page.waitForTimeout(ms)
    }
    const button = (name) => page.getByRole('button', { name, exact: true })
    await run({ page, button, section })
    await section('end', 120)
    const trace = await page.evaluate(() => window.pacing)
    const summary = summarize(trace)
    const canvas = await page
      .locator('canvas')
      .evaluateAll((nodes) => nodes.map((c) => [c.width, c.height]))
    const metadata = {
      story,
      base,
      viewport,
      deviceScaleFactor,
      canvas,
      cpu,
      browser: browser.version(),
    }
    console.log(metadata)
    console.table(summary)
    if (output)
      writeFileSync(
        output,
        JSON.stringify({ metadata, summary, trace, errors }, null, 2),
      )
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
main()
