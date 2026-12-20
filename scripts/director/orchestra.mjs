import { mkdir, readFile, writeFile, rename } from 'node:fs/promises'
import path from 'node:path'

const revision = '440300901dfe9275fd84e0b7763af1f8443ae62e'
const parts = [
  [
    'bass',
    'Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_%_v3_rr1',
    'A#0 D1 F#1 A1',
  ],
  ['cello', 'Strings/Cello Section/susvib/susvib_%_v3_1', 'C1 G1 D2 A2 C3 G3'],
  ['murmur', 'Strings/Cello Section/susvib/susvib_%_v1_1', 'C1 G1 D2 A2'],
  ['pluck', 'Strings/Cello Section/pizzT/pizzT_%_v2_RR*', 'C1 G1 D2 A2 C3'],
  ['bow', 'Strings/Cello Section/spic/spic_%_v2_RR*', 'C1 G1 D2 A2 C3 G3'],
  ['shake', 'Strings/Cello Section/trem/trem_%_v2_1', 'G1 D2 A2 E3'],
  [
    'viola',
    'Strings/Viola Section/susvib/ViolaEns_susvib_%_v2_1',
    'D2 G2 D3 A3 C4',
  ],
  [
    'short',
    'Strings/Viola Section/spic/Violas_spic_%_v2_rr*',
    'C2 G2 D3 A3 C4',
  ],
  [
    'violin',
    'Strings/Violin Section/susVib/VlnEns_susVib_%_v2',
    'G2 D3 A3 C4 E4 G4 D5',
  ],
  ['tremolo', 'Strings/Violin Section/Trem/VlnEns_Trem_%_v2', 'G2 D3 A3 E4 G4'],
  [
    'flick',
    'Strings/Violin Section/Spic/VlnEns_Spic_%_v2_rr*',
    'G2 D3 A3 C4 E4 G4',
  ],
  ['harp', 'Strings/Harp/KSHarp_%_mf', 'A2 D4 A4 C5 G5'],
  ['horn', 'Brass/F Horn/sus/MOHorn_sus_%_v3_1', 'A#1 D2 F2 A2 C3'],
  ['call', 'Brass/F Horn/stac/MOHorn_stac_%_v3_rr*', 'A#1 D2 A2 C3'],
  [
    'trombone',
    'Brass/Tenor Trombone/sus/tenortbn_sus_%_v3_1',
    'D#1 A#1 D2 F2 C3',
  ],
  ['tuba', 'Brass/Tuba/sus/Tuba3_sus_%_v3_rr1_Mid', 'A#0 D#1 A#1 D2'],
  ['trumpet', 'Brass/Trumpet/sus/Sum_SHTrumpet_sus_%_v3_rr1', 'A2 C3 G3 D4'],
]
const drums = {
  large: 'BDrumNewhit_v7_rr1_Sum',
  deep: 'BDrumNewhit_v6_rr2_Sum',
  mallet: 'BDrumNewhit_v4_rr1_Sum',
  rim: 'LogDrumLo_MedM_v3_rr1_Sum',
  click: 'Claves1_Hit_v2_rr2_Sum',
  crack: 'Snare2-HitSN_v9_rr2_Sum',
  stick: 'Snare2-HitSN_v5_rr1_Sum',
  roll: 'Snare2-rollSN_v5_rr1_Sum',
  bronze: 'Anvil_Hit1_v3_Sum',
  metal: 'BrakeDrum1_Hammer_v2_Sum',
  kettle: 'Timpani/Timpani5_Hit_v4_rr1_Sum',
  timpani: 'Timpani/Timpani2_Hit_v3_rr2_Sum',
  thunder: 'Timpani/Rolls/Timpani4_Roll_v3_rr1_Sum',
  crash: 'cymbal-crash1_ff_rr1',
  splash: 'cymbal-crash1_mf_rr2',
  soft: 'cymbal-crash1_pp_rr1',
  rise: 'susCymb1-cresc-Long_v1',
  inhale: 'susCymb1-cresc-Short_v1',
  hiss: 'susCymb1-bow-2',
  boom: 'gongHit_fff',
  gong: 'gongHit_mf',
  chime: 'BellTree_Stroke2_v1_Sum',
  gears: 'Ratchet1-Crank_v1_rr2_Sum',
  scrape: 'susCymb1-scrape2_v1',
}
const scale = 'C D E F G A B'.split(' ')
function key(note) {
  return scale.indexOf(note[0]) < 0
    ? 0
    : 12 * (2 + Number(note.at(-1))) +
        [0, 2, 4, 5, 7, 9, 11][scale.indexOf(note[0])] +
        Number(note.includes('#'))
}
export function orchestra(root) {
  const folder = path.join(root, 'work', 'orchestra')
  const assets = []
  const add = (part, base, file) =>
    assets.push({
      part,
      base,
      path: file + '.wav',
      file: path.join(folder, path.basename(file) + '.wav'),
    })
  for (const [part, pattern, notes] of parts) {
    for (const note of notes.split(' ')) {
      const file = pattern.replace('%', note)
      const base = key(note) - (part === 'harp' ? 12 : 0)
      if (file.endsWith('*')) {
        for (const rr of [1, 2]) add(part, base, file.replace('*', String(rr)))
      } else add(part, base, file)
    }
  }
  for (const [part, file] of Object.entries(drums))
    add(part, 0, 'Percussion/' + file)
  return assets
}
async function load(asset) {
  const valid = (b) =>
    b?.toString('ascii', 0, 4) === 'RIFF' &&
    b.toString('ascii', 8, 12) === 'WAVE'
  const current = await readFile(asset.file).catch(() => null)
  if (valid(current)) return current.length
  const remote = asset.path.split('/').map(encodeURIComponent).join('/')
  const urls = [
    'https://cdn.jsdelivr.net/gh/sgossner/VSCO-2-CE@' + revision + '/' + remote,
    'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/' +
      revision +
      '/' +
      remote,
  ]
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(urls[(attempt - 1) % 2], {
        signal: AbortSignal.timeout(35000),
      })
      if (!res.ok) throw Error('VSCO ' + res.status + ' for ' + asset.path)
      const b = Buffer.from(await res.arrayBuffer())
      if (!valid(b)) throw Error('Invalid sample ' + asset.path)
      await writeFile(asset.file + '.part', b)
      await rename(asset.file + '.part', asset.file)
      return b.length
    } catch (e) {
      if (attempt === 4) throw e
    }
  }
}
export async function prepare(root) {
  const files = orchestra(root)
  await mkdir(path.dirname(files[0].file), { recursive: true })
  let bytes = 0,
    done = 0
  const queue = files.slice()
  const errors = []
  async function desk() {
    let file
    while ((file = queue.shift())) {
      try {
        const size = await load(file)
        bytes += size
        done++
        if (!(done % 5) || done === files.length)
          console.log(done, '/', files.length, (bytes / 1e6).toFixed(2) + ' MB')
      } catch (e) {
        errors.push([file.path, e.message])
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, desk))
  if (errors.length)
    throw Error(
      'Some samples could not be installed, retry prepare: ' +
        JSON.stringify(errors),
    )
}
