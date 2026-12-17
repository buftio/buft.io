const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const {
  workshopKey,
  initialDesign,
} = require('../src/components/marketdata/design.ts')
const base = process.argv[2] || 'http://127.0.0.1:8771'

async function visit(context) {
  const page = await context.newPage()
  await page.goto(base + '/p/akts2022')
  await page
    .getByRole('button', { name: 'Fly Forest' })
    .waitFor({ state: 'attached' })
  return page
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    context.setDefaultTimeout(9500)
    await context.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
    const forest = {
      id: 'first',
      name: 'Forest',
      design: { ...initialDesign, palette: 'forest' },
      createdAt: 1,
    }
    await context.addInitScript(
      ({ key, forest }) => {
        if (location.pathname === '/p/akts2022' && !localStorage.getItem(key))
          localStorage.setItem(
            key,
            JSON.stringify({ version: 2, carpets: [forest], queue: [] }),
          )
      },
      { key: workshopKey, forest },
    )
    const first = await visit(context)
    const second = await visit(context)
    const read = () =>
      first.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)),
        workshopKey,
      )
    await second.locator('.rug-palettes button').nth(2).click()
    await second.locator('.carpet-name input').fill('Moonlight')
    await second.locator('.make-carpet-button').click()
    await second.locator('.workshop-status').waitFor()
    const next = second.getByRole('button', { name: 'Next stop' })
    for (let n = 0; n < 10 && (await next.count()); n++) await next.click()
    await second
      .getByRole('button', { name: 'Fly Moonlight' })
      .waitFor({ state: 'attached' })
    const ticket = await second.locator('.rug-invitation').getAttribute('href')
    const before = await read()
    assert.equal(before.carpets[1].name, 'Moonlight')
    assert.ok(ticket.endsWith('#cafe/' + before.carpets[1].id))
    await first.getByRole('button', { name: 'Fly Forest' }).press('Enter')
    const after = await read()
    assert.equal(after.carpets[0].flying, true)
    assert.deepEqual(
      after.carpets[1],
      before.carpets[1],
      'The older tab erased the new delivery',
    )
    await second.getByRole('button', { name: 'Fly Moonlight' }).press('Enter')
    assert.deepEqual(
      (await read()).carpets.map((rug) => rug.flying),
      [true, true],
    )
    await first.reload()
    await first
      .getByRole('button', { name: 'Fly Moonlight' })
      .waitFor({ state: 'attached' })
    assert.equal(
      await first.locator('.rug-invitation').getAttribute('href'),
      ticket,
    )
    await first.locator('.rug-invitation').click()
    await first.locator('.glite-story:not(.is-desert)').waitFor()
    assert.equal(first.url(), base + ticket)
    console.log(
      'Two workshop tabs, both deliveries and flights, reload and original café invitation passed',
    )
  } finally {
    await browser.close()
  }
})()
