import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import sharp from 'sharp'
import { duration, rate } from '../../src/toys/multiverse/director/edit.ts'
import { layer } from '../../src/toys/multiverse/director/cards.ts'

const digits = (n) => String(n).padStart(4, '0')
const size = (edit) => ({ width: edit === 'main' ? 1920 : 1080, height: 1080 })

function crop(id, source) {
  const pan = (start, end, a, b) => {
    const p = Math.min(1, Math.max(0, (source - a) / (b - a)))
    return Math.round(start + (end - start) * p * p * (3 - 2 * p))
  }
  if (id === 'bell') return pan(828, 420, 2, 21)
  if (id === 'step') return pan(37, 296, 6, 47)
  if (id === 'kick') return pan(191, 319, 77, 119)
  return 420
}
function reader(root, edit) {
  const cache = new Map()
  const { width, height } = size(edit)
  const empty = Buffer.alloc(width * height * 3)
  const image = (name, opaque) => {
    const key = name + (opaque ? '-rgb' : '')
    if (!cache.has(key)) {
      const png = sharp(path.join(root, 'art', name + '.png'))
      const read = (opaque ? png.removeAlpha() : png.ensureAlpha())
        .raw()
        .toBuffer({ resolveWithObject: true })
        .then(({ data, info }) => {
          if (info.width !== width || info.height !== height)
            throw Error('Wrong size for ' + name)
          return data
        })
      cache.set(key, read)
    }
    return cache.get(key)
  }
  function over(rgb, rgba) {
    for (let i = 3, j = 0; i < rgba.length; i += 4, j += 3) {
      const a = rgba[i]
      if (!a) continue
      for (let k = 0; k < 3; k++)
        rgb[j + k] = (a * rgba[i - 3 + k] + (255 - a) * rgb[j + k] + 127) / 255
    }
  }
  return async (frame) => {
    const { black, id, source, card, mask } = layer(edit, frame)
    if (black) return empty
    const title = id === 'title' || id === 'shut'
    let rgb
    if (title) {
      rgb = await image(card, true)
      if (mask) rgb = Buffer.from(rgb)
    } else {
      const file = path.join(root, 'plates', id, digits(source) + '.png')
      const input = sharp(file)
      if (edit === 'x')
        input.extract({ left: crop(id, source), top: 0, width, height })
      rgb = await input.removeAlpha().raw().toBuffer()
      if (rgb.length !== empty.length)
        throw Error('Wrong plate size for ' + file)
      if (card) over(rgb, await image(card, false))
    }
    if (mask) over(rgb, await image(mask, false))
    return rgb
  }
}
export async function proof(root, edit, frames) {
  const dst = path.join(root, 'work', edit)
  await mkdir(dst, { recursive: true })
  const frame = reader(root, edit)
  for (const n of frames) {
    const p = await frame(n)
    await sharp(p, { raw: { ...size(edit), channels: 3 } })
      .jpeg({ quality: 97, chromaSubsampling: '4:4:4' })
      .toFile(path.join(dst, digits(n) + '.jpg'))
  }
}
export async function picture(root, edit) {
  const dir = path.join(root, 'work')
  await mkdir(dir, { recursive: true })
  const frame = reader(root, edit)
  const { width, height } = size(edit)
  const file = path.join(dir, edit + '-picture.mp4')
  const args = [
    '-y',
    '-v',
    'error',
    '-f',
    'rawvideo',
    '-pixel_format',
    'rgb24',
    '-video_size',
    width + 'x' + height,
    '-framerate',
    String(rate),
    '-i',
    'pipe:0',
    '-an',
    '-vf',
    'scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd,format=yuv420p',
    '-colorspace',
    'bt709',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-color_range',
    'tv',
    '-c:v',
    'libx264',
    '-profile:v',
    'high',
    '-level:v',
    '4.2',
    '-threads',
    '10',
    '-preset',
    'slow',
    '-crf',
    '14',
    '-g',
    '120',
    '-movflags',
    '+faststart',
    file,
  ]
  const ffmpeg = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'] })
  const done = new Promise((resolve, reject) => {
    ffmpeg.on('error', reject)
    ffmpeg.on('close', (code) =>
      code === 0 ? resolve() : reject(Error('ffmpeg exit ' + code)),
    )
  })
  async function* frames() {
    const now = performance.now()
    const batch = 8
    for (let i = 0; i < duration[edit]; i += batch) {
      const chunk = await Promise.all(
        Array.from({ length: Math.min(batch, duration[edit] - i) }, (_, j) =>
          frame(i + j),
        ),
      )
      for (const rgb of chunk) yield rgb
      if (!(i % 240))
        console.log(
          edit,
          i,
          '/',
          duration[edit],
          Math.round((performance.now() - now) / 1000) + 's',
        )
    }
  }
  await Promise.all([pipeline(frames(), ffmpeg.stdin), done])
  console.log('Picture locked', file)
}
