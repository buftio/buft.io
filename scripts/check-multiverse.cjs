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
    await cross(5)
    await shot('06-desk', 960)
    await visit('seal', 'No.', '06-denial')
    await visit('files', 'Open the notebook')
    const proofs = [
      'Project',
      'Record',
      'Record',
      'Register',
      'Stack',
      'Project',
    ]
    for (const [index, proof] of proofs.entries()) {
      await choose('Interview')
      await choose('Ask about the project')
      await choose('Run the check')
      if (index === 3) {
        await choose('Cite Record')
        await choose('Pass')
        await choose('Test decision')
        await page.getByText(/reason to ask/).waitFor()
        await choose('Ask for documents')
      }
      await choose('Cite ' + proof)
      await choose(index === 2 || index === 3 ? 'Shortlist' : 'Pass')
      if (index === 3) await shot('06-samuel')
      await choose('Test decision')
      if (index === 2) await shot('06-aiko')
      await choose(index === 5 ? 'Return to the chairs' : 'Next file')
    }
    await shot('06-chairs', 780)
    await visit('structure', 'Discuss an offer', '06-structure')
    await choose('100')
    await choose('Make an offer')
    await choose('110')
    await choose('Make an offer')
    await choose('Hire Aiko')
    await visit('route', 'Discuss an offer', '06-route')
    await choose('105')
    await choose('Make an offer')
    await choose('Hire Samuel')
    await shot('06-party', 810)
    await visit('lift', 'Choose the crossing')
    await cross(6)
    await shot('07-ward', 850)
    const dock = async (name, n) => {
      await choose('Pick ' + name)
      await choose('Test the fit')
      for (let i = 0; i < Math.abs(n); i++)
        await choose(n > 0 ? 'Turn right' : 'Turn left')
      await choose('Test the fit')
      if (name === 'sky') await shot('07-outline')
      await choose('Bind the piece')
    }
    await visit('dock', 'Open the notebook')
    await dock('lilac', 2)
    await visit('piglet', 'Fit both shadows · lose a lotus', '07-pig')
    await visit('dock', 'Open the notebook')
    await dock('sky', -3)
    await dock('amber', 4)
    await visit('bed', 'Take the night shift', '07-bed')
    await choose('Start the watch')
    await page.locator('[data-danger="true"]').first().waitFor()
    await choose('Pause')
    await shot('07-pause')
    await choose('Light Middle')
    await choose('Resume')
    const start = Date.now()
    let watchShot = false
    while (!(await button('Open the curtains').isVisible())) {
      if (
        Date.now() - start > 68000 ||
        (await button('Try the watch again').isVisible())
      )
        throw Error('Night watch failed')
      const target = page.locator('[data-danger=true]:enabled').first()
      if (await target.isVisible()) {
        if (!watchShot && Date.now() - start > 4800) {
          watchShot = true
          await shot('07-watch', 820)
        }
        if (await target.isVisible()) await target.click()
      }
      await page.waitForTimeout(190)
    }
    await shot('07-sunrise')
    await choose('Open the curtains')
    await visit('researcher', 'No.')
    await shot('07-bird', 3400)
    await choose('Skip scene')
    await visit('wardgate', 'Choose the crossing')
    await cross(7)
    await shot('08-glasshouse', 830)
    await visit('juggler', 'Catch the beads', '08-juggler')
    await visit('beads', 'Open the notebook')
    await choose('Add carbon')
    await choose('Add carbon')
    await choose('Carbon 3')
    await shot('08-end')
    await choose('Test the name')
    await choose('Carbon 2')
    await shot('08-centre')
    await choose('Test the name')
    await visit('amber', 'Check this label')
    await visit('indigo', 'Check this label', '08-bottle')
    await choose('propan-2-ol')
    await choose('Seal the bottle')
    await visit('lens', 'Open the notebook')
    await choose('West')
    await choose('East')
    await page.getByText('He made a third mark').waitFor()
    await shot('08-loupe')
    await choose('Shoal')
    await choose('Copy the warning')
    await shot('08-visitor', 4740)
    await choose('Skip scene')
    await visit('ladder', 'Choose the crossing')
    assert.equal(await game.getAttribute('data-chapter'), '7')
    assert.deepEqual(errors, [])
    console.log('ok · lake through the loupe')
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
