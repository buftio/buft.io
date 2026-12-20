import { spawnSync } from 'node:child_process'
import { orchestra } from './orchestra.mjs'
import { rate } from '../../src/toys/multiverse/director/edit.ts'

export const hz = 48000
export const samples = (time) => Math.round(time * hz)
export const sampleFrame = (sample) => Math.floor(sample / (hz / rate))
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))

function sound(file, drum) {
  const proc = spawnSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      file,
      '-ac',
      '2',
      '-ar',
      String(hz),
      '-f',
      'f32le',
      'pipe:1',
    ],
    { maxBuffer: 128 * 1024 * 1024 },
  )
  if (proc.status !== 0)
    throw Error(proc.stderr?.toString() || 'Cannot decode ' + file)
  const pcm = new Float32Array(
    proc.stdout.buffer,
    proc.stdout.byteOffset,
    proc.stdout.length / 4,
  )
  const n = pcm.length / 2
  let peak = 0,
    loud = 0,
    begin = 0
  const size = 1920
  for (let a = 0; a < n; a += size) {
    let sum = 0
    const end = Math.min(n, a + size)
    for (let i = a; i < end; i++) {
      const l = pcm[2 * i],
        r = pcm[2 * i + 1]
      peak = Math.max(peak, Math.abs(l), Math.abs(r))
      sum += l * l + r * r
    }
    loud = Math.max(loud, Math.sqrt(sum / (2 * size)))
  }
  if (!loud) throw Error('Silent sample ' + file)
  while (
    begin < n &&
    Math.abs(pcm[begin * 2]) + Math.abs(pcm[begin * 2 + 1]) <
      peak * (drum ? 0.014 : 0.031)
  )
    begin++
  begin = Math.max(0, begin - (drum ? 32 : 256))
  const level = drum ? 0.619 / peak : Math.min(0.154 / loud, 0.691 / peak)
  return { pcm, begin, level, n }
}
export function orchestraPit(root, render, seconds = []) {
  const desks = new Map()
  for (const entry of orchestra(root)) {
    if (!desks.has(entry.part)) desks.set(entry.part, [])
    desks.get(entry.part).push(entry)
  }
  const turns = new Map(seconds.map((key) => [key, 1]))
  function choose(part, note) {
    const list = desks.get(part)
    if (!list) throw Error('Unknown instrument ' + part)
    const best = list.reduce((a, b) =>
      Math.abs(a.base - note) <= Math.abs(b.base - note) ? a : b,
    )
    const options = list.filter((v) => v.base === best.base)
    const index = part + best.base
    const n = turns.get(index) ?? 0
    turns.set(index, n + 1)
    const data = options[n % options.length]
    data.wave ??= sound(data.file, !data.base)
    return data
  }
  return (part, time, note, length, gain, pan = 0, options = {}) => {
    const { wave, base } = choose(part, note)
    const { n, pcm, begin, level } = wave
    const {
      speed = 1,
      reverse = false,
      attack = 0.002,
      release = 0.047,
      slide = 0,
      send = 0.33,
      edge = 1,
      offset = 0,
      wide = 0.83,
      rise = 0,
    } = options
    const step = speed * (base ? 2 ** ((note - base) / 12) : 1)
    const skip = samples(offset)
    const total = Math.min(
      samples(length),
      Math.floor((n - begin - skip - 3) / step),
    )
    if (total <= 0) throw Error('Empty sample at ' + time + ' on ' + part)
    const a = Math.max(1, attack * hz),
      b = Math.max(1, release * hz)
    let head = reverse ? begin + skip + (total - 1) * step : begin + skip
    const delta = reverse ? -step : step
    const amp = gain * level
    const side = wide * 0.5
    const glide = 2 ** (slide / 12) - 1
    let lo = 0,
      ro = 0
    render(time, total, pan, send, (i, pair) => {
      const ix = Math.floor(head)
      if (ix < 0 || ix >= n - 1) {
        pair[0] = pair[1] = 0
        return
      }
      const f = head - ix
      const j = 2 * ix
      const l = pcm[j] + (pcm[j + 2] - pcm[j]) * f
      const r = pcm[j + 1] + (pcm[j + 3] - pcm[j + 1]) * f
      const env =
        ease(i / a) * ease((total - 1 - i) / b) * (1 - rise * (1 - i / total))
      const m = 0.5 * (l + r),
        s = (l - r) * side
      lo += edge * (m + s - lo)
      ro += edge * (m - s - ro)
      pair[0] = lo * amp * env
      pair[1] = ro * amp * env
      head += delta * (1 + (glide * i) / total)
    })
  }
}
