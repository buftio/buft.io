type Ink = CanvasRenderingContext2D
const gold = '#ffc172'
const leaf = '#ffebbc'
const tau = Math.PI * 2
function shape(c: Ink, d: string, line = 1, color = gold, fill = false) {
  const path = new Path2D(d)
  c.lineWidth = line
  c.strokeStyle = c.fillStyle = color
  if (fill) c.fill(path)
  else c.stroke(path)
}
export function star(
  c: Ink,
  x: number,
  y: number,
  r: number,
  thin = 0.42,
  tint = leaf,
) {
  c.save()
  c.translate(x, y)
  c.scale(thin * r, r)
  shape(
    c,
    'M0 -1Q .12 -.09 1 0Q .12 .1 0 1Q-.12 .09 -1 0Q-.12 -.09 0 -1Z',
    0,
    tint,
    true,
  )
  c.restore()
}
function arc(
  c: Ink,
  x: number,
  y: number,
  r: number,
  a: number,
  b: number,
  w: number,
  tint: string,
) {
  c.beginPath()
  c.arc(x, y, r, a, b)
  c.lineWidth = w
  c.strokeStyle = tint
  c.stroke()
}
function wreath(c: Ink) {
  for (let j = 0; j < 2; j++) {
    c.save()
    c.scale(j ? -1 : 1, 1)
    shape(
      c,
      'M-14 37 Q-47 39 -71 13 Q-48 11 -37 19 M-19 41 Q-64 42 -94 26 Q-70 24 -63 26',
      1.64,
    )
    shape(c, 'M-7 42 Q-32 41 -49 24 Q-18 30 -7 42Z', 0.85, leaf)
    shape(c, 'M-43 44Q-75 46 -113 34 L-90 32', 0.75)
    shape(c, 'M-101 0 H-167 M-103 4 H-149', 1.26)
    star(c, -171, 0, 6, 0.8, gold)
    star(c, -113, 0, 4, 0.7)
    c.restore()
  }
}
function pupil(c: Ink) {
  const g = c.createRadialGradient(0, 0, 1, 0, 0, 34)
  g.addColorStop(0, '#ffc884')
  g.addColorStop(0.43, '#ab572179')
  g.addColorStop(1, '#80331100')
  c.fillStyle = g
  c.fillRect(-36, -36, 72, 72)
  arc(c, 0, 0, 19, 0, tau, 1.63, leaf)
  arc(c, 0, 0, 16, 0, tau, 0.88, gold)
  for (let i = 0; i < 30; i++) {
    c.rotate(tau / 30)
    shape(c, 'M0 -16L0 -13', 0.62, leaf)
  }
  c.shadowColor = gold
  c.shadowBlur = 8
  shape(
    c,
    'M0 10Q-9 6 -4 -2Q-1 -6 -2 -14Q6 -10 6 -2L9 -4Q12 6 0 10Z',
    0,
    '#ffedab',
    true,
  )
  shape(c, 'M0 10Q-3 6 1 1Q7 8 0 10Z', 0, '#ffffff', true)
  c.shadowBlur = 0
}
export function crest(c: Ink, x: number, y: number, closed: boolean, zoom = 1) {
  c.save()
  c.translate(x, y)
  c.scale(zoom, zoom)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (let i = -13; i <= 13; i++) {
    const a = i * 0.106
    const r = (i % 3 === 0 ? 8 : 3) + (i % 2 === 0 ? 4 : 0)
    c.save()
    c.rotate(a)
    shape(c, `M0 -54L0 ${-54 - r}`, i % 3 ? 1.14 : 1.82, i % 2 ? gold : leaf)
    c.restore()
  }
  arc(c, 0, 0, 49, -2.696, -0.443, 1, gold)
  arc(c, 0, 0, 44, -2.514, -0.628, 0.86, '#cf9247')
  c.setLineDash([0.2, 4.55])
  arc(c, 0, 0, 40, -2.735, -0.406, 1.65, gold)
  arc(c, 0, 0, 54, 0.98, 2.16, 1.76, gold)
  c.setLineDash([])
  star(c, 0, -68, 15, 0.543)
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.283
    if (i !== 4) star(c, Math.sin(a) * 76, -Math.cos(a) * 76, 4.42, 0.71, gold)
  }
  wreath(c)
  if (!closed) {
    shape(
      c,
      'M-76 1Q-23 -43 19 -28Q43 -20 76 1Q24 -33 2 -25Q-27 -29 -76 1Z',
      1.14,
      leaf,
      true,
    )
    shape(c, 'M-76 0 Q0 -54 76 0 Q0 54 -76 0Z', 2, leaf)
    shape(c, 'M-72 .5 Q0 64 72 .5', 0.86, gold)
    pupil(c)
  } else {
    shape(c, 'M-76 -4 Q0 42 76 -4 Q0 56 -76 -4Z', 1.6, leaf, true)
    for (let i = -4; i <= 4; i++) {
      const xx = i * 14,
        yy = 21 - xx * xx * 0.0044
      c.beginPath()
      c.moveTo(xx, yy)
      c.lineTo(xx + i * 1.32, yy + 7)
      c.strokeStyle = gold
      c.lineWidth = 1.43
      c.stroke()
    }
  }
  star(c, 0, 59, 9, 0.74, gold)
  c.restore()
}
