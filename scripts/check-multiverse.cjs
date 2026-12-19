const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')
const { join } = require('node:path')
const { withBrowser, device, site } = require('./lib/browser.cjs')

const proof = process.env.MULTIVERSE_SHOTS
if (proof) mkdirSync(proof, { recursive: true })

async function play(browser, options = {}) {
  const page = await browser.newPage(device(options))
  const errors = []
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(site)) errors.push(r.url())
  })
  const game = page.locator('.mv')
  const shot = async (name, wait = 390) => {
    if (!proof) return
    await page.waitForTimeout(wait)
    await page.screenshot({ path: join(proof, name + '.png') })
  }
  const button = (name) => page.getByRole('button', { name, exact: true })
  const choose = async (name) => button(name).click()
  const visit = async (id, label, snap) => {
    const target = page.locator('#mv-' + id)
    const name = await target.getAttribute('aria-label')
    if (await target.isVisible()) await target.press('Enter')
    else {
      await choose('Map')
      await page.locator('.mv-roster button').filter({ hasText: name }).click()
    }
    await page.locator('dialog[data-panel="inspect"]').waitFor()
    if (snap) await shot(snap, 570)
    await choose(label)
  }
  const travel = async (chapter) => {
    await page.locator('.mv[data-mode=travel]').waitFor()
    await shot('cross-' + chapter, 1550)
    await choose('Skip crossing')
    await page
      .locator('.mv[data-mode=play][data-chapter="' + chapter + '"]')
      .waitFor()
  }
  try {
    await page.goto(site + '/play/multiverse')
    await page.locator('.mv[data-ready]').waitFor()
    await shot('00-title', 1150)
    await choose('Begin the watch')
    await choose('Skip intro')
    await shot('01-stone', 660)
    await visit('fire', 'Inspect the coals', '01-embers')
    await visit('stone', 'Trace the carving')
    await visit('water', 'Watch the reflection')
    await visit('lantern', 'Take the lantern')
    await visit('fire', 'Light the paper lantern')
    await visit('moon', 'Make room for Wick and Pip', '01-wick')
    await visit('water', 'Kneel beside Pip')
    await visit('moon', 'Board the paper boat')
    await travel(1)
    await shot('02-cafe', 1200)
    await visit('tutor', 'Read the slate', '02-tutor')
    await visit('order', 'Take the slip')
    await visit('tutor', 'Open the notebook')
    for (const [wrong, right] of [
      ['desert', 'dessert'],
      ['ghost', 'guest'],
      ['stray', 'stay'],
    ]) {
      await choose(wrong)
      await choose('Test the word')
      await choose(right)
      await choose('Test correction')
      if (right === 'dessert') await shot('02-notebook')
      await choose(right === 'stay' ? 'Save “stay”' : 'Write it down')
    }
    await visit('table', 'Lift the second plate', '02-table')
    await visit('rug', 'Pip · Snuff the lantern')
    await visit('fringe', 'Wind the thread')
    await visit('lamp', 'Knot the thread and pull')
    assert.equal(
      await page.locator('.mv-objective button').innerText(),
      'Leave through the arch',
    )
    await shot('02-lamp', 1100)
    await visit('arch', 'Choose the crossing')
    await shot('02-door')
    assert.equal(await game.getAttribute('data-chapter'), '1')
    assert.deepEqual(errors, [])
    console.log('ok · lake and café')
  } catch (e) {
    await shot('error')
    console.error(
      (await page.locator('body').innerText()).slice(0, 1900),
      errors.slice(0, 4),
    )
    throw e
  } finally {
    await page.close()
  }
}
withBrowser(async (browser) => play(browser)).catch((e) => {
  console.error(e)
  process.exitCode = 1
})
