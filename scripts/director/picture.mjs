import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { pipeline } from 'node:stream/promises'
import sharp from 'sharp'
import { keyframe } from './splice.mjs'
import { duration, rate } from '../../src/toys/multiverse/director/edit.ts'
import { layer } from '../../src/toys/multiverse/director/cards.ts'
import { joinAt } from '../../src/toys/multiverse/director/joins.ts'

const digits = (n) => String(n).padStart(4, '0')
const size = (edit) => ({ width: edit === 'main' ? 1920 : 1080, height: 1080 })

function crop(id, source) {
  const pan = (start, end, a, b) => {
    const p = Math.min(1, Math.max(0, (source - a) / (b - a)))
    return Math.round(start + (end - start) * p * p * (3 - 2 * p))
  }
  if (id === 'bell') return pan(828, 420, 2, 21)
  if (id === 'cloak') return pan(608, 356, 44, 114)
  if (id === 'cord') return pan(505, 45, 107, 184)
  if (id === 'wings') return pan(420, 351, 98, 151)
  if (id === 'kick') return pan(205, 248, 83, 119)
  if (id === 'stands') return pan(562, 584, 17, 88)
  if (id === 'grip') return pan(311, 354, 6, 83)
  if (id === 'wait') return pan(353, 451, 91, 157)
  return 420
}
function overlap(width, height, from, to, { blend, progress }) {
  const curve = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v))
  for (let y = 0, i = 0; y < height; y++) {
    const v = y / height
    for (let x = 0; x < width; x++, i += 3) {
      const u = x / width
      const luma = (0.33 * to[i] + 0.59 * to[i + 1] + 0.08 * to[i + 2]) / 255
      const path =
        blend === 'flame'
          ? 1.53 *
            (0.439 - Math.sqrt(1.36 * (u - 0.489) ** 2 + (v - 0.473) ** 2))
          : blend === 'wings'
            ? 1.371 * (Math.abs(2 * u - 1) - 0.484) - 0.289 * (v - 0.5)
            : blend === 'rise'
              ? (0.44 - v) * 1.244
              : blend === 'sweep'
                ? (0.44 - u) * 1.328 + (v - 0.5) * 0.79
                : 0
      const centre = 4 * progress * (1 - progress)
      const w = curve(progress + centre * (path + (luma - 0.32) * 0.23))
      const flare =
        blend === 'flame' || blend === 'sweep' ? 0.428 * w * (1 - w) : 0
      for (let k = 0; k < 3; k++) {
        const a = from[i + k],
          b = to[i + k]
        const c = Math.sqrt(a * a * (1 - w) + b * b * w)
        to[i + k] = Math.round(c + (255 - c) * flare * (1 - 0.318 * k))
      }
    }
  }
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
  function over(rgb, rgba, opacity = 1) {
    for (let i = 3, j = 0; i < rgba.length; i += 4, j += 3) {
      const a = rgba[i] * opacity
      if (!a) continue
      for (let k = 0; k < 3; k++)
        rgb[j + k] = (a * rgba[i - 3 + k] + (255 - a) * rgb[j + k] + 127) / 255
    }
  }
  async function plate(id, source) {
    const file = path.join(root, 'plates', id, digits(source) + '.png')
    const input = sharp(file)
    if (edit === 'x')
      input.extract({ left: crop(id, source), top: 0, width, height })
    const rgb = await input.removeAlpha().raw().toBuffer()
    if (rgb.length !== empty.length) throw Error('Wrong plate size for ' + file)
    return rgb
  }
  return async (frame) => {
    const { black, id, source, card, mask, opacity } = layer(edit, frame)
    if (black) return empty
    const title = id === 'title' || id === 'shut'
    let rgb
    if (title) {
      rgb = await image(card, true)
      if (mask) rgb = Buffer.from(rgb)
    } else {
      rgb = await plate(id, source)
      const join = joinAt(edit, frame)
      if (join)
        overlap(width, height, await plate(join.id, join.source), rgb, join)
      if (card) over(rgb, await image(card, false), opacity)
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
    '-force_key_frames',
    String(keyframe[edit]),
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
