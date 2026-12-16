// The surface engraving wears away under the chisel. A second layer of
// gilding follows the halo, columns and plinth of the relief beneath it.
export function gilding({ W, H, fig }) {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.translate(W / 2, fig.top)
  ctx.scale(fig.size / 400, fig.size / 400)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const line = (d, width = 1) => {
    ctx.lineWidth = width
    ctx.stroke(new Path2D(d))
  }
  const star = (x, y, r) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(r, r)
    ctx.fill(
      new Path2D('M0-1Q.05-.13 .68 0Q.05 .13 0 1Q-.05 .13-.68 0Q-.05-.13 0-1'),
    )
    ctx.restore()
  }
  const ring = (x, y, r, width = 1) => {
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  const mask = () => {
    const pixels = ctx.getImageData(0, 0, W, H).data
    const alpha = new Uint8Array(W * H)
    for (let i = 0; i < alpha.length; i++) alpha[i] = pixels[4 * i + 3]
    return alpha
  }
  for (const r of [146, 151, 163]) {
    line(`M${-r} 395V168a${r} ${r} 0 0 1 ${2 * r} 0V395`, r === 151 ? 2 : 1)
  }
  line('M-163 396H163M-135 401H135M-78 406H78', 1.6)
  ctx.save()
  ctx.translate(0, 168)
  for (let i = 0; i <= 72; i++) {
    if (i % 6 === 0) star(-157, 0, 6)
    else line(`M-154 0H${i % 3 ? -156 : -160}`, 1.28)
    ctx.rotate(Math.PI / 72)
  }
  ctx.restore()
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    star(147, 44, 13)
    star(128, 27, 5)
    ring(147, 44, 16)
    line(
      'M170 57v30m-5-23v15M131 17h-24m14 4h-17M175 173v168l-5 13v21m-5 7 9 7 5-17',
    )
    for (let i = 0; i < 6; i++) {
      const y = 184 + i * 38
      star(157, y, 6)
      line(`M157 ${y + 9}v19`, 1.8)
    }
    ctx.restore()
  }
  const trim = mask()
  ctx.clearRect(-220, -50, 440, 510)

  // A small version of the lake's doorway, centred in the cutting area.
  ring(0, 198, 52)
  ring(0, 198, 49, 0.7)
  ring(0, 188, 12, 2)
  line(
    'M-43 220-20 199 1 214 20 202 41 218M-28 222h54M-14 229h27M-5 235H5',
    1.7,
  )
  star(0, 130, 9)
  star(0, 266, 9)
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * (i + 0.5)) / 8
    const ux = Math.cos(a),
      uy = Math.sin(a)
    line(`M${ux * 56} ${198 + uy * 56}l${ux * 5} ${uy * 5}`)
  }
  const seal = mask()
  ctx.clearRect(-220, -50, 440, 510)
  ring(0, 132, 64, 3)
  ring(0, 132, 68)
  for (let i = 0; i < 35; i++) {
    const a = (2 * Math.PI * i) / 35
    const x = Math.cos(a),
      y = Math.sin(a)
    if (y > 0.7) continue
    line(
      `M${73 * x} ${132 + 73 * y}l${x * (i % 2 ? 6 : 14)} ${y * (i % 2 ? 6 : 14)}`,
      1.4,
    )
  }
  line('M-94 349H94M-87 371H87M-46 376H46', 1.8)
  for (let x = -80; x <= 80; x += 16) star(x, 360, 5)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    line('M116 80V359M109 113h14m-14 5h14m-14 210h14m-14 5h14', 1.6)
    line('M45 254Q51 273 27 285L2 294Q42 300 62 307')
    line('M14 204Q18 219 0 231M41 241Q44 255 20 268')
    ctx.restore()
  }
  return { trim, seal, gold: mask() }
}
