const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { mkdirSync, readFileSync } = require('node:fs')
const { arch, bench } = require('./carve-stone.cjs')
const site = process.argv[2] || 'http://localhost:8771'
const folder = process.argv[3]
if (folder) mkdirSync(folder, { recursive: true })

async function inspect(file) {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
  const { Raycaster, DoubleSide, Vector3 } = await import('three')
  const scene = (
    await new GLTFLoader().parseAsync(
      Uint8Array.from(readFileSync(file)).buffer,
      '',
    )
  ).scene
  const item = scene.getObjectByName('Soapstone')
  assert(item?.isMesh)
  item.material.side = DoubleSide
  const { geometry: g } = item
  const indices = g.index.array,
    edges = new Map(),
    base = g.attributes.position.count
  assert(base > 20000)
  for (let i = 0; i < indices.length; i++) {
    const a = indices[i],
      b = indices[i % 3 === 2 ? i - 2 : i + 1]
    assert(a !== b && a < base)
    const edge = Math.min(a, b) * base + Math.max(a, b)
    edges.set(edge, (edges.get(edge) || 0) + 1)
  }
  for (const n of edges.values())
    assert.equal(n, 2, 'Each edge should meet exactly two triangles')
  const ray = (x, y) =>
    new Raycaster(
      new Vector3(x / 36.48, -y / 36.48, 0.2),
      new Vector3(0, 0, -1),
    ).intersectObject(item, false)
  assert.equal(ray(0.008, 0.56).length, 0, 'doorway should be open')
  assert.equal(ray(0.001, -1.282).length, 0, 'window should be open')
  assert.equal(ray(1.122, 0.876).length, 2, 'wall should have a front and back')
  console.log(
    'GLB: one mesh,',
    indices.length / 3,
    'triangles, both apertures open',
  )
}

async function revisit(page, tap, ready) {
  const cdp = await page.context().newCDPSession(page)
  const observe = () =>
    page.locator('#surface[data-ready]').evaluate((canvas) => {
      const gl = canvas.getContext('webgl2')
      if (!gl || gl.isContextLost()) throw new Error('Expected live 3D view')
      window.surfaces ??= []
      window.surfaces.push(new WeakRef(gl))
    })
  await observe()
  for (let i = 0; i < 3; i++) {
    await tap('.carving-links button:first-child')
    await page.locator('.spring:not(.carving) #surface[data-ready]').waitFor()
    await observe()
    await tap('.switch-studio')
    await ready()
    await observe()
  }
  await cdp.send('HeapProfiler.collectGarbage')
  await page.waitForTimeout(150)
  await cdp.send('HeapProfiler.collectGarbage')
  const retained = await page.evaluate(
    () => window.surfaces.slice(0, -1).filter((ref) => ref.deref()).length,
  )
  assert.equal(retained, 0, 'Old carving or garden contexts are still held')
}

async function run(browser, mode, phone = false) {
  const flat = mode === 'cpu',
    reduced = mode === 'reduced' || flat
  const label = mode + (phone ? '-phone' : '')
  const errors = []
  const page = await browser.newPage({
    viewport: phone
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    deviceScaleFactor: phone ? 2 : 1,
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(12500)
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 280))
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  if (flat)
    await page.addInitScript(() =>
      Object.defineProperty(window, 'WebGL2RenderingContext', {
        value: undefined,
      }),
    )
  const at = (s) => page.locator(s)
  const key = (k) => page.keyboard.press(k)
  const record = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem('buft.carving.v1') || 'null'),
    )
  const ready = () => at('.carving #surface[data-ready]').waitFor()
  const shot = async (name) => {
    if (folder)
      await page.screenshot({
        path: folder + '/' + label + '-' + name + '.png',
      })
  }
  const open = async () => {
    await page.goto(site + '/play/carving')
    await ready()
  }
  const clear = async () =>
    page.evaluate(() => localStorage.removeItem('buft.carving.v1'))
  const frames = () =>
    page.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r())),
        ),
    )
  try {
    await open()
    const work = await bench(page, phone)
    const { tap, stroke, turn, shape, cut, square, xy } = work
    assert.equal(await at('#surface[data-flat]').count(), Number(flat))
    assert.equal(
      await at('#spring-sound').getAttribute('aria-pressed'),
      'false',
    )
    await shot('cube')
    if (mode === 'revisit') {
      await stroke([[0, 0]])
      const carving = await record()
      assert(carving)
      await revisit(page, tap, ready)
      assert.deepEqual(await record(), carving)
      return
    }
    if (mode === 'blocked') {
      await page.evaluate(() =>
        Object.defineProperty(Storage.prototype, 'setItem', {
          value() {
            throw new Error('No storage')
          },
        }),
      )
      await stroke([[0, 0]])
      await at('.carving [role=alert]').waitFor()
      await tap('#undo')
      assert(await at('#reset').isDisabled())
      await tap('#redo')
      assert(await at('#reset').isEnabled())
      await shot('blocked')
      return
    }
    if (mode === 'export') {
      await arch(work)
      await frames()
      await shot('gate')
      await turn()
      const [asset] = await Promise.all([
        page.waitForEvent('download'),
        tap('button[aria-label^=Download]'),
      ])
      assert.equal(asset.suggestedFilename(), 'soapstone.glb')
      await inspect(await asset.path())
      if (folder) await asset.saveAs(folder + '/' + label + '.glb')
      await turn()
      await stroke([
        [-2.79, 0.44],
        [-2.38, 0.83],
      ])
      await frames()
      await shot('standing')
      return
    }

    await stroke([
      [-3.25, 0.1],
      [-2.52, 0.16],
    ])
    assert.equal(await record(), null, 'turning the mat never cuts')
    await at('#surface').focus()
    await key('Home')
    await frames()
    await square()
    assert.equal(await record(), null)
    await shape()
    const tapCenter = () => stroke([[0, 0]])
    const openHole = async () => {
      const pixels = Buffer.from((await record()).relief, 'base64')
      return [3159, 3160, 3239, 3240].every((i) => !pixels[i])
    }
    for (let i = 0; i < 6; i++) await tapCenter()
    assert(!(await openHole()))
    const front = await record()
    await turn()
    if (mode === 'touch') {
      const upright = page.viewportSize()
      for (const [width, height] of [
        [568, 320],
        [728, 548],
        [844, 390],
      ]) {
        await page.setViewportSize({ width, height })
        await frames()
        const overlaps = await page.evaluate(() => {
          const targets = Array.from(
            document.querySelectorAll('.carving :is(button, a)'),
            (el) => el.getBoundingClientRect(),
          )
          return targets.some((a, i) =>
            targets
              .slice(i + 1)
              .some(
                (b) =>
                  a.left < b.right &&
                  a.right > b.left &&
                  a.top < b.bottom &&
                  a.bottom > b.top,
              ),
          )
        })
        assert(!overlaps, 'Touch targets overlap at ' + width + '×' + height)
        await tap('.roll-up')
        await tap('.roll-down')
        assert.equal((await record()).depth, front.depth)
      }
      await page.setViewportSize(upright)
      await frames()
    }
    await tap('.roll-right')
    await tap('.roll-right')
    await turn()
    assert.equal((await record()).depth, front.depth)
    assert.notDeepEqual((await record()).rotation, front.rotation)
    for (let i = 0; i < 6; i++) await tapCenter()
    assert(await openHole())
    const bore = await record()
    await tapCenter()
    assert.deepEqual(
      await record(),
      bore,
      'a tap through air should not alter stone',
    )
    await frames()
    await shot('bore')
    await tap('#undo')
    assert(!(await openHole()))
    await tap('#redo')
    const redone = await record()
    assert.deepEqual(redone, { ...bore, saved: redone.saved })
    await open()
    assert.deepEqual(await record(), redone)
    await tap('.carving-links button:first-child')
    await at('.spring:not(.carving) #surface[data-ready]').waitFor()
    await tap('.switch-studio')
    await ready()
    assert.deepEqual(await record(), redone)
    await frames()
    await shot('return')
    await tap('#reset')
    assert.equal(await record(), null)
    await tap('#undo')
    assert.deepEqual((await record()).depth, bore.depth)
    await tap('#redo')
    assert.equal(await record(), null)
    await cut()
    await stroke(
      [
        [-1.68, -1.15],
        [-0.61, -1.15],
        [0.76, -1.15],
        [2.12, -1.15],
      ],
      async () => {
        await at('.split-line[data-ready]').waitFor()
        await shot('score')
      },
    )
    const chip = await record()
    const print = Buffer.from(chip.relief, 'base64')
    assert.equal(print[24 * 80 + 40], 0, 'leading edge is gone')
    assert(print[40 * 80 + 40] > 0)
    await key('Control+z')
    assert.equal(await record(), null)
    await key('Control+Shift+z')
    assert.equal((await record()).depth, chip.depth)
    await turn()
    await tap('.roll-down')
    const fresh = await record()
    await stroke([[1.45, 0.25]])
    const squared = await record()
    assert.equal(squared.depth, chip.depth)
    const alignment = fresh.rotation.reduce(
      (sum, value, i) => sum + value * squared.rotation[i],
      0,
    )
    assert(Math.abs(alignment) > 0.99999, 'Tapped the new face near its edge')
    await tap('.roll-up')
    await turn()
    await tap('#reset')
    await shape()
    await stroke(
      [
        [0.66, 0],
        [0.66, 0.09],
      ],
      async () => {
        if (phone) await at('#detail').waitFor()
        await shot('shape')
      },
    )
    await at('#detail').waitFor({ state: 'hidden' })
    assert(await record())
    await at('#surface').focus()
    await key('1')
    await key('m')
    await key('Enter')
    await key('Shift+ArrowLeft')
    await key('ArrowRight')
    await at('#detail').waitFor()
    await key('Enter')
    await key('m')
    await key('r')
    const previous = await record()
    await key('Shift+ArrowUp')
    await key('Escape')
    const changed = await record()
    assert.notDeepEqual(changed.rotation, previous.rotation)
    assert.equal(changed.depth, previous.depth)
    if (!flat) {
      await tap('.wick')
      await at('.wick[aria-pressed=true]').waitFor()
      if (!phone) {
        await page.mouse.move(...xy([0.8, -0.47]))
        await key('m')
        await at('#detail').waitFor()
        await shot('magnifier')
        await key('m')
      }
      await tap('#spring-sound')
      await at('#spring-sound[aria-pressed=true]').waitFor()
      await tap('#spring-sound')
      await at('#spring-sound[aria-pressed=false]').waitFor()
      await page.evaluate(() =>
        document
          .querySelector('#surface')
          .getContext('webgl2')
          .getExtension('WEBGL_lose_context')
          .loseContext(),
      )
      await at('#surface[data-ready][data-flat]').waitFor()
      assert.deepEqual(await record(), changed)
      await stroke([[1, 0.38]])
      assert.notEqual((await record()).depth, changed.depth)
      await shot('recovery')
    }
    await clear()
  } catch (e) {
    await shot('failure').catch(() => {})
    console.log(label, errors)
    throw e
  } finally {
    await page.close()
    assert.deepEqual(errors, [])
  }
}
async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--ignore-gpu-blocklist',
      '--enable-unsafe-swiftshader',
      '--mute-audio',
    ],
  })
  try {
    for (const [mode, phone] of [
      ['desktop', false],
      ['touch', true],
      ['reduced', true],
      ['cpu', true],
      ['revisit', true],
      ['blocked', false],
      ['export', false],
      ['export', true],
    ]) {
      if (process.argv[4] && mode !== process.argv[4]) continue
      await run(browser, mode, phone)
      console.log(mode, phone ? 'phone' : 'desktop', 'passed')
    }
  } finally {
    await browser.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
