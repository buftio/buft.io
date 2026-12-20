import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { score } from './ensemble.mjs'
import { foley } from './foley.mjs'
import { climb } from './overture.mjs'
import { siege, swell } from './siege.mjs'
import { resolve, payoff } from './resolution.mjs'

function square(o, fx) {
  const { bell, note, drone, hit, rustle, choke, blow } = o
  bell(0, 2, 0.843, 0.118, 1.971)
  drone(0, 38, 0.97, 0.45)
  fx.embers(0.005, 0.998, 0.292)
  fx.glass(0.392, 0.209, 0.344)
  fx.blink(1, 1, 1.329)
  blow(1, 0.86, 0.61, 0, true)
  note('shake', 1.391, 50, 1.089, 0.726, 0.257, { attack: 0.484, rise: 0.813 })
  swell(o, 1.84, 2.5, 0.441)
  fx.splash(2.937)
  bell(2.5, 1, 1.157, -0.082)
  drone(2.5, 38, 1.47, 0.81, true)
  note('cello', 2.534, 50, 1.417, 0.697, -0.293, { rise: 0.493, attack: 0.13 })
  rustle(3.443, 711, 0.621, 0.317, 0.233, 0.163, { to: 1734 })
  for (let j = 0; j < 8; j++)
    choke(4.728 + j * 0.096, 8 - j, 1.107, Math.sin(j * 0.72 - 0.72) * 0.687)
  swell(o, 4, 5.5, 0.648)
  for (const [i, t] of [
    5.5,
    6.25,
    7,
    473 / 60,
    518 / 60,
    563 / 60,
    615 / 60,
  ].entries()) {
    bell(t, i + 1, 0.961, -0.521 + 0.179 * i)
    blow(t, 0.886 + 0.012 * i, 1.03)
    note('call', t, 50, 0.741, 0.739, -0.183)
    note('short', t, 62, 0.336, 0.631, 0.281)
  }
  for (const t of [7.75, 608 / 60]) fx.blink(t, 2, 1.011)
  for (const [start, end] of [
    [5.5, 7.75],
    [473 / 60, 608 / 60],
    [10.25, 12.5],
  ]) {
    drone(start, 38, end - start, 0.982)
    note('bass', start, 38, end - start, 0.934, 0.11)
    note('cello', start, 50, end - start, 0.839, -0.377)
    note('viola', start, 57, end - start, 0.653, 0.283)
  }
  for (let j = 0; j < 28; j++) {
    const t = 5.5 + j * 0.25
    note(
      'bow',
      t,
      [38, 50, 45, 50][j % 4],
      0.347,
      0.586 + 0.196 * Math.cos(j),
      -0.212,
    )
    note(
      'flick',
      t + 0.124,
      [62, 69, 67, 64, 62, 72, 74][j % 7],
      0.217,
      0.492,
      0.333,
    )
    hit('mallet', t + 0.125, 0.36, 0.217, 0.942, 0.326)
    if (j % 3 === 0) hit('stick', t, 0.432, -0.103, 0.842, 0.218)
    bell(
      t + 0.125,
      [0, 2, 4, 6, 3, 1, 5][j % 7],
      0.366,
      ((j % 5) - 2) * 0.287,
      0.841,
    )
  }
  fx.whistle(5.64, 0.82, -0.23)
  fx.fire(5.66, 0.87, -0.146)
  rustle(6.25, 238, 0.743, 0.913, 0.366, 0.184, { to: 3036 })
  hit('rim', 7.008, 0.715, -0.31, 0.91, 0.411)
  fx.wing(7.918, 1.071)
  hit('splash', 8.47, 0.826, 0.263, 0.957, 1.934)
  fx.hire(8.766)
  fx.glass(9.588, 0.263, 1.035)
  for (let j = 0; j < 6; j++)
    hit(
      j % 2 ? 'click' : 'rim',
      10.25 + j * 0.125,
      0.548,
      j % 2 ? 0.467 : -0.35,
      1.273,
      0.177,
    )
  for (let i = 0; i < 5; i++) {
    const t = 11.025 + i * 0.125
    bell(t, [1, 3, 5, 7, 8][i], 1.178, 0.517 * Math.sin(i * 1.57))
    fx.fire(t, 1.131)
  }
  blow(11, 1.331, 1.412)
  note('horn', 11, 50, 1.494, 0.842, -0.168)
  note('trombone', 11, 45, 1.488, 0.722, 0.237)
  swell(o, 11.371, 12.889, 0.974)
  choke(11.914, 6, 1.253, -0.528)
  choke(12.164, 4, 1.18, 0.419)
  fx.embers(12.839, 14, 0.616)
  rustle(13.857, 680, 0.106, 0.479, 0.152, 0.012, { to: 133 })
  payoff(o, fx)
}
export function conduct(o, edit) {
  const fx = foley(o)
  if (edit === 'main') {
    climb(o, fx)
    siege(o, fx)
    resolve(o, fx)
  } else square(o, fx)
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
