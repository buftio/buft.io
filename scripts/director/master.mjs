import { spawnSync } from 'node:child_process'
import { readFile, writeFile, rename } from 'node:fs/promises'
import { spliceAudio, spliceVideo } from './splice.mjs'
import path from 'node:path'
import {
  duration,
  mainTitle,
  offset,
  rate,
  slate,
} from '../../src/toys/multiverse/director/edit.ts'
import { gaps } from './ensemble.mjs'
import { hz, samples } from './players.mjs'

const raw = ['-f', 'f32le', '-ar', String(hz), '-ac', '2']
const asFloat = (b) =>
  new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4)
const linear = (db) => 10 ** (db / 20)
function run(args, input, binary = 'ffmpeg') {
  const { error, status, stdout, stderr } = spawnSync(binary, args, {
    input,
    maxBuffer: 128 * 1024 * 1024,
  })
  if (error) throw error
  if (status !== 0) throw Error(binary + ' failed: ' + stderr)
  return { stdout, log: stderr.toString() }
}
function meter(input) {
  const { log } = run(
    [
      '-nostats',
      '-hide_banner',
      ...raw,
      '-i',
      'pipe:0',
      '-af',
      'ebur128=peak=true:framelog=verbose',
      '-f',
      'null',
      '-',
    ],
    input,
  )
  const summary = log.split('Summary:').pop()
  const get = (name) => {
    const value = Number(
      summary.match(new RegExp(name + ':\\s+(-?[0-9.]+)'))?.[1],
    )
    if (!Number.isFinite(value))
      throw Error('Cannot measure ' + name + ' in ' + summary)
    return value
  }
  return {
    integratedLUFS: get('I'),
    rangeLU: get('LRA'),
    truePeakDBTP: get('Peak'),
  }
}

function limit(input, gainDB, ceilingDB) {
  const pcm = asFloat(input)
  const out = new Float32Array(pcm.length)
  const gain = linear(gainDB)
  const knee = linear(ceilingDB) / gain
  const attack = 1 - Math.exp(-1 / samples(0.0017))
  const release = 1 - Math.exp(-1 / samples(0.071))
  let anticipation = 1,
    envelope = 1
  for (let i = pcm.length - 2; i >= 0; i -= 2) {
    const louder = Math.max(Math.abs(pcm[i]), Math.abs(pcm[i + 1]))
    anticipation = Math.min(
      anticipation + attack * (1 - anticipation),
      knee / louder,
    )
    out[i] = anticipation
  }
  for (let i = 0; i < pcm.length; i += 2) {
    envelope = Math.min(out[i], envelope + release * (1 - envelope))
    out[i] = pcm[i] * envelope * gain
    out[i + 1] = pcm[i + 1] * envelope * gain
  }
  return Buffer.from(out.buffer)
}

function decode(file) {
  return run(['-v', 'error', '-i', file, '-vn', ...raw, 'pipe:1']).stdout
}
function silence(buffer, edit) {
  const pcm = asFloat(buffer)
  return gaps[edit].map(([from, to]) => {
    const a = samples(from),
      b = samples(to)
    const quiet = (i) => pcm[i * 2] === 0 && pcm[i * 2 + 1] === 0
    let first = (a + b) >> 1
    let last = first
    while (first > 0 && quiet(first - 1)) first--
    while (last < pcm.length / 2 && quiet(last)) last++
    const delta = {
      from,
      to,
      silentSamplesPerChannel: b - a,
      headroom: a - first,
      returnDelay: last - b,
    }
    if (first > a || last < b || last - b >= hz / rate)
      throw Error('AAC silence out of bounds ' + JSON.stringify(delta))
    return delta
  })
}
function streams(file, edit) {
  const { stdout } = run(
    [
      '-v',
      'error',
      '-show_entries',
      'stream=codec_name,profile,pix_fmt,color_space,width,height,nb_frames,avg_frame_rate,sample_rate,channels,start_time,duration,bit_rate',
      '-of',
      'json',
      file,
    ],
    undefined,
    'ffprobe',
  )
  const { streams } = JSON.parse(stdout)
  const [v, a] = streams
  if (
    streams.length !== 2 ||
    v.codec_name !== 'h264' ||
    v.pix_fmt !== 'yuv420p' ||
    v.width !== (edit === 'x' ? 1080 : 1920) ||
    v.height !== 1080 ||
    v.avg_frame_rate !== rate + '/1' ||
    Number(v.nb_frames) !== duration[edit] ||
    a.codec_name !== 'aac' ||
    Number(a.sample_rate) !== hz ||
    a.channels !== 2 ||
    streams.some(
      (s) =>
        Number(s.start_time) !== 0 ||
        Number(s.duration) !== duration[edit] / rate,
    )
  )
    throw Error('Unexpected stream format ' + stdout)
  return streams
}

function movements(decoded, edit) {
  const [pause, resume] = gaps.main[0]
  const drop = (slate('bell').start - offset[edit]) / rate
  const title = (mainTitle.hit - offset[edit]) / rate
  const ranges =
    edit === 'main'
      ? [
          ['wonder', 0, slate('lotus').start / rate],
          ['unease', slate('lotus').start / rate, slate('castle').start / rate],
          ['stakes', slate('castle').start / rate, pause],
        ]
      : []
  ranges.push(
    ['footprints', edit === 'main' ? resume : 0, drop],
    ['return', drop, title],
    ['title', title, duration[edit] / rate],
  )
  const sections = ranges.map(([name, from, to]) => ({
    name,
    from,
    to,
    ...meter(decoded.subarray(samples(from) * 8, samples(to) * 8)),
  }))
  const peak = sections.find((s) => s.name === 'return')
  const first = sections.filter(
    ({ to }) => to <= (edit === 'main' ? pause : drop),
  )
  if (
    first.some(
      (s, i) =>
        s.truePeakDBTP >= peak.truePeakDBTP ||
        s.integratedLUFS >= (first[i + 1] ?? peak).integratedLUFS,
    )
  )
    throw Error('The build must crest at the bell ' + JSON.stringify(sections))
  const pcm = asFloat(decoded)
  const continuous = (from, to) => {
    let quiet = 0
    for (let i = samples(from); i < samples(to); i++) {
      quiet = pcm[2 * i] || pcm[2 * i + 1] ? 0 : quiet + 1
      if (quiet >= samples(0.025)) throw Error('Unplanned silence at ' + i / hz)
    }
  }
  if (edit === 'main') continuous(0.05, pause - 0.05)
  continuous(drop, (mainTitle.end - offset[edit]) / rate - 0.05)
  return sections
}

export async function master(root, edit, reference) {
  const file = (ext) => path.join(root, 'work', edit + '-' + ext)
  const mix = await readFile(file('mix.f32'))
  if (mix.length !== ((duration[edit] * hz) / rate) * 8)
    throw Error('Wrong sample count for ' + edit)
  const pre = meter(mix)
  const gainDB = -1
  const ceilingDB = -2.1
  const audio = file('audio.m4a')
  const pcm = limit(mix, gainDB, ceilingDB)
  run(
    [
      '-v',
      'error',
      '-y',
      ...raw,
      '-i',
      'pipe:0',
      '-c:a',
      'aac',
      '-b:a',
      '320k',
      audio,
      '-c:a',
      'pcm_s24le',
      '-metadata',
      'title=Someone Always Blinks',
      path.join(root, edit + '-score.wav'),
    ],
    pcm,
  )
  const picture = file('picture.mp4')
  if (reference) {
    const { original, range } = reference
    const old = decode(original)
    const locked = file('locked.m4a')
    await spliceAudio(audio, original, locked)
    const next = decode(locked)
    if (
      !next
        .subarray(0, samples(82) * 8)
        .equals(old.subarray(0, samples(82) * 8)) ||
      !next.subarray(samples(88) * 8).equals(old.subarray(samples(88) * 8))
    )
      throw Error('Decoded reference audio changed')
    await rename(locked, audio)
    const print = file('locked.mp4')
    await spliceVideo(picture, original, range, print)
    await rename(print, picture)
  }
  const movie = path.join(root, edit + '.mp4')
  run([
    '-v',
    'error',
    '-y',
    '-i',
    picture,
    '-i',
    audio,
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-c',
    'copy',
    '-movflags',
    '+faststart',
    '-metadata',
    'title=Someone Always Blinks',
    movie,
  ])
  const tracks = streams(movie, edit)
  const decoded = decode(movie)
  const result = meter(decoded)
  if (
    decoded.length < mix.length ||
    result.integratedLUFS < -19 ||
    result.integratedLUFS > (edit === 'main' ? -13 : -11) ||
    result.truePeakDBTP >= -1
  )
    throw Error('Master out of range ' + JSON.stringify(result))
  const holds = silence(decoded, edit)
  const report = {
    film: edit + '.mp4',
    streams: tracks,
    pre,
    gainDB,
    ceilingDB,
    decoded: result,
    movements: movements(decoded, edit),
    silence: holds,
  }
  await writeFile(
    path.join(root, edit + '-report.json'),
    JSON.stringify(report, null, 2) + '\n',
  )
  console.log(movie, result, holds)
}
