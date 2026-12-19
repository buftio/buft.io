const assert = require('node:assert/strict')
const { mkdirSync } = require('node:fs')
const { site: base, withBrowser, device } = require('./lib/browser.cjs')
const { settledPitch, assertRemembered } = require('./live-story.cjs')
const captures = process.argv[3]
if (captures) mkdirSync(captures, { recursive: true })

const catBreathFps = 10

async function check(browser, width, reduced) {
  const phone = width < 500
  const page = await browser.newPage(device({ width, reduced }))
  page.setDefaultTimeout(12000)
  const problems = []
  page.on('pageerror', (e) => problems.push(e.message))
  await page.route('**/api/visit*', (r) => r.fulfill({ status: 204 }))
  const at = (s) => page.locator(s)
  const snap = async (label, delay = 0) => {
    if (delay) await page.waitForTimeout(delay)
    if (captures)
      await page.screenshot({
        path: captures + '/' + width + '-' + label + '.png',
      })
  }
  const open = async (slug) => {
    await page.goto(base + '/p/' + slug)
    await at('dialog .project-window-bar:not([data-loading])').waitFor()
    await at('dialog canvas').first().waitFor()
    await page.addStyleTag({
      content: 'nextjs-portal {display:none!important}',
    })
    assert(
      await at('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
    )
  }
  const idle = async (label, fps = 0) => {
    const rest = 600
    const allowed = fps && Math.floor((rest * fps) / 1000) + 1
    const { perFrame, frames, waited } = await at('dialog canvas')
      .first()
      .evaluate(
        async (canvas, { rest, allowed }) => {
          const gl = canvas.getContext('webgl2')
          const original = gl.clear
          const times = []
          let clears = 0
          gl.clear = function (mask) {
            clears++
            const time = document.timeline.currentTime
            if (times.at(-1) !== time) times.push(time)
            return original.call(this, mask)
          }
          const start = performance.now()
          try {
            for (;;) {
              await new Promise((resolve) => setTimeout(resolve, 50))
              const now = performance.now()
              const frames = times.filter((time) => time > now - rest).length
              const waited = Math.round(now - start - rest)
              const perFrame = times.length && clears / times.length
              if (waited >= 0 && frames <= allowed)
                return { perFrame, frames, waited }
              if (waited > 1000) return { perFrame, frames, waited: Infinity }
            }
          } finally {
            gl.clear = original
          }
        },
        { rest, allowed },
      )
    console.log(
      width,
      label,
      frames,
      'frames in',
      rest,
      'ms at rest after',
      waited,
      'ms, allowed',
      allowed,
      'with',
      perFrame,
      'WebGL clears per frame',
    )
    assert(
      waited !== Infinity,
      label + ' kept rendering faster than ' + fps + ' fps',
    )
  }
  const hit = (l) => (phone ? l.tap() : l.click())
  const drag = async (from, to, label, offset = 0) => {
    const p = await from.boundingBox()
    const q = await to.boundingBox()
    q.x += offset
    if (phone) {
      const cdp = await page.context().newCDPSession(page)
      const touch = (type, touchPoints) =>
        cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
      await touch('touchStart', [
        { x: p.x + p.width / 2, y: p.y + p.height / 2 },
      ])
      await touch('touchMove', [
        { x: q.x + q.width / 2, y: q.y + q.height / 2 },
      ])
      await snap(label, 220)
      await touch('touchEnd', [])
      await cdp.detach()
    } else {
      await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2)
      await page.mouse.down()
      await page.mouse.move(q.x + q.width / 2, q.y + q.height / 2, { steps: 8 })
      await snap(label, 220)
      await page.mouse.up()
    }
  }

  async function office() {
    await open('yandex2023')
    await idle('office brief', reduced ? 0 : catBreathFps)
    const lamp = at('.hiring-light')
    if (phone) await page.touchscreen.tap(337, 372)
    else await page.mouse.click(1070, 370)
    await at('.hiring-light[aria-pressed="false"]').waitFor()
    await snap('lamp-off', 100)
    await hit(lamp)
    assert.equal(await lamp.getAttribute('aria-pressed'), 'true')
    await snap('lamp-on', 100)
    const react = at('.hiring-sort').first()
    await hit(react)
    assert.equal(await react.getAttribute('aria-pressed'), 'true')
    assert.equal(await at('.hiring-id').count(), 6)
    assert.equal(await at('.hiring-id[data-behind]').count(), 2)
    assert.match(await at('.hiring-next').first().innerText(), /Denis/)
    await snap('sorted', 405)
    await hit(react)
    assert.match(await at('.hiring-next').first().innerText(), /Mira/)
    await hit(at('.hiring-brief .hiring-next'))
    assert.equal(await at('.hiring-file h2').innerText(), 'Mira Solano')
    assert.equal(await at('.hiring-file [data-listed=true]').count(), 1)
    if (!reduced) assert(await at('.hiring-skip').isVisible())
    if (!phone) {
      await snap('walk', 650)
      await snap('carry', 700)
      await snap('reach', 310)
      await snap('release', 260)
      await snap('settle', 160)
    }
    const question = (i) => hit(at('.hiring-question').nth(i))
    const follow = async (id) => {
      const step = at('.hiring-step')
      assert.equal(await step.getAttribute('aria-controls'), id)
      const checks = async () =>
        parseInt(await at('.hiring-daybar > span').first().innerText())
      const resources = await checks()
      await hit(step)
      if (id === 'hiring-salary') {
        assert.equal(await at(':focus').first().getAttribute('id'), id)
        assert.equal(await checks(), resources)
      } else {
        const evidence = at('.hiring-evidence input:checked')
        assert.equal(await evidence.getAttribute('value'), id.slice(7))
        assert(await evidence.evaluate((el) => document.activeElement === el))
        assert.equal(await checks(), resources - 1)
      }
      await snap('go-' + id, phone ? 60 : 480)
    }
    for (let i = 0; i < 6; i++) {
      if (i && (await at('.hiring-skip').isVisible()))
        await hit(at('.hiring-skip'))
      await at('.hiring-file').waitFor()
      assert.match(
        await at('.hiring-daybar').innerText(),
        new RegExp('CANDIDATE ' + (i + 1)),
      )
      if (i === 0) {
        await snap('resume', 350)
        await idle('office')
      }
      if (i === 4) {
        await page.waitForTimeout(450)
        await at('dialog').evaluate((d) =>
          d.scrollTo({ top: 0, behavior: 'instant' }),
        )
        await snap('seats', 150)
      }
      if (i === 1) await follow('hiring-technical')
      if (i === 2 || i === 3) await question(0)
      if (i === 1) {
        const evidence = at('.hiring-evidence input:checked')
        assert.equal(await evidence.getAttribute('value'), 'technical')
        await snap('evidence', 350)
        await hit(at('.hiring-file .hiring-evidence'))
        assert.equal(await evidence.getAttribute('value'), 'application')
        await hit(at('.hiring-tools .hiring-evidence'))
        await hit(at('.hiring-source'))
        assert.equal(await evidence.getAttribute('value'), 'technical')
        assert(await evidence.evaluate((el) => el === document.activeElement))
      }
      if (i === 2 || i === 3) {
        if (i === 2) await follow('hiring-project')
        else await question(1)
        if (i === 2) await follow('hiring-security')
        else await question(2)
        if (i === 3) await follow('hiring-clarify')

        await at('dialog').evaluate((d) =>
          d.scrollTo({ top: 0, behavior: 'instant' }),
        )
        await snap('scan-' + i, 300)
        const offer = at('.hiring-offer button')
        if (i === 2) {
          await follow('hiring-salary')
          await hit(offer)
          await at('dialog').evaluate((d) =>
            d.scrollTo({ top: 0, behavior: 'instant' }),
          )
          await snap('counter', 220)
        }
        await at('#hiring-salary').press('ArrowRight')
        if (i === 2) {
          assert.equal(await at('#hiring-salary').getAttribute('min'), '110')
          await at('#hiring-salary').press('ArrowLeft')
          assert.equal(await at('#hiring-salary').inputValue(), '110')
        } else {
          assert.equal(await at('#hiring-salary').getAttribute('max'), '110')
          assert.equal(await at('#hiring-salary').inputValue(), '105')
        }
        await hit(offer)
        await at('dialog').evaluate((d) =>
          d.scrollTo({ top: 0, behavior: 'instant' }),
        )
        await snap('offer-' + i, 300)
        await hit(at('.hiring-stamp.is-hire'))
      } else await hit(at('.hiring-stamp.is-reject'))
      await at('.hiring-receipt').waitFor()
      assert.equal(await at('.hiring-points').textContent(), '3/3')
      assert.equal(
        await at('.hiring-ink').innerText(),
        i === 2 || i === 3 ? 'HIRED' : 'REJECTED',
      )
      if (i === 1) {
        await hit(at('.hiring-receipt summary'))
        await snap('review', 160)
        await hit(at('.hiring-receipt summary'))
      }
      await at('dialog').evaluate((d) =>
        d.scrollTo({ top: 0, behavior: 'instant' }),
      )
      if (i === 0 || i === 2 || i === 3) await snap('exit-' + i, 550)
      if (i === 3) await snap('settled', 910)
      await hit(at('.hiring-receipt .hiring-next'))
    }
    await at('.hiring-results').waitFor()
    assert.equal(
      await at('.hiring-result-numbers strong').first().innerText(),
      '100%',
    )
    assert.match(
      await at('.hiring-results h2').innerText(),
      /Aiko and Samuel for 215/,
    )
    await snap('hiring-day')
    await assertRemembered(page, 'aiko')
    await assertRemembered(page, 'samuel')
    await hit(at('.hiring-results .hiring-next'))
    await at('.hiring-file').waitFor()
    assert.match(await at('.hiring-daybar').innerText(), /CANDIDATE 1 OF 6/)
    console.log(width, 'hiring day, six applications, two hires, restart')
  }

  async function lab() {
    await open('lumiprobe')
    await hit(at('.lumi-term').first())
    await at('[role="tooltip"]').waitFor()
    await page.keyboard.press('Escape')
    await at('[role="tooltip"]').waitFor({ state: 'detached' })
    const atom = (i) => at('.lumi-atom').nth(i)
    const carbon = at('.lumi-dish.is-carbon')
    const oxygen = at('.lumi-dish.is-oxygen')
    const primary = at('.lumi-board-primary')
    const bead = at('.lumi-switch')
    const facts = at('.lumi-facts dd')
    const sameFormula = await facts.last().textContent()
    const checkName = async (middle) => {
      await at('.lumi-switch[aria-pressed="' + middle + '"]').waitFor()
      assert.equal(
        await at('.lumi-name strong').textContent(),
        middle ? 'propan-2-ol' : 'propan-1-ol',
      )
      assert.equal(
        await facts.first().textContent(),
        middle ? 'CC(C)O' : 'CCCO',
      )
      assert.equal(await facts.last().textContent(), sameFormula)
    }
    await checkName(false)
    if (phone) {
      const cdp = await page.context().newCDPSession(page)
      const touch = (type, touchPoints) =>
        cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
      const box = await bead.boundingBox()
      const x = box.x + box.width / 2
      const y = box.y + box.height / 2
      await touch('touchStart', [{ x, y }])
      await touch('touchMove', [{ x: x - 80, y }])
      await touch('touchCancel', [])
      await checkName(false)
      assert.equal((await bead.boundingBox()).x, box.x)
      await cdp.detach()
    }
    await hit(bead)
    await checkName(true)
    await snap('middle', 350)
    const next = at('.lumi-next-tag')
    await next.waitFor()
    const [red, tag] = await Promise.all([
      bead.boundingBox(),
      next.boundingBox(),
    ])
    assert(tag.x > red.x + red.width && tag.x + tag.width <= width)
    assert.equal(await at('.lumi-destination').count(), 0)
    await drag(bead, next, 'slide')
    await checkName(false)
    await hit(at('.lumi-destination'))
    await checkName(true)
    await hit(page.getByRole('button', { name: 'Compare' }))
    await checkName(false)
    assert.equal(await at('.lumi-label[aria-current]').count(), 0)
    await bead.press('ArrowLeft')
    await checkName(true)
    await bead.press('ArrowRight')
    await checkName(false)
    await hit(bead)
    await checkName(true)
    if (phone) await hit(next)
    else {
      await bead.press('Tab')
      assert(await next.evaluate((el) => el === document.activeElement))
      await page.keyboard.press('Enter')
    }
    if (!phone) await snap('board', 270)
    await at('.lumi-atom:enabled').first().waitFor()
    await page.waitForTimeout(400)
    await idle('lab')
    assert.equal(await at('.lumi-recipe [data-filled]').count(), 1)
    await at('.lumi-first-move').waitFor()
    await snap('first-bead')
    await hit(at('[aria-label="Show hint"]'))
    await snap('hint')
    await hit(at('[aria-label="Hide hint"]'))
    for (let i = 0; i < 5; i++) {
      assert.equal(await at('.lumi-label.is-locked').count(), 4 - i)
      assert.equal(
        await at('.lumi-label').nth(i).getAttribute('aria-current'),
        'true',
      )
      assert(
        await at('.lumi-label').evaluateAll((labels) =>
          labels.every((l) => l.scrollWidth <= l.clientWidth + 1),
        ),
      )
      await drag(carbon, atom(0), 'connect-' + i)
      assert.equal(await at('.lumi-first-move').count(), 0)
      if (i > 0) assert.equal(await at('.lumi-recipe [data-filled]').count(), 2)
      if (i === 1) await hit(oxygen)
      if (i >= 2) {
        await hit(carbon)
        await hit(i === 2 ? oxygen : carbon)
        if (i === 4) {
          await hit(atom(1))
          await hit(oxygen)
        }
      }
      await at('.lumi-clipboard.is-solved').waitFor()
      if (i === 0 && !phone) {
        await snap('stopper', 150)
        await snap('fall', 165)
        await snap('board-return', 460)
      }
      await at('.lumi-board-primary:enabled').waitFor()
      assert.equal(await at('.lumi-label.is-done').count(), i + 1)
      await snap('made-' + i)
      await hit(primary)
      await at('.lumi-atom:enabled').first().waitFor()
    }
    await page.waitForTimeout(350)
    await drag(atom(4), at('.lumi-trash'), 'bin')
    assert.equal(await at('.lumi-atom').count(), 4)
    await hit(at('.lumi-key').first())
    assert.equal(await at('.lumi-atom').count(), 5)
    await hit(at('.lumi-key').last())
    assert.equal(await at('.lumi-atom').count(), 1)
    await hit(carbon)
    const before = await atom(1).boundingBox()
    await drag(atom(1), atom(0), 'overlap')
    assert.deepEqual(await atom(1).boundingBox(), before)
    await hit(atom(1))
    await hit(carbon)
    await hit(atom(2))
    await hit(oxygen)
    await drag(atom(3), atom(0), 'reattach')
    await atom(3).press('ArrowUp')
    await atom(3).press('r')
    assert(await at('.lumi-atom.is-socket').count())
    await hit(at('.lumi-atom.is-socket').first())
    await atom(3).press('Delete')
    assert.equal(await at('.lumi-atom').count(), 3)
    await hit(atom(2))
    await hit(at('.lumi-trash'))
    assert.equal(await at('.lumi-atom').count(), 2)
    await hit(at('.lumi-label').first())
    await at('.lumi-atom:enabled').first().waitFor()
    assert.equal(await at('.lumi-recipe [data-filled]').count(), 1)
    assert.equal(await at('.lumi-first-move').count(), 0)
    console.log(
      width,
      'all five bottles, hint, bin, undo, reset, reconnect, keyboard',
    )
  }

  async function football() {
    await open('sperasoft2019')
    await hit(at('.spera-to-match'))
    await settledPitch(page)
    await idle('kickoff')
    await snap('kickoff')
    const story = at('.spera-story')
    const fan = at('[data-fan="4"]')
    await hit(fan)
    await snap('fan', 180)
    const pokes = await story.getAttribute('data-fan-pokes')
    if (pokes) assert.equal(JSON.parse(pokes)[4], 1)
    const match = at('.spera-match button')
    await hit(match)
    await at('.spera-field[data-live="true"]').waitFor()
    const field = await at('.spera-field').boundingBox()
    const center = field.x + field.width / 2
    const baseline = field.y + field.height * 0.9
    if (phone) await page.touchscreen.tap(center, baseline)
    else {
      await page.keyboard.down('ArrowRight')
      await page.waitForTimeout(70)
      await page.keyboard.up('ArrowRight')
      // Return to the centre before the serve so machine speed doesn't decide the first shot.
      await page.mouse.move(center, baseline)
    }
    await snap('match', 520)
    await hit(match)
    assert.equal(await match.getAttribute('aria-label'), 'Resume')
    assert.equal(await at('.spera-whistle').innerText(), 'Paused')
    const score = await at('.spera-score').textContent()
    await snap('pause', 320)
    assert.equal(await at('.spera-score').textContent(), score)
    await hit(match)
    await page.waitForFunction(
      (before) =>
        document.querySelector('.spera-score')?.textContent !== before,
      score,
      { timeout: 75000 },
    )
    await snap('goal', 100)
    await at('.spera-match button[aria-label="Play again"]').waitFor({
      timeout: 90000,
    })
    const result = await at('.spera-score').textContent()
    assert(result.includes('3'))
    await snap('end', 300)
    await hit(match)
    assert.equal(await at('.spera-score').textContent(), '00')
    console.log(
      width,
      'fan, movement, pause, resume, goal, final score',
      result,
      'replay',
    )
    if (!phone && (await story.getAttribute('data-ball'))) {
      const limit = Date.now() + 180000
      let firstGoal = false
      while (Date.now() < limit) {
        const { ball, outcome } = await story.evaluate((s) => s.dataset)
        if (outcome === 'lost' || outcome === 'won') break
        if (
          outcome === 'goal' &&
          !firstGoal &&
          (await at('.spera-instruction').innerText()) === 'Blue scores!'
        ) {
          await snap('blue-goal', 120)
          firstGoal = true
        }
        const { x } = JSON.parse(ball)
        await page.mouse.move(
          field.x + (field.width * (x - 20)) / 60,
          field.y + (field.height * 48) / 61,
        )
        await page.waitForTimeout(98)
      }
      const final = await at('.spera-score').textContent()
      await snap('tracked', 310)
      assert(final.includes('3'))
      console.log(width, 'pointer-tracked game', final)
    }
    await open('sperasoft2019')
    await hit(at('.spera-to-match'))
    await page.waitForTimeout(900)
    const grip = at('.spera-grip')
    await drag(grip, grip, 'direct-start', 40)
    await at('.spera-field[data-live="true"]').waitFor()
    assert.equal(await grip.count(), 0)
    const player = await story.getAttribute('data-player')
    if (player) assert(JSON.parse(player).x > 50)
    await hit(at('.spera-field'))
    assert(await match.evaluate((el) => document.activeElement === el))
    await hit(match)
    assert.equal(await match.getAttribute('aria-label'), 'Resume')
    console.log(width, 'dragging blue started the match')
  }

  try {
    for (const run of [office, lab, football])
      if (!process.argv[4] || process.argv[4] === run.name) await run()
    assert.deepEqual(problems, [])
  } finally {
    await snap('last')
    await page.close()
  }
}
withBrowser(async (browser) => {
  if (process.argv[5] !== 'mobile') await check(browser, 1440, false)
  if (process.argv[5] !== 'desktop') await check(browser, 390, true)
})
