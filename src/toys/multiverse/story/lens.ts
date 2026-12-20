import {
  addAtom,
  initialMolecule,
  reconnectAtom,
  molecularFormula,
} from '../../../lib/lab/molecule.ts'
import { nameMolecule } from '../../../lib/lab/naming.ts'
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

export function label(carbon: number, bead: number) {
  let graph = initialMolecule()
  for (let i = 1; i < carbon; i++) graph = addAtom(graph, i - 1, 'C')
  if (bead >= 0 && bead < carbon) {
    graph = addAtom(graph, 0, 'O')
    graph = reconnectAtom(graph, carbon, bead)
  }
  return { name: nameMolecule(graph), formula: molecularFormula(graph) }
}
export const glass = [
  { id: 'amber', place: 'Honey bottle', position: 2, printed: 2, x: -6.73 },
  { id: 'indigo', place: 'Ink bottle', position: 2, printed: 1, x: -3.89 },
  { id: 'rose', place: 'Rose bottle', position: 1, printed: 1, x: -1.05 },
]
export const lamps = ['West', 'Crown', 'East', 'Shoal', 'Mill']
export function breakAt(chosen: number[]) {
  return [3, 0, 4, 2, 1].find((i) => !chosen.includes(i))!
}
export function lens(s: Save): Chapter {
  const chain = has(s, 'strand'),
    test = has(s, 'isomer'),
    fixed = has(s, 'label'),
    met = has(s, 'loupe')
  const arc = number(s, 'breach')
  return {
    site: 'lumiprobe',
    place: 'Lumiprobe',
    title: 'Where the Red Bead Sits',
    start: [-0.58, 5.25],
    bounds: [10.43, 7.97],
    distance: 14.12,
    pitch: 0.49,
    yaw: -0.29,
    blocks: [
      [-4.54, 1.52, 1.06],
      [-6.13, 1.52, 0.86],
      [-3.29, 1.52, 0.86],
      [5.12, -1.79, 1.23],
      [3.87, -1.79, 0.97],
      [2.91, -1.79, 0.73],
      [6.29, -1.79, 0.85],
    ],
    wrong: 'Same thing.',
    finding:
      'The name is where the red bead sits. The third lamp was at the ' +
      lamps[arc] +
      '.',
    task: first(
      !chain &&
        task(
          'Borrow the juggler’s beads',
          'juggler',
          'Somebody is throwing three black beads and a red one.',
        ),
      !test &&
        task(
          'Build both names',
          'beads',
          'A chain of three black beads, with the red one on either end. Then move only the red bead.',
        ),
      !fixed &&
        task(
          'Correct the false label',
          glass.map((b) => b.id),
          'An end is 1. The centre is 2. Inspect the bottles against the labels.',
        ),
      !met &&
        task(
          'Look through the loupe',
          'lens',
          'Light two different lamps. Give the little figure a moment to answer each one.',
        ),
      task(
        'Follow the juggler down',
        'ladder',
        'The little ladder reaches through the lens.',
      ),
    ),
    spots: [
      spot(
        'juggler',
        'Bead juggler',
        4.65,
        3.44,
        2.72,
        0.64,
        chain
          ? 'The juggler still has a bead. A tiny village turns inside it.'
          : 'Three black beads arc between his hands. A red one changes partners at the top of each throw.',
        ...(!chain
          ? [
              {
                label: 'Catch the beads',
                flag: 'strand',
                take: 'Four beads',
                line: 'Three black. One red. A little word stamped on the red one, OH.',
              },
            ]
          : []),
      ),
      spot(
        'beads',
        'Glass bench',
        -4.64,
        2.13,
        1.87,
        1.18,
        test
          ? '“Same formula. The name is where the red bead sits.”'
          : 'A pair of labels. The formula is the same on both. Only a number changes.',
        ...(chain && !test ? [book] : []),
      ),
      ...glass.map((b, i) => {
        const right = b.position === b.printed || fixed
        return spot(
          b.id,
          b.place,
          b.x,
          -3.01,
          2.24,
          0.75,
          'The label reads propan-' +
            (fixed ? b.position : b.printed) +
            '-ol. The red bead is ' +
            (b.position === 1 ? 'on the far end.' : 'attached to the centre.'),
          ...(test && !fixed
            ? [
                right
                  ? {
                      label: 'Check this label',
                      line: 'It matches. The red bead and the number agree.',
                    }
                  : {
                      label: 'Check this label',
                      work: { bottle: i },
                      open: 'book' as const,
                    },
              ]
            : []),
        )
      }),
      spot(
        'lens',
        'Brass loupe',
        4.08,
        -0.98,
        3.21,
        1.43,
        met
          ? 'He is still playing. He is moving the traveller along the road you just took.'
          : fixed
            ? 'A clay villager sits behind a tiny gaming board. On his board, a hooded figure lifts a paper lantern when you lift yours.'
            : 'The frame needs one last glass bead before the focus will hold.',
        ...(fixed && !met ? [book] : []),
      ),
      spot(
        'ladder',
        'The glass ladder',
        6.64,
        -5.53,
        2.82,
        0.73,
        met
          ? 'The juggler is already halfway down. The same road runs both ways, through the glass.'
          : 'A narrow stair disappears into a fleck of white light.',
        ...(met ? [door] : []),
      ),
      spot(
        'sill',
        'A bowl of dew',
        -8.12,
        4.31,
        1.18,
        0.68,
        'Each drop holds the whole window. One drop holds a window with the curtains closed.',
      ),
    ],
  }
}
