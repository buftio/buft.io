import { spawnSync } from 'node:child_process'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import {
  cut,
  duration,
  rate,
  slate,
} from '../../src/toys/multiverse/director/edit.ts'
import { layer } from '../../src/toys/multiverse/director/cards.ts'

const picks = {
  main: {
    eye: 56,
    step: 48,
    lotus: [13, 76],
    loss: [13, 109],
    cloak: [14, 143],
    wick: [16, 111, 187],
    iris: 24,
    sand: 38,
    cord: [13, 101],
    fork: [19, 89],
    turf: 31,
    kick: [31, 119],
    empty: 17,
    stands: 32,
    coin: 105,
    arch: 67,
    train: 37,
    wings: 79,
    beacon: [43, 83],
    four: 56,
    desk: 31,
    stamp: 49,
    aiko: 40,
    lanes: 58,
    bird: 49,
    visitor: 18,
    bottles: [7, 77],
    gaze: [12, 51],
    one: 59,
    castle: 79,
    wall: 56,
    wave: 16,
    place: 21,
    again: 19,
    two: 19,
    child: 29,
    jar: 31,
    maw: 36,
    ring: 113,
    sweep: 37,
    breach: 101,
    grip: 62,
    wait: 188,
    snuff: 17,
    tracks: [114, 222],
    bell: [0, 100],
    shuttle: 26,
    rafters: 39,
    sailors: 23,
    moth: 10,
    leap: 13,
    blast: 9,
    song: 19,
    beads: 14,
    laugh: 17,
    feast: [3, 49],
    diamond: 6,
    sail: 31,
    rise: [56, 140],
    nine: 21,
    title: [6, 162],
    shut: 43,
  },
  x: {
    pig: 32,
    gone: 38,
    step: 40,
    fall: [3, 89],
    cord: [6, 41],
    kick: 42,
    arch: 31,
    gatekeeper: 6,
    beacon: 12,
    stamp: 36,
    gaze: 36,
    stranger: 5,
    shuttle: 23,
    outposts: [45, 87],
    grip: 16,
    wait: 49,
    snuff: 13,
    bell: [0, 54],
    title: 17,
    shut: 19,
  },
}
const pad = (n, digits = 2) => String(n).padStart(digits, '0')
function timecode(f) {
  return [Math.floor(f / (rate * 60)), Math.floor(f / rate) % 60, f % rate]
    .map((v) => pad(v))
    .join(':')
}

export function selections(edit) {
  const shots = []
  let previous,
    start,
    index = 0
  for (let f = 0; f < duration[edit]; f++) {
    const { id } = cut(edit, f)
    if (id === previous) continue
    previous = id
    start = f
    index++
    const shot = edit === 'main' ? slate(id).number : pad(index)
    const points = [picks[edit][id]].flat()
    for (const [n, offset] of points.entries()) {
      const frame = start + offset
      const { id: actual, black, mask, source } = layer(edit, frame)
      if (actual !== id || black || mask)
        throw Error('Select a clean frame from ' + id)
      const label = shot + (points.length === 1 ? '' : '.' + (n + 1))
      const file = [pad(shots.length + 1), id, pad(frame, 4)].join('-') + '.png'
      shots.push({
        shot: label,
        id,
        frame,
        source,
        time: timecode(frame),
        file,
      })
    }
  }
  return shots
}
function header(edit, width, count) {
  const text = edit === 'main' ? 'MAIN CUT   /   01:30' : 'X CUT   /   00:18'
  const shape = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="116" viewBox="0 0 ${width} 116">
    <g transform="translate(64,52)" fill="none" stroke="#eeba72" stroke-width="1.8">
      <path d="M-53,0 Q0,-48 53,0 Q0,48 -53,0 M-42,-17 Q0,-50 42,-17 M-30,23 Q0,36 30,23" />
      <circle cx="0" cy="0" r="19"/><path fill="#f6cd84" d="M0,-13 Q1,-1 12,0 Q1,1 0,13 Q-1,1 -12,0 Q-1,-1 0,-13Z"/>
    </g>
    <text x="147" y="68" fill="#ffe7bf" font-family="Georgia, serif" font-size="46">Someone <tspan font-style="italic" fill="#f8b76f">Always</tspan> Blinks</text>
    <g text-anchor="end" font-family="Helvetica, sans-serif" font-weight="600" x="${width - 8}">
      <text x="${width - 7}" y="48" fill="#f4c583" font-size="21" letter-spacing="3">${text}</text>
      <text x="${width - 7}" y="78" fill="#b5acaa" font-size="16" letter-spacing="2">${count} FRAMES SELECTED   /   60 FPS</text>
    </g>
    <path d="M0,104 L${width},104" fill="none" stroke="#785433"/>
  </svg>`
  return Buffer.from(shape)
}
function caption(width, entry) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="37">
    <text x="2" y="23" font-size="16" fill="#ffce89" font-family="Helvetica, sans-serif" font-weight="600" letter-spacing="1.4">${entry.shot}  <tspan dx="7" fill="#e2ddd6">${entry.id.toUpperCase()}</tspan></text>
    <text text-anchor="end" x="${width - 1}" y="23" fill="#b9afaa" font-size="16" font-family="Menlo, monospace">${entry.time}</text></svg>`)
}
async function sheet(root, folder, edit, shots) {
  const cols = edit === 'main' ? 6 : 4
  const w = edit === 'main' ? 400 : 426
  const h = edit === 'main' ? 225 : w
  const margin = 38,
    space = 14
  const inside = cols * (w + space) - space
  const width = inside + margin * 2
  const height = 150 + Math.ceil(shots.length / cols) * (h + 43) + margin
  const cells = [
    { input: header(edit, inside, shots.length), left: margin, top: 17 },
  ]
  for (const [i, entry] of shots.entries()) {
    const left = margin + (i % cols) * (w + space)
    const top = 150 + Math.floor(i / cols) * (h + 43)
    const input = await sharp(path.join(folder, entry.file))
      .resize(w, h)
      .png()
      .toBuffer()
    cells.push(
      { input, left, top },
      { input: caption(w, entry), left, top: top + h },
    )
  }
  await sharp({ create: { width, height, channels: 3, background: '#110f15' } })
    .composite(cells)
    .jpeg({ quality: 95, chromaSubsampling: '4:4:4' })
    .toFile(path.join(root, edit + '-contact.jpg'))
}
export async function stills(root, edit) {
  const folder = path.join(root, 'stills', edit)
  await mkdir(folder, { recursive: true })
  const shots = selections(edit)
  const select = shots.map((s) => 'eq(n,' + s.frame + ')').join('+')
  const temp = path.join(root, 'work', edit + '-proof-')
  const result = spawnSync('ffmpeg', [
    '-y',
    '-v',
    'error',
    '-i',
    path.join(root, edit + '.mp4'),
    '-an',
    '-vf',
    "select='" +
      select +
      "',scale=in_color_matrix=bt709:out_range=full,format=rgb24",
    '-fps_mode',
    'vfr',
    '-compression_level',
    '3',
    temp + '%03d.png',
  ])
  if (result.error) throw result.error
  if (result.status !== 0) throw Error(result.stderr.toString())
  for (const [i, s] of shots.entries())
    await rename(temp + pad(i + 1, 3) + '.png', path.join(folder, s.file))
  await writeFile(
    path.join(folder, 'manifest.json'),
    JSON.stringify(shots, null, 2) + '\n',
  )
  await sheet(root, folder, edit, shots)
  console.log(edit, shots.length, 'full resolution stills in', folder)
}
