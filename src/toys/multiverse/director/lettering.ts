type Ink = CanvasRenderingContext2D
type Strokes = [width: number, ...strokes: string[]]

const letters: Record<string, Strokes> = {
  ' ': [32],
  '.': [21, 'M5 -4 Q5 -1 4 0'],
  S: [
    56,
    'M45 -63 C47 -82 9 -67 7 -54 Q5 -45 25 -36 C75 -16 16 3 3 -2 Q-1 -6 6 -10',
  ],
  A: [
    62,
    'M3 -1 Q10 -34 28 -74 Q30 -77 32 -71 L51 -1',
    'M4 -24 Q21 -25 46 -29',
  ],
  Y: [56, 'M3 -71 Q16 -55 25 -34 Q38 -57 48 -75', 'M25 -34 Q24 -13 23 0'],
  I: [27, 'M11 -73 L7 -3'],
  T: [49, 'M2 -69 Q28 -72 48 -72', 'M26 -69 Q24 -33 22 0'],
  L: [47, 'M9 -75 Q4 -7 6 -2 L40 -6'],
  O: [61, 'M30 -70 C4 -70 -7 -6 19 -1 C53 6 64 -75 30 -70 L26 -68'],
  U: [60, 'M7 -72 C7 -53 -2 -2 21 -1 Q48 4 49 -74'],
  D: [60, 'M9 -71 Q7 -44 7 0', 'M4 -69 C60 -85 72 -16 9 -3'],
  E: [49, 'M41 -72 L8 -69 L6 -2 L39 -5', 'M6 -34 Q19 -36 33 -36'],
  R: [59, 'M8 -70 Q5 -39 6 1', 'M3 -66 C42 -88 74 -45 10 -33 Q27 -27 49 0'],
  W: [76, 'M5 -71 Q9 -27 16 1 L37 -56 Q40 -28 50 -3 Q65 -54 69 -77'],
  C: [52, 'M46 -61 C43 -85 5 -67 5 -27 Q3 14 41 -9'],
  H: [60, 'M9 -68 L5 -2', 'M49 -72 Q47 -27 44 0', 'M6 -34 L46 -39'],
  M: [73, 'M4 -2 L10 -72 Q23 -57 32 -29 L60 -74 Q61 -46 61 0'],
  F: [47, 'M42 -72 L9 -69 L6 1', 'M5 -34 L35 -37'],
  B: [62, 'M9 -70 L6 -1', 'M3 -66 C42 -89 72 -50 9 -33 C68 -45 62 -5 7 -2'],
  N: [61, 'M5 -2 Q10 -53 9 -70 L46 -1 Q48 -51 51 -74'],
}

function nib(c: Ink, d: string, seed: number) {
  const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  curve.setAttribute('d', d)
  const len = curve.getTotalLength()
  const n = Math.ceil(len / 0.71)
  let prev = curve.getPointAtLength(0)
  c.beginPath()
  for (let i = 0; i <= n; i++) {
    const p = curve.getPointAtLength((i / n) * len)
    const dx = p.x - prev.x,
      dy = p.y - prev.y
    const pulse =
      1 + Math.sin(seed * 11 + i * 0.22) * 0.041 + Math.sin(i * 0.67) * 0.027
    const pressure =
      4.01 +
      0.61 * Math.sin(i * 0.04 + seed * 7) +
      (0.53 * dy) / Math.max(0.01, Math.hypot(dx, dy))
    const fade = 0.47 + 0.53 * Math.min(1, (n - i) / 17, i / 8)
    const r = len < 9 ? 5.11 : pulse * pressure * fade
    c.moveTo(p.x + r, p.y)
    c.arc(p.x, p.y, r, 0, Math.PI * 2)
    prev = p
  }
  c.fill()
}
export function handwritten(c: Ink, text: string) {
  const sheet = document.createElement('canvas')
  sheet.width = 2260
  sheet.height = 456
  const pen = sheet.getContext('2d')!
  pen.translate(1130, 296)
  pen.scale(1.91, 2.04)
  const line = [...text.toUpperCase()].map((letter) => letters[letter])
  const width = line.reduce((sum, [w]) => sum + w + 4, 0)
  pen.translate(-width / 2, 0)
  pen.transform(1, 0, -0.024, 1, 0, 0)
  pen.fillStyle = '#fff2d3'
  for (const [i, [w, ...strokes]] of line.entries()) {
    pen.save()
    pen.translate(0, 2.02 * Math.sin(i * 2.11))
    pen.rotate(0.044 * Math.sin(i * 5.18))
    pen.scale(1, 1 + 0.041 * Math.sin(i * 2.67))
    strokes.forEach((d, k) => nib(pen, d, i * 9 + k))
    pen.restore()
    pen.translate(w + 4, 0)
  }
  c.save()
  c.shadowColor = '#1b0915'
  c.shadowBlur = 11
  c.shadowOffsetY = 3
  c.drawImage(sheet, -565, -148, 1130, 228)
  c.restore()
  return width
}
