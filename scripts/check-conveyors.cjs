const { chromium } = require('playwright')
const { mkdirSync } = require('node:fs')
const assert = require('node:assert/strict')
const site = process.argv[2] || 'http://localhost:8771'
const output = process.argv[3]
if (output) mkdirSync(output, { recursive: true })

async function launch(browser, keyboard) {
  const width = keyboard ? 1440 : 390
  const page = await browser.newPage({
    viewport: { width, height: keyboard ? 900 : 844 },
    reducedMotion: keyboard ? 'reduce' : 'no-preference',
    hasTouch: !keyboard,
    isMobile: !keyboard,
  })
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  page.setDefaultTimeout(11000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const at = (selector) => page.locator(selector)
  const wait = (ms) => page.waitForTimeout(ms)
  const shot = async (label) => {
    if (output)
      await page.screenshot({
        path: output + '/' + width + '-' + label + '.png',
      })
  }
  const tap = async (x, y) => page.touchscreen.tap(x, y)
  const press = async (selector) => {
    await page.waitForFunction(
      (s) => document.activeElement.matches(s),
      selector,
      { timeout: 2800 },
    )
    await page.keyboard.press('Enter')
  }
  const guide = at('.k-guide')
  const point = async () =>
    guide.evaluate((el) => {
      const { x, y } = el.getBoundingClientRect()
      const matrix = new DOMMatrix(
        getComputedStyle(el.querySelector('i')).transform,
      )
      return { from: [x + matrix.e, y + matrix.f], to: [x, y + 6] }
    })
  const job = async (label, track = false) => {
    await page.waitForFunction(
      ({ label, track }) => {
        const el = document.querySelector('.k-guide')
        return (
          !el.hidden &&
          !el.hasAttribute('data-held') &&
          el.hasAttribute('data-link') === track &&
          el.querySelector('b').textContent === label
        )
      },
      { label, track },
    )
    await wait(keyboard ? 110 : 550)
    assert.equal(
      await at('.k-stage').evaluate((el) => el.getBoundingClientRect().top),
      0,
      'board scrolled',
    )
    if (track) await shot(label.replaceAll(' ', '-'))
    if (keyboard) await press('.k-guide button')
    else if (track) await tap(...(await point()).to)
    else {
      await tap(...(await point()).from)
      await at('.k-guide[data-held]').waitFor({
        state: 'attached',
        timeout: 1200,
      })
      await tap(...(await point()).to)
      await at('.k-guide[data-held]').waitFor({ state: 'detached' })
    }
    await wait(160)
  }
  try {
    await page.goto(site + '/p/kontur2017')
    await page.waitForSelector('.project-window-bar:not([data-loading])')
    await page.waitForSelector('main:not([data-crossing])')
    await wait(390)
    if (keyboard) await at('.k-stamp').press('Enter')
    else await tap(104, 250)
    await at('.k-wallet').waitFor()
    if (!keyboard) await wait(2280)
    for (const label of [
      'Shop',
      'Tax office',
      'Shop',
      'Tax office',
      'Tax office',
    ])
      await job(label)
    await at('.k-paid').waitFor()
    await shot('first-ticket')
    if (!keyboard) await wait(2050)
    await job('Belt factory')
    await at('.k-tiles[aria-label="6 belt tiles"]').waitFor()
    for (const label of ['Supply the shop', 'Send coins', 'Send paperwork'])
      await job(label, true)
    await at('.k-tiles[aria-label="0 belt tiles"]').waitFor()
    for (let i = 1; i <= 3; i++) {
      await job('Bank')
      await at('.k-wallet[aria-label="' + i + ' gold"]').waitFor()
    }
    if (keyboard) await press('.k-buy')
    else await at('.k-buy').tap()
    await at('.k-tiles[aria-label="18 belt tiles"]').waitFor()
    await job('Customs')
    await at('.k-hud .is-open').waitFor()
    await shot('customs')
    for (const label of [
      'Through customs',
      'Imports to shop',
      'Supply the rocket',
    ])
      await job(label, true)
    await at('.k-tiles[aria-label="3 belt tiles"]').waitFor()
    await at('.k-filing').waitFor({ timeout: 15700 })
    await shot('incoming')
    if (!keyboard) {
      await at('.k-stage[data-flight]').waitFor({ timeout: 23000 })
      await wait(1270)
      await shot('lift')
      await wait(1550)
      await shot('passenger')
    }
    await at('.k-step.is-done button').waitFor({ timeout: 23000 })
    assert.match(
      await at('.k-step.is-done').textContent(),
      /32\/32Cleared for orbit/,
    )
    assert.equal(await at('.k-stage[data-flight]').count(), 0)
    await shot('complete')
    if (keyboard) await press('.k-step.is-done button')
    else await at('.k-step.is-done button').tap()
    await at('.k-stamp').waitFor()
    assert.equal(await at('.k-wallet').count(), 0)
    assert.deepEqual(errors, [])
    console.log(
      width,
      keyboard ? 'keyboard, reduced motion' : 'touch',
      'from registration through 6 conveyors, orbit and replay passed',
    )
  } catch (err) {
    console.error(
      await at('.k-step').textContent(),
      await page.evaluate(() => document.activeElement.outerHTML.slice(0, 180)),
    )
    await shot('error')
    throw err
  } finally {
    await page.close()
  }
}

;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  try {
    await launch(browser, true)
    await launch(browser, false)
  } finally {
    await browser.close()
  }
})()
