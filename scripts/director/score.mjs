import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { offset, rate } from '../../src/toys/multiverse/director/edit.ts'
import { score } from './ensemble.mjs'
import { foley } from './foley.mjs'
import { climb } from './overture.mjs'
import { hz, sampleFrame } from './players.mjs'
import { siege } from './siege.mjs'
import { resolve } from './resolution.mjs'

export function conduct(o) {
  const fx = foley(o)
  climb(o, fx)
  siege(o, fx)
  o.finale()
  fx.walk()
  resolve(o, fx)
}

export function excerpt({ sheet, pcm }, edit) {
  const skip = offset[edit] * (hz / rate)
  if (!skip) return { sheet, pcm }
  const cues = sheet
    .filter((cue) => cue.sample >= skip)
    .map((cue) => {
      const sample = cue.sample - skip
      return {
        ...cue,
        at: sample / hz,
        sample,
        frame: sampleFrame(sample),
      }
    })
  return { sheet: cues, pcm: pcm.subarray(skip * 2) }
}

export async function music(root, edit) {
  const o = score(root)
  conduct(o)
  const { sheet, pcm } = excerpt(o.mix(), edit)
  const work = path.join(root, 'work')
  await mkdir(work, { recursive: true })
  await writeFile(
    path.join(work, edit + '-mix.f32'),
    Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength),
  )
  await writeFile(
    path.join(work, edit + '-cues.json'),
    JSON.stringify(sheet, null, 2) + '\n',
  )
  console.log(
    edit,
    sheet.length,
    'cues,',
    pcm.length / 2,
    'samples per channel',
  )
}
