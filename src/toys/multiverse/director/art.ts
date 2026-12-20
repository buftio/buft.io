import { artwork, questions } from './cards'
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
  c.font = size + 'px ' + face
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
  if (key === 'out') {
    shade(c, 607, 0.856)
    type(c, '“Put it out. Just once.”', x, 922, 84)
    return
  }
  const question = questions[key as keyof typeof questions]
  if (!question) throw Error('Unknown card ' + key)
  const size = square ? 134 : key === 'blink' ? 156 : 138
  c.save()
  c.translate(x, 514)
  c.scale(square ? 1.36 : 2.15, 1)
  const sky = c.createRadialGradient(0, 0, 10, 0, 0, 538)
  sky.addColorStop(0, '#10091ebe')
  sky.addColorStop(0.42, '#130d22a6')
  sky.addColorStop(0.78, '#0d082440')
  sky.addColorStop(1, '#10081f00')
  c.fillStyle = sky
  c.fillRect(-544, -544, 1088, 1088)
  c.restore()
  type(
    c,
    question,
    x - 2,
    532 + size * 0.34,
    size,
    'Fraunces,serif',
    '#fff1cd',
    -0.044,
  )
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
  await document.fonts.ready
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
