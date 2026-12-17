// Browser gestures in table coordinates. Both the CV still and the interaction
// checks carve the same block a visitor gets on arrival.
async function bench(page, touch = false) {
  const control = (s) => page.locator(s)
  const tap = (s) => (touch ? control(s).tap() : control(s).click())
  const { scale, cx, cy } = await page.locator('.carving').evaluate((el) => ({
    scale: parseFloat(el.style.getPropertyValue('--pitch')),
    cx: el.clientWidth / 2,
    cy: parseFloat(el.style.getPropertyValue('--stone-y')),
  }))
  const xy = ([x, y]) => [cx + x * scale, cy + y * scale]
  const client = touch ? await page.context().newCDPSession(page) : null
  async function stroke(path, hold) {
    for (const [i, pt] of path.entries()) {
      const [x, y] = xy(pt)
      if (client)
        await client.send('Input.dispatchTouchEvent', {
          type: i ? 'touchMove' : 'touchStart',
          touchPoints: [{ x, y }],
        })
      else {
        await page.mouse.move(x, y)
        if (!i) await page.mouse.down()
      }
    }
    if (hold) await hold()
    if (client)
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      })
    else {
      await page.mouse.up()
      await page.mouse.move(4, 94)
    }
  }
  const turn = () => tap('.rotate-stone')
  async function square() {
    await turn()
    await stroke([[0, 0]])
    await turn()
  }
  const cut = () => tap('.carving-rack button:first-child')
  const shape = () => tap('.carving-rack button:last-child')
  return { stroke, tap, turn, square, cut, shape, xy }
}

async function arch(controls) {
  const { square, turn, stroke, tap, shape, cut } = controls
  await square()
  for (const y of [-0.81, 0.81])
    await stroke([
      [-1.71, y],
      [2.18, y],
    ])
  await turn()
  await tap('.roll-up')
  await turn()
  for (const dir of [-1, 1])
    await stroke([
      [dir * 1.72, -0.63],
      [dir * 0.46, -2.084],
    ])
  await shape()
  const opening = [
    [-0.43, 1.67],
    [-0.43, -0.04],
    [-0.384, -0.231],
    [-0.246, -0.38],
    [0, -0.436],
    [0.246, -0.38],
    [0.384, -0.231],
    [0.43, -0.04],
    [0.43, 1.67],
    [0, 1.94],
  ]
  for (let j = 0; j < 7; j++)
    await stroke(j % 2 ? [...opening].reverse() : opening)
  for (let i = 0; i < 6; i++) await stroke([[0, -1.284]])
  await cut()
  for (const dir of [-1, 1]) {
    const side = (points) => stroke(points.map(([x, y]) => [x * dir, y]))
    await side([
      [0.994, 1.55],
      [0.994, 0.08],
      [0.946, -0.31],
      [0.756, -0.68],
      [0.498, -0.888],
    ])
    await side([
      [1.29, 1.55],
      [1.29, 0.31],
    ])
    for (const y of [1.29, 0.84, 0.375])
      await side([
        [1.24, y],
        [1.54, y - 0.33],
      ])
    await side([
      [0.53, -1.282],
      [0.935, -1.282],
    ])
    await side([
      [0.46, -1.024],
      [0.91, -0.756],
    ])
    await side([
      [0.46, -1.544],
      [0.662, -1.683],
    ])
  }
}
module.exports = { bench, arch }
