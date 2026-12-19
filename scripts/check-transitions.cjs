const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const sharp = require('sharp')
const { projects } = require('../src/lib/projects.ts')
const { assertLiveStory, storyLoop, storyDoor } = require('./live-story.cjs')

const site = process.argv[2] || 'http://localhost:8771'
const phone = process.argv[3] === 'phone'
const modes = ['lake', 'tour', 'reverse', 'direct', 'paths', 'river']
const mode = process.argv[4] || 'lake'
assert(modes.includes(mode))

function difference(a, b) {
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i])
  return sum / a.length
}

// A flash exposes different pixels briefly, then the same cover reappears.
// Looking only at rAF timestamps or computed opacity misses the composited frame.
async function flashes(shots) {
  const samples = []
  for (const { data } of shots)
    samples.push(
      await sharp(Buffer.from(data, 'base64'))
        .resize(32, 20, { fit: 'fill' })
        .raw()
        .toBuffer(),
    )
  let worst = 0
  for (let i = 1; i < samples.length - 1; i++) {
    const jump = difference(samples[i - 1], samples[i])
    if (jump < 22) continue
    for (let j = i + 1; j < samples.length && j <= i + 8; j++) {
      if (shots[j].time - shots[i].time > 0.22) break
      if (difference(samples[i - 1], samples[j]) < 9)
        worst = Math.max(worst, jump)
    }
  }
  return Math.round(worst)
}

async function run(page) {
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  const cdp = await page.context().newCDPSession(page)
  const shots = []
  cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => {
    shots.push({ data, time: metadata.timestamp })
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
  })
  const issues = []
  const ready = async (index) => {
    await page
      .locator('main:not([data-crossing])')
      .waitFor({ state: 'attached' })
    if (index === null) {
      await page.waitForSelector('.garden-canvas.is-live')
      await page.locator('dialog').waitFor({ state: 'detached' })
    } else {
      const dialog = page.locator(
        'dialog[data-project="' + projects[index].slug + '"]',
      )
      await dialog.locator('.project-window-bar:not([data-loading])').waitFor()
      await assertLiveStory(page, projects[index])
    }
  }
  async function cross(from, to, action) {
    const label =
      (projects[from]?.id || 'lake') + ' → ' + (projects[to]?.id || 'lake')
    shots.length = 0
    await cdp.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 75,
      maxWidth: 400,
      maxHeight: 300,
    })
    await action()
    await page.locator('main[data-crossing]').waitFor({ state: 'attached' })
    await ready(to)
    await page.waitForTimeout(100)
    await cdp.send('Page.stopScreencast')
    assert(shots.length >= 12, 'Too few frames captured for ' + label)
    const burst = await flashes(shots.toSorted((a, b) => a.time - b.time))
    if (burst) issues.push({ label, burst })
    console.log(
      label,
      shots.length,
      'frames',
      burst ? 'flash amplitude ' + burst : 'clear',
    )
  }
  const last = projects.length - 1
  const start = mode === 'reverse' ? last : 0
  const hit = (target) => (phone ? target.tap() : target.click())
  const enter = async (i) =>
    cross(null, i, () => hit(page.locator('a.enter-button')))
  const leave = async (i) =>
    cross(i, null, () =>
      !phone && i % 2
        ? page.keyboard.press('Escape')
        : hit(page.locator('.lake-link')),
    )
  const models = ['/rock.glb', '/sitting.glb']
  const requests = []
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname
    if (models.includes(path)) requests.push(path)
  })
  if (mode === 'paths' || mode === 'river') {
    const route = storyLoop.map((id) => projects.findIndex((p) => p.id === id))
    await page.goto(site + '/p/' + projects[route[0]].slug)
    await ready(route[0])
    for (let i = 1; i < route.length; i++) {
      const river = mode === 'river'
      const door = page
        .locator(storyDoor(storyLoop[i], river) + ':visible')
        .first()
      await door.waitFor()
      if (river) {
        await door.scrollIntoViewIfNeeded()
        await page.locator('dialog .river[data-live] canvas').waitFor()
      }
      await cross(route[i - 1], route[i], async () => {
        await hit(door)
        if (river)
          await page.locator('main[data-shore] .crossing canvas').waitFor()
      })
    }
    assert.deepEqual(
      requests,
      [],
      'World links should not load the lake models',
    )
    await leave(route.at(-1))
  } else if (mode === 'direct') {
    for (const [i, p] of projects.entries()) {
      requests.length = 0
      await page.goto(site + '/p/' + p.slug)
      await ready(i)
      assert.deepEqual(requests, [], 'Direct visits skip the lake models')
      await leave(i)
      assert.deepEqual(
        requests.sort(),
        models,
        'Request each lake model once on return',
      )
    }
  } else {
    await page.goto(site + '/#' + projects[start].slug)
    await ready(null)
    assert.deepEqual(
      requests.sort(),
      models,
      'Request each lake model once on arrival',
    )
    await page.waitForTimeout(800)
    if (mode === 'lake') {
      for (let i = 0; i <= last; i++) {
        if (i) {
          await hit(page.locator('.project-nav a').nth(i + 1))
          await page.waitForTimeout(720)
        }
        await enter(i)
        await leave(i)
      }
    } else {
      const step = mode === 'reverse' ? -1 : 1
      await enter(start)
      for (let i = start; i + step >= 0 && i + step <= last; i += step) {
        if (phone) {
          await hit(page.locator('.world-compass'))
          // Capture from an open menu. Otherwise the previous page, opening
          // menu and deliberate dismissal can look like a one-frame flash.
          await page.locator('.dialog-nav[data-expanded]').waitFor()
          await page.evaluate(
            () =>
              new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve)),
              ),
          )
        }
        await cross(i, i + step, () =>
          hit(page.locator('.dialog-nav button').nth(i + step)),
        )
      }
      await leave(last - start)
    }
  }
  assert.deepEqual(
    requests.sort(),
    models,
    'Keep the same lake models through transitions',
  )
  assert.deepEqual(errors, [])
  assert.deepEqual(
    issues,
    [],
    'A scene appeared and disappeared within the same transition',
  )
}
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({
      viewport: phone
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      deviceScaleFactor: 1.5,
      isMobile: phone,
      hasTouch: phone,
      reducedMotion: 'no-preference',
    })
    await run(page)
  } finally {
    await browser.close()
  }
})()
