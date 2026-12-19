const { bench, arch } = require('./carve-stone.cjs')
const { chromium } = require('playwright')
const sharp = require('sharp')
const { mkdir } = require('node:fs/promises')
const { strict: assert } = require('node:assert')
const { projects } = require('../src/lib/projects.ts')
const { cafePlate } = require('../src/worlds/glite/framing.ts')

const site = process.argv[2] || 'http://localhost:8771'
// Art direction in a 1440 × 900 frame. Each crop follows the subject
// of the shot and keeps the surrounding controls out of the thumbnail.
const shots = {
  glite: [919, 473, 795],
  quantori: [961, 459, 854],
  yandex: [608, 335, 562],
  akts: [430, 555, 630],
  marketdata: [966, 539, 944],
  epam: [693, 388, 809],
  sperasoft: [720, 434, 1200],
  kontur: [940, 364, 886],
  lumiprobe: [1056, 246, 678],
  carving: [720, 394, 881],
}

for (const { id } of projects)
  assert(shots[id], `scripts/capture-stills.cjs needs a crop for ${id}`)

async function capture(page, id, url) {
  if (id === 'sperasoft') {
    // Taking the ferry from the café brings the two supporters and their scarf.
    await page.goto(
      site + '/p/' + projects.find((p) => p.id === 'glite').slug + '#cafe',
    )
    await page.locator('.river-right .river-houses').click()
    await page.locator('.spera-pitch-zone').waitFor()
  } else await page.goto(site + url)
  if (id === 'carving') {
    await page.waitForSelector('#surface[data-ready]')
    const controls = await bench(page)
    await arch(controls)
    await controls.stroke([
      [-2.79, 0.44],
      [-2.37, 0.818],
    ])
  } else {
    await page.waitForSelector('.project-window-bar:not([data-loading])')
  }
  if (id === 'epam') {
    await page.locator('.e-scan').click()
    await page.locator('.e-zoom').waitFor()
  }
  await page.addStyleTag({
    content: `
    nextjs-portal, .toy header, .toy-return, .carving-rack, .carving-links, .project-window-bar, .e-scan, .full-toggle,
    .spera-halo,.spera-match,.spera-ramp,.spera-intro,.spera-artists,.spera-to-match,
    .hiring-light, .hiring-intro, .hiring-office-note, .hiring-office::after, .port-controls,
    .e-objective,.e-hud,.e-atlas,.e-zoom,.e-mine,.e-first-well,.lumi-switch,.lumi-sample svg,
    .akts-stop, .harbor-notes, .spera-sign, .e-intro, .glite-scene-controls {visibility:hidden!important}
  `,
  })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(450)
  const cover = async (label, x, y, width, height) => {
    const frame = await page.screenshot({ clip: { x, y, width, height } })
    const result = await sharp(frame)
      .resize(width, height)
      .webp({ quality: 72, effort: 6 })
      .toFile('public/stills/' + label + '.webp')
    console.log(label, result.size, 'bytes WebP')
  }
  if (id === 'glite') {
    await page.locator('.glite-correction').click()
    await page.waitForTimeout(490)
  }
  if (id === 'yandex') await cover(id, 270, 107, 1170, 419)
  if (id === 'marketdata') await cover(id, 525, 48, 910, 760)
  const [x, y, width] = shots[id]
  const height = Math.round((width * 2) / 3)
  const clip = {
    x: Math.round(x - width / 2),
    y: Math.round(y - height / 2),
    width,
    height,
  }
  const frame = await page.screenshot({ clip })
  if (id !== 'carving')
    await sharp(frame)
      .resize(945, 630)
      .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' })
      .toFile('src/app/p/card-art/' + id + '.jpg')
  const result = await sharp(frame)
    .resize(432, 288)
    .jpeg({ quality: 74, mozjpeg: true })
    .toFile('public/stills/' + id + '.jpg')
  console.log(id, result.size, 'bytes')
}

// Keep the horizon live. Render the room alone from its neutral angle,
// in world units, so a single frame fits every screen like the 3D camera.
async function cafeFrames(page) {
  const pixels = 108
  await page.setViewportSize({
    width: pixels * cafePlate.width,
    height: pixels * cafePlate.height,
  })
  await page.addInitScript(() => {
    const scenes = []
    window.__THREE_DEVTOOLS__ = new EventTarget()
    window.__THREE_DEVTOOLS__.addEventListener('observe', ({ detail }) => {
      if (detail.isScene) scenes.push(detail)
    })
    window.captureRoom = (zoom) => {
      const room = scenes.find((s) =>
        s.__r3f?.root.getState().gl.domElement.closest('.glite-cafe'),
      )
      const { camera, gl } = room.__r3f.root.getState()
      const eye = camera.clone()
      eye.clearViewOffset()
      eye.zoom = zoom
      eye.updateProjectionMatrix()
      gl.render(room, eye)
      return gl.domElement.toDataURL('image/png')
    }
  })
  await page.goto(site + '/p/' + projects.find((p) => p.id === 'glite').slug)
  await page.locator('.project-window-bar:not([data-loading])').waitFor()
  for (const label of ['dunes', 'glite']) {
    if (label === 'glite') await page.locator('.glite-correction').click()
    await page.waitForTimeout(760)
    const data = await page.evaluate((zoom) => window.captureRoom(zoom), pixels)
    const image = sharp(Buffer.from(data.split(',')[1], 'base64'))
    const { channels, size } = await image
      .webp({ quality: 72, alphaQuality: 55, effort: 5 })
      .toFile('public/stills/' + label + '.webp')
    assert.equal(channels, 4)
    console.log(label, size, 'bytes WebP')
  }
}

async function poster(page, name, width, height, size) {
  await page.setViewportSize({ width, height })
  await page.goto(site + '/play/carving#water')
  const frame = page.locator('#surface[data-ready]')
  await frame.waitFor()
  await page.addStyleTag({
    content:
      '.toy header, .switch-studio, .toy p, .toy::after, .toy::before, nextjs-portal { visibility:hidden!important }',
  })
  const result = await sharp(await frame.screenshot())
    .resize(size)
    .webp({ quality: 60 })
    .toFile('public/' + name + '.webp')
  console.log(name, result.size, 'bytes')
}

async function reflections() {
  const w = 208,
    h = 120
  const tiles = await Promise.all(
    projects.map(async ({ id }, i) => ({
      input: await sharp('public/stills/' + id + '.jpg')
        .resize(w, h)
        .toBuffer(),
      left: (i % 3) * w,
      top: Math.floor(i / 3) * h,
    })),
  )
  const result = await sharp({
    create: {
      width: w * 3,
      height: h * Math.ceil(projects.length / 3),
      channels: 3,
      background: '#152232',
    },
  })
    .composite(tiles)
    .webp({ quality: 61 })
    .toFile('public/reflections.webp')
  console.log('reflections', result.size, 'bytes')
}

async function main() {
  await mkdir('public/stills', { recursive: true })
  await mkdir('src/app/p/card-art', { recursive: true })
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  })
  try {
    const errors = []
    async function camera(deviceScaleFactor) {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor,
        reducedMotion: 'reduce',
      })
      page.on('pageerror', (e) => errors.push(e.message))
      await page.route('**/api/visit*', (route) =>
        route.fulfill({ status: 204 }),
      )
      return page
    }
    const targets = process.argv.slice(3)
    const includes = (id) => targets.length === 0 || targets.includes(id)
    const cards = projects.filter(({ id }) => includes(id))
    if (cards.length) {
      const page = await camera(2)
      for (const { id, slug } of cards) await capture(page, id, '/p/' + slug)
      await page.close()
    }
    if (includes('glite') || includes('cafe-frames')) {
      const page = await camera(1)
      await cafeFrames(page)
      await page.close()
    }
    if (includes('reflections') || cards.length) await reflections()
    if (includes('spring') || includes('carving')) {
      const page = await camera(1)
      if (includes('carving')) await capture(page, 'carving', '/play/carving')
      if (includes('spring')) {
        await poster(page, 'spring', 2240, 900, 1540)
        await poster(page, 'spring-phone', 680, 1700, 480)
      }
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
