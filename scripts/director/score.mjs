import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { score } from './ensemble.mjs'
import { foley } from './foley.mjs'
import { climb, air, harp, line } from './overture.mjs'
import { siege, drum } from './siege.mjs'
import { resolve, payoff } from './resolution.mjs'

function square(o, fx) {
  harp(o, [
    [0.066, 62, 0.884],
    [1.346, 69, 0.82],
    [3.801, 74, 0.746],
    [4.593, 72, 0.567],
    [5.293, 69, 0.693],
    [6.145, 67, 0.57],
    [6.694, 62, 0.667],
    [7.761, 69, 0.793],
    [10.667, 62, 0.724],
    [12.598, 69, 0.82],
  ])
  line(o, 'murmur', -0.213, [
    [0.003, 50, 3.92, 0.657, 0.618, 1.331],
    [2.792, 46, 3.687, 0.634, 0.971, 0.925],
    [5.634, 43, 2.785, 0.684, 0.822, 0.944],
    [7.636, 45, 3.196, 0.721, 0.871, 0.876],
    [10.141, 50, 4.024, 0.88, 0.85, 0.903],
  ])
  line(o, 'viola', 0.337, [
    [0.487, 57, 3.818, 0.438, 1.418, 1.128],
    [3.329, 62, 3.919, 0.535, 0.713, 0.943],
    [6.483, 60, 2.579, 0.616, 0.704, 1.066],
    [8.315, 61, 3.421, 0.614, 0.961, 0.939],
    [10.914, 62, 3.11, 0.682, 0.832, 1.036],
  ])
  line(o, 'violin', -0.418, [
    [1.439, 69, 3.977, 0.323, 1.211, 1.417],
    [4.064, 67, 3.167, 0.359, 1.31, 0.827],
    [6.445, 69, 4.441, 0.41, 0.981, 1.315],
    [9.864, 70, 2.434, 0.434, 0.649, 0.628],
    [11.709, 69, 2.466, 0.563, 0.604, 0.913],
  ])
  line(o, 'bass', 0.127, [
    [3.181, 34, 3.693, 0.516, 0.964, 1.147],
    [5.993, 36, 2.498, 0.536, 0.931, 0.762],
    [7.797, 33, 3.628, 0.627, 0.69, 0.915],
    [10.652, 38, 3.481, 0.841, 0.874, 0.941],
  ])
  line(o, 'horn', 0.19, [[10.704, 50, 3.422, 0.695, 0.948, 0.916]])
  line(o, 'shake', 0.45, [[8.472, 57, 4.837, 0.527, 1.579, 1.527]])
  drum(o, 11.249, 0.631, 0.853)
  drum(o, 12.481, 0.769, 0.748)
  fx.embers(0.014, 2.478, 0.079)
  air(o, 1.37, 3.507, 0.236, 0.37)
  air(o, 4.594, 6.411, 0.32, -0.472)
  fx.wing(7.266, 0.257)
  air(o, 7.649, 9.826, 0.298, 0.41)
  air(o, 10.118, 12.611, 0.392, -0.57)
  fx.embers(12.437, 14, 0.141)
}

export function conduct(o, edit) {
  const fx = foley(o)
  if (edit === 'main') {
    climb(o, fx)
    siege(o, fx)
    o.finale()
    fx.walk()
    resolve(o, fx)
  } else {
    square(o, fx)
    o.finale()
    payoff(o, fx)
  }
}

export async function music(root, edit) {
  const o = score(root, edit)
  conduct(o, edit)
  const { sheet, pcm } = o.mix()
  const work = path.join(root, 'work')
  await mkdir(work, { recursive: true })
  await writeFile(path.join(work, edit + '-mix.f32'), Buffer.from(pcm.buffer))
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
