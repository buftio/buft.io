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
    if (await target.isVisible()) await target.press('Enter')
    else {
      await choose('Map')
      await page.locator('[data-target="' + id + '"]').click()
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
  const dial = async (name, value) =>
    page.getByRole('slider', { name, exact: true }).fill(String(value))
  const cross = async (chapter, open = true) => {
    await page
      .locator('.mv-choice button')
      .nth(open ? 0 : 1)
      .click()
    await travel(chapter)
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
    await cross(2)
    await shot('03-stadium', 920)
    await visit('kit', 'Take the boot hook')
    await visit('net', 'Unhook the ball', '03-stand')
    await visit('editor', 'Open the notebook')
    await choose('Run ghost')
    await dial('Angle', 45)
    await dial('Speed', 9.5)
    await choose('Run ghost')
    await choose('Raise the wall')
    await dial('Angle', 50)
    await dial('Speed', 12)
    await choose('Run ghost')
    await shot('03-kick', 850)
    await choose('Keep this kick')
    await visit('spot', 'Kick for real')
    await shot('03-flight', 1520)
    await shot('03-bronze', 1800)
    await choose('Skip scene')
    await shot('03-lights', 740)
    await visit('tunnel', 'Choose the crossing')
    await cross(3)
    await shot('04-lot', 830)
    await visit('lot', 'Lift the survey')
    await visit('clerk', 'No.', '04-denial')
    await visit('belts', 'Open the notebook')
    for (const n of [18, 12, 6, 7, 13, 19, 25, 26, 27, 21, 22, 23, 17, 11, 5])
      await page.locator('[data-tile="' + n + '"]').click()
    await choose('Test with a coin')
    await shot('04-seals', 990)
    await choose('Take the seals')
    await visit('stamp', 'Stamp the form', '04-stamp')
    await visit('mint', 'Take one gold')
    await visit('toll', 'Pay one gold')
    await shot('04-toll', 390)
    await visit('gate', 'Choose the crossing', '04-customs')
    await cross(4)
    await shot('05-port', 1020)
    await visit('dispatch', 'Take job 09')
    await visit('rail', 'File the rail slip', '05-train')
    await visit('ship', 'File the ship slip', '05-freighter')
    await visit('wire', 'File the relay slip')
    await visit('dispatch', 'Open the notebook')
    await choose('Test the timeline')
    await dial('Rail correction', 4)
    await dial('Ship correction', -2)
    await dial('Relay correction', -8)
    await choose('Test the timeline')
    await shot('05-audit')
    await choose('Copy the dock times')
    await visit('rail', 'Set the brake')
    assert.match(await page.locator('.mv-objective button').innerText(), /0\/3/)
    await visit('wire', 'Reset the relay')
    await visit('rail', 'Set the brake')
    await visit('ship', 'Hoist the flag')
    await visit('wall', 'Open the notebook')
    await shot('05-stripes')
    await choose('Pip · Snuff ours')
    await choose('Brighter')
    await shot('05-stripes-after', 530)
    await choose('Record what changed')
    await shot('05-moth', 2510)
    await choose('Skip scene')
    await visit('signal', 'Release the weight')
    await shot('05-beacon', 2680)
    await choose('Skip scene')
    await visit('hollow', 'Offer the warm lantern', '05-ginger')
    await visit('parcel', 'Take the file and cross')
    assert.equal(await game.getAttribute('data-chapter'), '4')
    assert.deepEqual(errors, [])
    console.log('ok · lake through harbor')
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
