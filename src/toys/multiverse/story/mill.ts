import { COLS, patternPixels, type RugDesign } from '../../../carpet/design.ts'
import { workshopCosts } from '../../../carpet/estimate.ts'
import {
  book,
  door,
  first,
  has,
  number,
  spot,
  task,
  type Chapter,
  type Save,
} from './types.ts'

export const net: RugDesign = {
  pattern: 'diamonds',
  palette: 'ruby',
  pixels: patternPixels('diamonds'),
}
export const price = workshopCosts(net)
export const charges = [
  {
    name: 'West landing',
    hand: 'The traveller',
    sum: price.freight,
    job: 'Boat 09 · 11:57',
  },
  {
    name: 'Gold yarn',
    hand: 'The spinner',
    sum: price.yarn / 2,
    job: 'Dye 18 · 07:35',
  },
  {
    name: 'Selvedge',
    hand: 'The apprentice',
    sum: price.weaving / 3,
    job: 'Loom 09 · 11:57',
  },
  {
    name: 'East landing',
    hand: 'The pilgrim',
    sum: price.freight,
    job: 'Boat 09 · 11:57',
  },
  {
    name: 'Red yarn',
    hand: 'The dyer',
    sum: price.yarn / 2,
    job: 'Dye 18 · 07:52',
  },
  {
    name: 'Weaving',
    hand: 'The master',
    sum: (price.weaving * 2) / 3,
    job: 'Loom 09 · 09:14',
  },
]
export const invoiced = charges.reduce((sum, row) => sum + row.sum, 0)
export const duplicate = (pair: number[]) =>
  pair.length === 2 &&
  pair[0] !== pair[1] &&
  charges[pair[0]].job === charges[pair[1]].job
export function woven(top: number, bottom: number): RugDesign {
  return {
    ...net,
    pixels: net.pixels.map((_, i) => {
      const row = Math.floor(i / COLS)
      const drift = row < 4 ? top : row > 8 ? bottom : 0
      return net.pixels[row * COLS + (((i % COLS) - drift + COLS * 2) % COLS)]
    }),
  }
}
export function seam(design: RugDesign) {
  const miss = design.pixels.findIndex((v, i) => v !== net.pixels[i])
  return miss < 0 ? '' : miss < COLS * 4 ? 'upper' : 'lower'
}
export const shuttle = [
  { row: 2, left: true },
  { row: 6, left: false },
  { row: 10, left: true },
]
export function holds(pass: number, knot: number) {
  return knot === (shuttle[pass].left ? 0 : 2)
}
export function mill(s: Save): Chapter {
  const paid = has(s, 'paid'),
    aligned = has(s, 'aligned'),
    thread = has(s, 'spool'),
    woven = has(s, 'woven'),
    party = has(s, 'party')
  return {
    site: 'akts',
    place: 'AKTS · The mill',
    title: 'The Cost of a Carpet',
    start: [-0.31, 6.14],
    bounds: [11.95, 8.52],
    distance: 15.27,
    yaw: 0.27,
    pitch: 0.53,
    blocks: [
      [-7.27, 0.84, 1.39],
      [-5.82, 0.84, 0.91],
      [-8.52, 0.84, 0.92],
      [-0.61, -4.45, 2.16],
      [5.31, 1.51, 1.76],
      [8.51, -4.08, 1.12],
    ],
    wrong: '',
    finding:
      'One pattern can go wherever a single thread can pass. The knot holds.',
    task: first(
      !paid &&
        task(
          'Bring the price down to zero lives',
          'ledger',
          'Select two lines and compare their stamps. Have you seen a repeated entry somewhere before?',
        ),
      !thread &&
        task(
          'Find a spool of magenta',
          'spinner',
          'A little weaver is carrying the colour of the thread over the doors at Dawnhold.',
        ),
      !aligned &&
        task(
          'Match the diamonds across the seam',
          'loom',
          'The middle strip is fixed. Slide the ends until two complete diamonds touch at their tips.',
        ),
      !woven &&
        task(
          'Save each slipped loop · ' + number(s, 'pass') + '/3',
          'loom',
          'Look into the dark gap on the loom. A sound stitch has to catch the loose gold thread.',
        ),
      !party &&
        task(
          'Bring the two halves together',
          'feast',
          'There is one cake and eight plates on the mill floor.',
        ),
      task(
        'Follow the thread home',
        'barge',
        'The sails of a little boat carry a pattern you know by heart.',
      ),
    ),
    spots: [
      spot(
        'ledger',
        'Cost sheet',
        -7.06,
        1.36,
        2.04,
        1.31,
        paid
          ? 'A single freight charge. One paper boat. Two sets of fingerprints.'
          : 'The last line on the sheet is “Villagers lost”. One person for every credit over. Someone has charged the mill twice.',
        ...(!paid ? [book] : []),
      ),
      spot(
        'spinner',
        'Yarn winder',
        -5.53,
        -3.39,
        1.96,
        0.68,
        thread
          ? 'One thread runs out of the room and back in under the door.'
          : 'She holds up a spool against the light. The same magenta the Folk string across their doors.',
        ...(!thread
          ? [
              {
                label: 'Take the thread',
                flag: 'spool',
                take: 'Magenta thread',
                line: 'One end comes free. The winder keeps turning.',
              },
            ]
          : []),
      ),
      spot(
        'loom',
        'The copying loom',
        -0.52,
        -2.88,
        3.06,
        1.63,
        woven
          ? 'The first rug has taught the loom its pattern. Each new carpet teaches the next.'
          : !paid
            ? 'The mill is waiting for a price.'
            : !thread
              ? 'The shuttle is missing its thread.'
              : aligned
                ? 'The more the shuttle copies, the more a loose stitch matters.'
                : 'The apprentice stretches the Mark over the frame. Two strips of the pattern have slipped.',
        ...(paid && thread && !woven ? [book] : []),
      ),
      spot(
        'feast',
        'One shortcake',
        5.29,
        2.36,
        1.53,
        1.46,
        party
          ? 'Eight full plates. One last slice wrapped up for the lake.'
          : woven
            ? 'Eight plates and one little cake. Your knife comes down just to the left of the berry. His does too.'
            : s.doors[7]
              ? 'A little mask peers over the edge of the table. The cadet from the Academy has followed the smell of cake.'
              : 'Someone has set the table for everybody, right down to the cat.',
        ...(woven && !party
          ? [
              {
                label: 'Cut the cake together',
                take: 'A last slice',
                flag: 'party',
                beat: 'cake' as const,
              },
            ]
          : []),
      ),
      spot(
        'barge',
        'The mill boat',
        8.73,
        -3.45,
        2.87,
        1.13,
        party
          ? 'Wick rolls up his sleeves. “I’ll keep lighting them. Until yours holds.”'
          : 'A boat from behind the stone. In the folds of its sail, a silver fish.',
        ...(party ? [door] : []),
      ),
      spot(
        'rugshop',
        'The other end',
        -10.17,
        -4.95,
        2.25,
        0.92,
        'The apprentice lifts the edge of an unfinished rug. Beneath it, a little sand. Then the leg of a café table.',
      ),
      spot(
        'stool',
        'A low stool',
        1.66,
        5.71,
        0.96,
        0.71,
        has(s, 'pig')
          ? 'A cake fork rests on a saucer beside an empty seat. Somebody has remembered to put it out.'
          : 'A small pink snout is rooting about for crumbs. The note around its neck comes from the ward.',
      ),
    ],
  }
}
