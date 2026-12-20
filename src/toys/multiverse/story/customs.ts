import { GATE_TIME } from '../../../lib/customs.ts'
import {
  book,
  door,
  first,
  has,
  number,
  owns,
  spot,
  task,
  type Chapter,
  type Save,
} from './types.ts'

export const banks = [6, 26, 5]
export const holes = [1, 10, 16, 20, 28]
export const mint = 24
export function adjacent(a: number, b: number) {
  return (
    Math.abs((a % 6) - (b % 6)) +
      Math.abs(Math.floor(a / 6) - Math.floor(b / 6)) ===
    1
  )
}
export function trialLine(cells: number[]) {
  let count = 0
  const seen = new Set<number>()
  if (cells[0] !== mint) return 'The coin must start at the mint.'
  for (const [i, c] of cells.entries()) {
    if (i > 16) return 'Sixteen links is all we have.'
    if (
      c < 0 ||
      c >= 30 ||
      holes.includes(c) ||
      seen.has(c) ||
      (i && !adjacent(c, cells[i - 1]))
    )
      return 'The belt has a gap.'
    seen.add(c)
    if (!banks.includes(c)) continue
    if (c !== banks[count])
      return 'Wrong seal. The next bank should be ' + 'ABC'[count] + '.'
    count++
  }
  if (count < 3) return 'The coin stops short of bank ' + 'ABC'[count] + '.'
  if (cells.at(-1) !== banks[2]) return 'End the line at bank C.'
  return ''
}
export function customs(s: Save): Chapter {
  const registered = has(s, 'denial1'),
    land = has(s, 'lot'),
    filed = has(s, 'filed'),
    belt = has(s, 'belt'),
    coin = owns(s, 'One gold')
  const open = number(s, 'toll') > 0
  return {
    title: 'No Name, No Stamp',
    site: 'kontur',
    place: 'Kontur',
    start: [-5.6, 5.5],
    bounds: [11.8, 8.4],
    yaw: 0.38,
    pitch: 0.55,
    distance: 14.8,
    blocks: [
      [-7, -4.75, 1.3],
      [-5.83, -4.75, 0.82],
      [-8.24, -4.75, 0.82],
      [-2.23, -0.1, 0.71],
      [2.21, -0.1, 0.71],
      [0, -0.1, 0.92],
      [-1, -0.1, 0.69],
      [1, -0.1, 0.69],
      [6.8, 3.4, 1],
      [9.64, 4.52, 1.6],
      [9.64, 3.3, 1.09],
      [9.64, 5.7, 1.09],
      [-10.64, 1.02, 1.39],
      [10.54, -1.58, 1.28],
      [9.59, -4.09, 0.48],
      [7.79, 2.04, 0.49],
    ],
    wrong: 'Skip the form.',
    finding: 'One form every office accepts. It has to travel with the coin.',
    task: first(
      !land &&
        task(
          'Inspect the staked lot',
          'lot',
          'A length of string encloses a rectangle of bare clay.',
        ),
      !registered &&
        task(
          'Ask who owns the lot',
          'clerk',
          'The clerk in the blue office has a book of names.',
        ),
      !belt &&
        task(
          'Reach three banks on one belt',
          'belts',
          'Lay a single line from the mint through A, B, C. A turn costs one link, like a straight. Revisit a tile to undo.',
        ),
      !filed &&
        task(
          'Stamp the shared form',
          'stamp',
          'Take the seals to the desk under the red awning.',
        ),
      open &&
        task(
          'Get through customs',
          'gate',
          'Run for the striped barrier. The crossing stays open for twelve seconds.',
        ),
      !coin &&
        task(
          'Collect the gold coin',
          'mint',
          'The mint releases one coin for each stamped form. If the gate closes it rolls back.',
        ),
      task(
        'Pay the toll',
        'toll',
        'One gold buys twelve seconds. The gate is on the far side of the belts.',
      ),
    ),
    spots: [
      spot(
        'lot',
        'Staked lot',
        -2.4,
        3.3,
        0.95,
        0.38,
        land
          ? 'Small brass nails and the single dent of a hammer.'
          : 'Somebody staked out a shop. In the box marked “owner”, a groove where the pen went through the paper.',
        ...(!land
          ? [
              {
                label: 'Lift the survey',
                flag: 'lot',
                take: 'Land survey',
                line: 'The blue office keeps the register.',
              },
            ]
          : []),
      ),
      {
        ...spot(
          'clerk',
          'Register',
          -7,
          -3.08,
          2.2,
          0.83,
          !land
            ? 'The clerk points at a square of string.'
            : registered
              ? 'A place for three seals and only one name.'
              : '“This lot. Is it yours?”',
          ...(land && !registered
            ? [
                {
                  label: 'No.',
                  flag: 'denial1',
                  use: 'Land survey',
                  take: 'Blank form',
                  line: 'Then register it for whoever comes next. Three seals. One line.',
                  speaker: 'Clerk',
                },
              ]
            : []),
        ),
        speaker: 'Clerk',
      },
      spot(
        'belts',
        'Belt table',
        0,
        0.5,
        2.32,
        1.02,
        belt
          ? 'One gold passes from bank to bank. All three seals shine.'
          : 'A silver coin rattles into a tray. The banks each want their own belt. There is just enough brass for one.',
        ...(registered && !belt ? [book] : []),
      ),
      spot(
        'stamp',
        'Red office',
        6.8,
        3.1,
        1.88,
        0.99,
        filed
          ? s.doors[1]
            ? 'The name on the form is “Whoever comes next”. A ball has come to rest against the stamp desk.'
            : 'The name on the form is “Whoever comes next”.'
          : belt
            ? 'Three circles fit inside one another. A, B, C. No room left for a signature.'
            : 'The stamp is bolted to its desk. Three seals are missing.',
        ...(belt && !filed
          ? [
              {
                label: 'Stamp the form',
                flag: 'filed',
                use: 'Three seals',
                take: 'Common form',
                line: 'A gold coin drops into the mint’s tray.',
              },
            ]
          : []),
      ),
      spot(
        'mint',
        'Mint',
        2.37,
        -3.2,
        2.35,
        0.73,
        filed && !coin && !open
          ? 'There is your coin. The same weight as the three seals together.'
          : 'A rising heap of pale coins. A slot for the shared form.',
        ...(filed && !coin && !open
          ? [{ label: 'Take one gold', take: 'One gold' }]
          : []),
      ),
      spot(
        'toll',
        'Toll box',
        -8.46,
        4.65,
        1.69,
        0.62,
        open
          ? 'The spring is unwinding.'
          : 'One gold. The spring takes ' +
              GATE_TIME +
              ' seconds to unwind. The brass chute runs back to the mint.',
        ...(coin
          ? [
              {
                label: 'Pay one gold',
                use: 'One gold',
                work: { toll: GATE_TIME },
                line: 'The gate lifts. Cross now.',
              },
            ]
          : []),
      ),
      spot(
        'gate',
        'Customs',
        8.28,
        -5.62,
        3,
        0.91,
        open
          ? 'The clerk recognises the stamp from a long way off. Beyond the barrier a ship waits under an orange sky.'
          : 'The bar is down. A clock beside it has twelve teeth.',
        ...(open ? [door] : []),
      ),
      spot(
        'flood',
        'Diamond spill',
        -2.98,
        -5.32,
        2.38,
        0.59,
        'Water ran through this street up to a man’s waist. Then someone found a way to charge for it. The diamonds are still coming.',
      ),
    ],
  }
}
