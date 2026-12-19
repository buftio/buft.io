// node scripts/check-paths.cjs http://localhost:8771
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { projects } = require('../src/lib/projects.ts')
const { assertLiveStory, storyLoop, storyDoor } = require('./live-story.cjs')

const base = process.argv[2] || 'http://localhost:8771'
const places = storyLoop.map((id) => projects.find((p) => p.id === id))
const url = (index) => '/p/' + places[index].slug
const destination = (index) =>
  'dialog[data-project="' + places[index].slug + '"]'
const phones = {
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
}
const desktop = { viewport: { width: 1440, height: 900 } }

async function walk(browser, phone) {
  const page = await browser.newPage({
    ...(phone ? phones : desktop),
    reducedMotion: phone ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(12500)
  const errors = []
  const documents = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (r.resourceType() === 'document') documents.push(r.url())
  })
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  if (phone)
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('No storage', 'SecurityError')
        },
      })
    })
  const dialog = page.locator('dialog.project-dialog')
  const top = () => dialog.evaluate((el) => el.scrollTop)
  const hit = (el) => (phone ? el.tap() : el.click())
  const ready = async (index, hops) => {
    await page
      .locator(
        'main:not([data-crossing]) ' +
          destination(index) +
          ' .project-window-bar:not([data-loading])',
      )
      .waitFor()
    await assertLiveStory(page, places[index])
    assert.equal(new URL(page.url()).pathname, url(index))
    assert.equal(await page.evaluate(() => history.state?.hops ?? 0), hops)
    assert.equal(await dialog.locator('.story-end-next, .bar-steps').count(), 0)
    assert.equal(await dialog.locator('.river a[data-path]').count(), 2)
  }
  const follow = async (el, index, hops = index) => {
    await el.waitFor()
    const [text, label, href, w, h] = await el.evaluate((e) => [
      e.textContent.trim(),
      e.closest('a').ariaLabel,
      e.closest('a').pathname,
      e.getBoundingClientRect().width,
      e.getBoundingClientRect().height,
    ])
    assert.equal(href, url(index))
    assert.equal(text, '')
    assert(
      label && w >= 44 && h >= 44,
      'Expected a named touch target to ' + places[index].name,
    )
    await hit(el)
    await ready(index, hops)
  }
  try {
    await page.goto(base + url(0))
    await ready(0, 0)
    await hit(dialog.locator('.rug-palettes button').nth(1))
    await hit(dialog.locator('.rug-patterns button').nth(2))
    await dialog.locator('.carpet-name input').fill('Green mint')
    await hit(dialog.locator('.make-carpet-button'))
    await dialog
      .locator('.workshop-status-text')
      .filter({ hasText: 'Green mint' })
      .waitFor()
    await dialog.evaluate((el) => el.scrollTo({ top: 0, behavior: 'instant' }))
    const scroll = []
    for (let i = 1; i < places.length; i++) {
      scroll[i - 1] = await top()
      const el = page.locator(storyDoor(places[i].id) + ':visible').first()
      if (i === 2) {
        await el.scrollIntoViewIfNeeded()
        scroll[i - 1] = await top()
      }
      await follow(el, i)
      if (i === 1) {
        assert(new URL(page.url()).hash.startsWith('#cafe'))
        assert.equal(await dialog.locator('.glite-story.is-desert').count(), 0)
      }
      if (phone && places[i].id === 'lumiprobe')
        assert.equal(await dialog.locator('.lumi-term-tooltip').count(), 0)
      if (i === 4)
        assert.match(
          await dialog.locator('.port-office').getAttribute('aria-label'),
          /ginger cat/,
        )
      if (i === 2) {
        assert.equal(new URL(page.url()).hash, '#pitch')
        assert((await top()) > 500)
        await dialog.locator('.spera-pitch-zone').waitFor()
      }
    }
    for (const [part, name] of [
      ['palettes', 'Pine & rose'],
      ['patterns', 'Garden'],
    ]) {
      await dialog
        .locator('.rug-' + part)
        .getByRole('button', { name, pressed: true })
        .waitFor({ state: 'attached' })
    }
    for (let i = places.length - 2; i >= 1; i--) {
      await page.goBack()
      await ready(i, i)
      if (i === 4) {
        assert.match(
          await dialog.locator('.port-office').getAttribute('aria-label'),
          /paw-stamped/,
        )
        // Both landmarks on the skyline are also paths back across the bay.
        await follow(dialog.locator('.port-dome'), 6, 5)
        await follow(dialog.locator('.q-lighthouse'), 4, 6)
        await page.goBack()
        await ready(6, 5)
        await page.goBack()
        await ready(4, 4)
      }
      assert(
        Math.abs((await top()) - scroll[i]) < 3,
        'Back misplaced ' + places[i].id,
      )
    }
    assert.equal(await dialog.locator('.glite-cafe a[data-path]').count(), 0)
    assert.equal(
      await dialog.locator('.river-right').getAttribute('data-path'),
      'sperasoft',
    )
    await page.goForward()
    await ready(2, 2)
    await hit(dialog.locator('.lake-link'))
    await dialog.waitFor({ state: 'detached' })
    await page.waitForSelector(
      'main:not([data-crossing]) .garden-canvas.is-live',
    )
    assert.equal(new URL(page.url()).hash, '#' + places[2].slug)
    assert.equal(documents.length, 1, 'A crossing reloaded the document')
    assert.deepEqual(errors, [])
    console.log(
      phone ? 'Touch, reduced motion, storage blocked' : 'Mouse, animated',
      'nine crossings, history and lake passed',
    )
  } finally {
    await page.close()
  }
}

async function shores(browser, javascript) {
  const page = await browser.newPage({
    ...(javascript ? desktop : phones),
    javaScriptEnabled: javascript,
  })
  if (javascript)
    await page.addInitScript(() => {
      Object.defineProperty(document, 'startViewTransition', {
        value: undefined,
      })
    })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  page.setDefaultTimeout(12500)
  const bottom = () =>
    page.locator('dialog.project-dialog').evaluate((el) => {
      el.scrollTo({ top: el.scrollHeight, behavior: 'instant' })
      return el.scrollTop
    })
  const arrive = async (index) => {
    const dialog = page.locator(destination(index))
    await dialog.waitFor()
    if (javascript) {
      await page
        .locator(
          'main:not([data-crossing]) ' +
            destination(index) +
            ' .project-window-bar:not([data-loading])',
        )
        .waitFor()
      await assertLiveStory(page, places[index])
    }
    assert.equal(new URL(page.url()).pathname, url(index))
    return dialog
  }
  try {
    await page.goto(base + url(0))
    let here = await arrive(0)
    for (let i = 0; i < 9; i++) {
      if (!javascript && i > 0) await page.waitForLoadState('domcontentloaded')
      const at = await bottom()
      const bank = here.locator('.river-right')
      assert.equal(await bank.getAttribute('data-path'), places[i + 1].id)
      assert.equal(
        await here.locator('.river-left').getAttribute('data-path'),
        places[(i + 8) % 9].id,
      )
      if (javascript) {
        if (i % 3 === 0) await bank.locator('.river-ferry').click()
        else if (i % 3 === 1) await bank.locator('.river-houses').click()
        else await bank.press('Enter')
      } else await bank.locator('.river-houses').tap()
      here = await arrive(i + 1)
      if (javascript) {
        await page.waitForFunction(
          () => document.activeElement?.id === 'project-heading',
        )
        if (i === 0 || i === 2) {
          await page.goBack()
          const previous = await arrive(i)
          const returned = await previous.evaluate((el) => el.scrollTop)
          assert(
            Math.abs(at - returned) < 4,
            'Lost the river on returning to ' +
              places[i].id +
              ' ' +
              at +
              ' vs ' +
              returned,
          )
          await page.goForward()
          here = await arrive(i + 1)
        }
      }
    }
    await bottom()
    await here.locator('.river-left .river-houses').click()
    await arrive(8)
    assert.deepEqual(errors, [])
    console.log(
      javascript
        ? 'Keyboard, ferry, both banks and Back without View Transitions'
        : 'Both banks without JavaScript',
      'passed',
    )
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
    for (const test of [
      () => walk(browser, true),
      () => walk(browser, false),
      () => shores(browser, true),
      () => shores(browser, false),
    ])
      await test().catch((e) => {
        console.error(e)
        process.exitCode = 1
      })
  } finally {
    await browser.close()
  }
})()
