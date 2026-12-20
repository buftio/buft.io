import { artwork } from './cards'
import { star } from './crest'
import { engrave, title } from './titles'

type Ink = CanvasRenderingContext2D
const brass = '#ffce86',
  cream = '#fff4d9'
function shade(c: Ink, y: number, opacity = 0.67, high = false) {
  const end = high ? 0 : 1080
  const g = c.createLinearGradient(0, y, 0, end)
  g.addColorStop(0, 'rgba(10,4,16,0)')
  g.addColorStop(0.83, 'rgba(10,4,16,' + opacity + ')')
  g.addColorStop(1, 'rgba(5,1,10,' + (opacity + 0.08) + ')')
  c.fillStyle = g
  c.fillRect(0, Math.min(y, end), c.canvas.width, Math.abs(y - end))
}
function type(
  c: Ink,
  words: string,
  x: number,
  y: number,
  size: number,
  face = 'Fraunces,serif',
  ink = cream,
  tracking = -0.018,
) {
  c.font = (face.startsWith('Georgia') ? 'italic ' : '') + size + 'px ' + face
  c.letterSpacing = tracking * size + 'px'
  c.fillStyle = ink
  c.textAlign = 'center'
  c.shadowColor = '#0c0412ec'
  c.shadowBlur = 19
  c.shadowOffsetY = 2
  c.strokeStyle = '#24101b98'
  c.lineWidth = 0.973
  c.strokeText(words, x, y)
  c.fillText(words, x, y)
  c.shadowBlur = 0
  c.shadowOffsetY = 0
  return c.measureText(words).width
}
function scratch(c: Ink, value: string, progress: number) {
  shade(c, 642, 0.72)
  c.translate(960, 903)
  c.rotate(-0.036)
  const w = type(c, value, 0, 0, 109, 'Georgia,serif', '#fff1cf', -0.037) + 99
  if (!progress) return
  c.save()
  c.beginPath()
  c.rect(-w / 2, -118, w * progress * 0.25 + 5, 159)
  c.clip()
  c.scale(w / 830, 1)
  const line = new Path2D(
    'M-414 -25Q-390 -38 -262 -33Q112 -32 231 -47L402 -55Q423 -52 410 -47Q357 -45 310 -39L54 -34Q-46 -24 -284 -25Q-374 -25 -414 -21Z',
  )
  c.fillStyle = '#ff743b'
  c.shadowColor = '#60091c'
  c.shadowBlur = 11
  c.fill(line)
  c.shadowBlur = 0
  c.lineWidth = 2.394
  c.strokeStyle = '#ffb755'
  c.stroke(
    new Path2D('M-393 -21 Q-111 -36 79 -37L397 -53M-266 -38Q48 -16 351 -33'),
  )
  c.restore()
}
function tally(c: Ink, safe: boolean) {
  shade(c, 610, 0.78)
  const x = 540
  const number = safe ? '499,632' : '499,631'
  for (let j = 0; j < 7; j++) {
    const offset = j > 3 ? -44 : 0
    const pos = x + (j - 3) * 81 + offset + (j === 3 ? -22 : 22)
    type(
      c,
      number[j],
      pos,
      848,
      132,
      'Fraunces,serif',
      j === 6 ? brass : cream,
      0,
    )
  }
  type(c, 'villagers safe', 540, 936, 61, 'Fraunces,serif', cream, 0.012)
}
function names(c: Ink, key: string, square: boolean) {
  const x = c.canvas.width / 2
  const guess = key.slice(0, -1)
  if (guess === 'burn' || guess === 'watch' || guess === 'louder') {
    return scratch(
      c,
      {
        burn: 'Burn it out.',
        watch: 'Watch it myself.',
        louder: 'Say it louder.',
      }[guess],
      Number(key.at(-1)),
    )
  }
  if (key === 'safe' || key === 'lost') return tally(c, key === 'safe')
  if (key === 'out' && !square) {
    c.save()
    c.translate(1516, 737)
    c.scale(1.9, 1)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 328)
    g.addColorStop(0, '#0a0311e9')
    g.addColorStop(0.62, '#080411a6')
    g.addColorStop(1, '#04031400')
    c.fillStyle = g
    c.fillRect(-350, -350, 700, 700)
    c.restore()
    type(c, '“Put it out.', 1507, 733, 84)
    type(c, 'Just once.”', 1507, 824, 84)
    return
  }
  if (key === 'nights') {
    shade(c, 774, 0.451)
    type(c, '3,653 nights.', x, 922, 61, 'Fraunces,serif', cream, 0.034)
    return
  }
  if (key === 'out') {
    shade(c, 607, 0.856)
    type(c, '“Put it out. Just once.”', x, 922, 84)
    return
  }
  if (key === 'worlds') {
    shade(c, 694, 0.781)
    type(c, 'Nine worlds are going dark.', x, 946, 69)
    return
  }
  if (key === 'blink') {
    shade(c, 684, 0.67)
    type(c, 'Don’t blink.', x, 932, 111)
    return
  }
  const story: Record<string, [string, number]> = {
    once: ['He blinked once.', 86],
    water: ['Something crossed the water.', 84],
    great: ['“Great Eye. The lamps won’t stay lit.”', 72],
    castle: ['The last lit castle.', 89],
  }
  const [text, size] = story[key]
  shade(c, 686, 0.737)
  const span = type(c, text, x, 937, size)
  if (key !== 'great')
    for (const q of [-1, 1])
      star(c, x + q * (span / 2 + 53), 909, 9, 0.752, brass)
}
function mask(c: Ink, amount: number) {
  const width = c.canvas.width
  const h = 1080
  const aperture = 1 - amount
  function edge(u: number, up: boolean) {
    const x = 0.692 * (2 * u - 1)
    const top = 0.29 - 0.46 * x * x + 0.015 * Math.sin(x * 4 + 1) - 0.035 * x
    const bottom = -0.233 + 0.316 * x * x - 0.035 * x + 0.009 * Math.sin(x * 8)
    const shut = 0.394 - 0.038 * x * x
    const rim = (up ? top : bottom) * 1.54
    return h * (0.5 - shut * (1 - aperture) * 0.068 - aperture * rim)
  }
  c.fillStyle = '#000'
  c.shadowColor = '#000'
  c.shadowBlur = 13
  for (const up of [true, false]) {
    const y = up ? -30 : h + 30
    c.beginPath()
    c.moveTo(-2, y)
    for (let i = -1; i <= 301; i++)
      c.lineTo((width * i) / 300, edge(i / 300, up))
    c.lineTo(width + 2, y)
    c.closePath()
    c.fill()
  }
}
export async function art(
  send: (name: string, canvas: HTMLCanvasElement) => Promise<void>,
) {
  await Promise.all(
    ['Fraunces', 'Manrope'].map(async (name) => {
      const path = name === 'Fraunces' ? 'fraunces-light' : 'manrope-regular'
      const face = await new FontFace(
        name,
        'url(/fonts/' + path + '.woff2)',
      ).load()
      document.fonts.add(face)
    }),
  )
  const canvas = document.createElement('canvas')
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  const layers = artwork()
  for (const layer of layers) {
    const [edit, key] = layer.split('-'),
      square = edit === 'x'
    canvas.width = square ? 1080 : 1920
    canvas.height = 1080
    if (key.startsWith('lid')) mask(c, Number(key.slice(3)) * 0.01)
    else if (['title', 'closed', 'play'].includes(key)) {
      title(c, square, key)
      engrave(c)
    } else names(c, key, square)
    await send(layer + '.png', canvas)
  }
  return layers.length
}
