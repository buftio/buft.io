import { execFileSync } from 'node:child_process'
import { copyFile, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  mainTitle,
  rate,
  slate,
} from '../../src/toys/multiverse/director/edit.ts'

function run(...args) {
  return execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', ...args])
}

function probe(file, fields, ...extra) {
  return JSON.parse(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      ...extra,
      '-show_entries',
      fields,
      '-of',
      'json',
      file,
    ]),
  )
}

export function titleRange(file) {
  const keys = probe(file, 'packet=pts_time,flags')
    .packets.filter((packet) => packet.flags.includes('K'))
    .map((packet) => Math.round(Number(packet.pts_time) * rate))
  const first = keys.findLast((key) => key <= slate('nine').start)
  const end = keys.find((key) => key >= mainTitle.play)
  if (!(first >= rate * 82 && end <= mainTitle.end))
    throw Error('Reference needs keyframes around the eye and the title')
  return { first, end }
}

function info(file) {
  return probe(
    file,
    'stream=nb_frames,start_time,extradata_hash,width,height,time_base',
    '-show_data_hash',
    'sha256',
  ).streams[0]
}

export async function spliceVideo(patch, original, { first, end }, dest) {
  const folder = await mkdtemp(dest + '-spool-')
  try {
    const before = join(folder, 'head.mp4')
    const after = join(folder, 'tail.mp4')
    const list = join(folder, 'splice.ffconcat')
    const copy = ['-map', '0:v:0', '-c:v', 'copy']
    run('-i', original, ...copy, '-frames:v', String(first), before)
    run('-ss', String(end / rate), '-i', original, ...copy, after)
    const a = info(before)
    const b = info(patch)
    const c = info(after)
    if (
      Number(a.nb_frames) !== first ||
      Number(b.nb_frames) !== end - first ||
      [b, c].some(
        (s) =>
          Number(s.start_time) !== 0 ||
          a.extradata_hash !== s.extradata_hash ||
          a.width !== s.width ||
          a.height !== s.height ||
          a.time_base !== s.time_base,
      )
    )
      throw Error(
        'The title insert needs matching H.264 settings and frame count',
      )
    await copyFile(patch, join(folder, 'title.mp4'))
    await writeFile(
      list,
      "ffconcat version 1.0\nfile 'head.mp4'\nduration " +
        first / rate +
        "\nfile 'title.mp4'\nduration " +
        (end - first) / rate +
        "\nfile 'tail.mp4'\n",
    )
    run('-f', 'concat', '-auto_convert', '0', '-i', list, ...copy, dest)
  } finally {
    await rm(folder, { recursive: true })
  }
}

export async function spliceAudio(patch, original, dest) {
  const folder = await mkdtemp(dest + '-spool-')
  try {
    const list = join(folder, 'splice.ffconcat')
    const copy = ['-map', '0:a:0', '-c:a', 'copy']
    run('-i', patch, ...copy, join(folder, 'title.m4a'))
    run('-i', original, ...copy, join(folder, 'reference.m4a'))
    await writeFile(
      list,
      `ffconcat version 1.0
file 'reference.m4a'
outpoint 82.240
duration 82.240
file 'title.m4a'
inpoint 82.240
outpoint 87.936
duration 5.696
file 'reference.m4a'
inpoint 87.936
`,
    )
    run('-copyts', '-f', 'concat', '-i', list, ...copy, dest)
  } finally {
    await rm(folder, { recursive: true })
  }
}
