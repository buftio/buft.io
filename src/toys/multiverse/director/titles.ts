import { crest, star } from './crest'
type Ink = CanvasRenderingContext2D
const gold = ['#fff7cd', '#ffc061', '#ed9141', '#b85227', '#f5bf65']
const ice = ['#fffdf3', '#ffe9ba', '#ffeac7', '#e8ad70', '#c17843']
function gilt(c: Ink, y: number, size: number, value: string, hand = false) {
  const tones = hand ? gold : ice
  const fill = c.createLinearGradient(0, y - size * 0.737, 0, y + size * 0.025)
  tones.forEach((t, i) => fill.addColorStop([0, 0.29, 0.47, 0.87, 1][i], t))
  c.font =
    (hand ? 'italic ' : '') +
    size +
    'px ' +
    (hand ? 'Georgia,serif' : 'Fraunces,serif')
  c.textAlign = 'center'
  c.letterSpacing = -size * (hand ? 0.069 : 0.066) + 'px'
  c.lineJoin = 'round'
  const x = c.canvas.width / 2 - size * 0.03
  c.fillStyle = '#662f19'
  c.lineWidth = size * 0.012
  c.strokeStyle = '#5b3117'
  c.shadowColor = hand ? '#ff791766' : '#ed7a2061'
  c.shadowBlur = size * 0.184
  c.strokeText(value, x, y + 2)
  c.fillText(value, x, y + 2)
  c.shadowBlur = 0
  c.strokeStyle = hand ? '#ffcc77' : '#ffe2b1'
  c.lineWidth = size * 0.0062
  c.strokeText(value, x, y - 0.93)
  c.fillStyle = fill
  c.fillText(value, x, y)
  c.letterSpacing = '0px'
}
function flourish(c: Ink, x: number, y: number, width: number) {
  for (const dx of [-1, 1]) {
    c.save()
    c.translate(x, y)
    c.scale(dx, 1)
    c.translate(width, 0)
    c.fillStyle = '#f7ab5a'
    c.fill(new Path2D('M3 0L71 -1.3Q93 1 141 0L71 1.2Z'))
    c.strokeStyle = '#d8803d'
    c.lineWidth = 0.92
    c.stroke(new Path2D('M6 0Q32 6 48 6L97 6 M80 10L103 6L80 2'))
    star(c, 0, 0, 8.284, 0.926, '#ffda8b')
    star(c, 116, 0, 3.917, 0.88, '#ffcc78')
    c.restore()
  }
}
export function title(c: Ink, square: boolean, key: string) {
  const x = c.canvas.width / 2
  c.fillStyle = '#000'
  c.fillRect(0, 0, 2 * x, 1080)
  c.save()
  crest(c, x, square ? 166 : 150, key === 'closed', square ? 1.087 : 1.028)
  const y = square ? 391 : 368
  gilt(c, y, square ? 195 : 189, 'Someone')
  gilt(c, y + 166, 173, 'Always', true)
  flourish(c, x, y + 108, 273)
  gilt(c, y + 340, 192, 'Blinks')
  c.restore()
  if (key === 'title') return
  c.fillStyle = '#fff1d4'
  c.textAlign = 'center'
  if (!square) {
    c.font = '56px Fraunces,serif'
    c.letterSpacing = '-.86px'
    c.fillText('Nine worlds. One night. Don’t blink.', x, 847)
    c.letterSpacing = '.65px'
    c.font = '35px Manrope,sans-serif'
    c.fillStyle = '#e8bc85'
    const action = 'Play it in your browser',
      site = 'buft.io/play/multiverse'
    const a = c.measureText(action).width,
      b = c.measureText(site).width
    c.fillText(action, x - b * 0.5 - 24, 939)
    star(c, x + 0.5 * (a - b), 926, 7.6, 0.894, '#ffbc6c')
    c.fillStyle = '#fff2cc'
    c.fillText(site, x + a * 0.5 + 24, 939)
  } else {
    c.font = '50px Manrope,sans-serif'
    c.fillStyle = '#f9d496'
    c.letterSpacing = '1.24px'
    c.fillText('buft.io/play/multiverse', x, 894)
  }
}
export function engrave(c: Ink) {
  const w = c.canvas.width,
    h = c.canvas.height
  const art = c.getImageData(0, 0, w, h)
  const rgba = art.data
  let s = 65247
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0
      if (rgba[k] === 0 || y > 792) continue
      const grain = (s / 4294967296 - 0.5) * 0.087
      const light =
        0.047 * Math.cos(y * 0.027 + x * 0.013) +
        0.016 * Math.sin(y * 0.062 + x * 0.787)
      const patina = grain + light
      rgba[k] *= 1 + patina * 0.64
      rgba[k + 1] *= 1 + patina
      rgba[k + 2] *= 1 + patina * 1.34
    }
  }
  c.putImageData(art, 0, 0)
}
