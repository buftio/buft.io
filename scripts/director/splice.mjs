import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { rate } from '../../src/toys/multiverse/director/edit.ts'

export const keyframe = { main: 62.5, x: 14 }

function run(...args) {
  return execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', ...args])
}

function info(file) {
  return JSON.parse(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=nb_frames,start_time,extradata_hash,width,height,time_base',
      '-show_data_hash',
      'sha256',
      '-of',
      'json',
      file,
    ]),
  ).streams[0]
}

export async function spliceVideo(head, original, edit, dest) {
  const seconds = keyframe[edit]
  const folder = await mkdtemp(dest + '-spool-')
  try {
    const before = join(folder, 'head.mp4')
    const after = join(folder, 'tail.mp4')
    const list = join(folder, 'splice.ffconcat')
    run(
      '-i',
      head,
      '-map',
      '0:v:0',
      '-c:v',
      'copy',
      '-frames:v',
      String(rate * seconds),
      before,
    )
    run(
      '-ss',
      String(seconds),
      '-i',
      original,
      '-map',
      '0:v:0',
      '-c:v',
      'copy',
      after,
    )
    const a = info(before)
    const b = info(after)
    if (
      Number(a.nb_frames) !== seconds * rate ||
      Number(b.start_time) !== 0 ||
      a.extradata_hash !== b.extradata_hash ||
      a.width !== b.width ||
      a.height !== b.height ||
      a.time_base !== b.time_base
    )
      throw Error(
        'The reference needs a matching keyframe and H.264 settings at ' +
          seconds,
      )
    await writeFile(
      list,
      "ffconcat version 1.0\nfile 'head.mp4'\nduration " +
        seconds +
        "\nfile 'tail.mp4'\n",
    )
    run(
      '-f',
      'concat',
      '-auto_convert',
      '0',
      '-i',
      list,
      '-map',
      '0:v:0',
      '-c:v',
      'copy',
      dest,
    )
  } finally {
    await rm(folder, { recursive: true })
  }
}

export async function spliceAudio(head, original, edit, dest) {
  const seconds = edit === 'main' ? 64 : 14.08
  const folder = await mkdtemp(dest + '-spool-')
  try {
    const list = join(folder, 'splice.ffconcat')
    run('-i', head, '-map', '0:a:0', '-c:a', 'copy', join(folder, 'head.m4a'))
    run(
      '-i',
      original,
      '-map',
      '0:a:0',
      '-c:a',
      'copy',
      join(folder, 'tail.m4a'),
    )
    await writeFile(
      list,
      "ffconcat version 1.0\nfile 'head.m4a'\noutpoint " +
        seconds +
        '\nduration ' +
        seconds +
        "\nfile 'tail.m4a'\ninpoint " +
        seconds +
        '\n',
    )
    run(
      '-copyts',
      '-f',
      'concat',
      '-i',
      list,
      '-map',
      '0:a:0',
      '-c:a',
      'copy',
      dest,
    )
  } finally {
    await rm(folder, { recursive: true })
  }
}
