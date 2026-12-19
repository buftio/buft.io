import {
  atX,
  atZ,
  between,
  edge,
  height,
  width,
  pools,
  spring,
  span,
  length,
  Channels,
  type Point,
} from './channels'
import type { View, Frame } from './playing'

const tau = 2 * Math.PI
const ink = '#241d31'
const gold = '#ffc070'
const blue = '#54d0d2'
const xMill = { x: -3.5, z: 1.19 }

// Same ground, carving and propagation in a top-down view for a browser
// without a working WebGL context. One grid cell is one pixel of the relief.
export function etching(canvas: HTMLCanvasElement, net: Channels): View {
  const c = canvas.getContext('2d')!
  const tile = document.createElement('canvas')
  tile.width = width
  tile.height = height
  const ctx = tile.getContext('2d')!
  const pixels = ctx.createImageData(width, height)
  let rect = canvas.getBoundingClientRect()
  let scale = 1,
    w = 0,
    h = 0,
    dpr = 1
  let last = -1,
    until = 0
  function resize() {
    rect = canvas.getBoundingClientRect()
    w = rect.width
    h = rect.height
    dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = w * dpr
    canvas.height = h * dpr
    scale = Math.min(w / 8.14, h / 8.7)
  }
  resize()
  function local(x: number, y: number) {
    return {
      x: (x - rect.left - w / 2) / scale - 0.278,
      z: (y - rect.top - h / 2) / scale - 0.24,
    }
  }

  function relief(t: number) {
    if (last === net.version && until < 0) return
    last = net.version
    until = -1
    for (let i = 0; i < width * height; i++) {
      const x = atX(i),
        z = atZ(i),
        shore = edge(x, z)
      const d = net.surface[i * 3]
      const arrival = net.arrival[i]
      const wet = arrival <= t
      if (Number.isFinite(arrival) && !wet) until = Math.max(until, arrival)
      const k = 4 * i
      const n =
        7 * Math.sin(i * 412.62) +
        9 * Math.sin(4 * x + z) +
        16 * Math.exp(-28 * shore)
      const color = wet
        ? [58, 192 + 17 * d, 201 + 21 * d]
        : [86 - 56 * d, 84 - 57 * d, 103 - 61 * d]
      for (let j = 0; j < 3; j++) pixels.data[k + j] = color[j] + n
      pixels.data[k + 3] = shore > 0 ? 255 : 0
    }
    ctx.putImageData(pixels, 0, 0)
  }
  function oval(
    x: number,
    z: number,
    r: number,
    s: number,
    fill: string,
    theta = 0,
  ) {
    c.beginPath()
    c.ellipse(x, z, r, s, theta, 0, tau)
    c.fillStyle = fill
    c.fill()
  }
  function ring(p: Point, r: number, tone: string, stroke = 0.02) {
    c.beginPath()
    c.arc(p.x, p.z, r, 0, tau)
    c.strokeStyle = tone
    c.lineWidth = stroke
    c.stroke()
  }
  function line(
    x: number,
    z: number,
    u: number,
    v: number,
    tone: string,
    stroke = 0.04,
  ) {
    c.beginPath()
    c.moveTo(x, z)
    c.lineTo(u, v)
    c.strokeStyle = tone
    c.lineWidth = stroke
    c.stroke()
  }
  function render({ now, still, pointer, start, taps }: Frame) {
    const t = still ? 0 : now,
      lit = net.fills.map((time) => time <= now)
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    const bg = c.createRadialGradient(
      w * 0.41,
      h * 0.17,
      0,
      w * 0.51,
      h * 0.32,
      Math.max(w, h) * 0.83,
    )
    bg.addColorStop(0, lit.every(Boolean) ? '#7551a2' : '#d96b49')
    bg.addColorStop(0.54, '#302342')
    bg.addColorStop(1, '#160c21')
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.translate(w / 2 + 0.278 * scale, h / 2 + 0.24 * scale)
    c.scale(scale, scale)
    for (let j = 0; j < 57; j++) {
      const x = Math.sin(j * 293) * 6,
        z = Math.cos(j * 71) * 7
      line(x, z, x + 0.42 + 0.125 * Math.cos(t + j * 2), z, '#ffd5942a', 0.023)
    }
    relief(now)
    c.shadowColor = '#190d20'
    c.shadowOffsetY = scale * 0.27
    c.shadowBlur = scale * 0.34
    c.drawImage(tile, -span / 2, -length / 2, span, length)
    c.shadowOffsetY = c.shadowBlur = 0
    for (const p of [spring, ...pools]) {
      ring(p, p.radius + 0.06, '#d99459', 0.035)
      ring(p, p.radius + 0.126, '#cc8744', 0.013)
      if (net.wet(p, now))
        ring(p, p.radius * 0.62 + 0.032 * Math.cos(t * 4), '#ceffff91', 0.027)
    }
    const x = spring.x
    for (const sign of [-1, 1])
      line(x + sign * 0.86, -2.26, x + sign * 0.79, -3.44, '#963e2a', 0.148)
    line(x - 1.21, -3.16, x + 1.21, -3.16, '#dc6840', 0.124)
    line(x - 1.37, -3.41, x + 1.37, -3.41, ink, 0.195)
    line(x - 1.39, -3.48, x + 1.39, -3.48, gold, 0.037)
    oval(x, -2.82, 0.361, 0.361, '#ffcd63')
    line(x, -2.55, x, -2.23, '#b8ffff', 0.182)
    line(2.21, -1.94, 2.64, -2.77, '#482433', 0.125)
    for (let j = 0; j < 77; j++) {
      oval(
        2.25 + Math.cos(j * 13) * 0.75,
        -2.8 + 0.38 * Math.sin(j * 103),
        0.24,
        0.15,
        ['#8e2440', '#f88e2b', '#e94e19'][j % 3],
        j,
      )
    }
    const [bath, , flower] = pools
    const wet = lit[0],
      u = bath.x + (wet ? 0.09 : 0.63),
      v = bath.z - (wet ? 0.14 : 0.354) + Math.cos(t * 3) * 0.016
    oval(u + 0.325, v - 0.114, 0.24, 0.062, '#ec6125', -0.28)
    oval(u, v, 0.313, 0.246, '#ff9535')
    oval(u + 0.064, v - 0.073, 0.267, 0.166, ink, -0.31)
    oval(u - 0.164, v - 0.14, 0.222, 0.221, ink)
    oval(u - 0.204, v - 0.258, 0.158, 0.075, '#fff2c5')
    oval(u - 0.262, v - 0.132, 0.047, 0.049, gold)
    oval(u - 0.25, v - 0.14, 0.033, 0.03, ink)
    oval(u - 0.399, v - 0.071, 0.1, 0.036, '#ffaf4e', -0.12)
    if (now - taps[0] < 0.53 && !still)
      ring(bath, 0.06 + now - taps[0], '#ffe7b5')
    const r = lit[2] ? 0.314 : 0.128
    for (let i = 0; i < 11; i++) {
      const a = (tau * i) / 11
      oval(
        flower.x + Math.cos(a) * r,
        flower.z + Math.sin(a) * r,
        r * 1.09,
        r * 0.43,
        i % 2 ? '#ffb3a4' : '#ff8867',
        a,
      )
    }
    oval(flower.x, flower.z, 0.13, 0.13, gold)
    line(-3.06, 1.18, -3.56, 1.18, net.spill <= now ? blue : ink, 0.174)
    ring(xMill, 0.393, '#834122', 0.128)
    ring(xMill, 0.41, gold, 0.032)
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8 + (t >= net.spill ? t * 1.74 : 0)
      line(
        xMill.x,
        xMill.z,
        xMill.x + 0.47 * Math.cos(a),
        xMill.z + 0.47 * Math.sin(a),
        gold,
        0.046,
      )
    }
    oval(xMill.x, xMill.z, 0.098, 0.098, ink)
    if (pointer) ring(pointer, 0.157, '#ffecc7')
    if (start) ring(start, 0.23, '#93ffff')
  }
  return {
    pick: local,
    resize,
    render,
    hit(x, y) {
      const p = local(x, y)
      if (between(p, xMill) < 0.56) return 1
      if (between(p, { x: 1.03, z: -0.79 }) < 0.367) return 0
      return pools.findIndex((b) => between(b, p) < b.radius)
    },
    chips() {},
    wave() {},
    dispose() {},
  }
}
