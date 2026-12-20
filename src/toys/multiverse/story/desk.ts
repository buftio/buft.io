import {
  candidates,
  vacancy,
  type Evidence,
} from '../../../lib/hiring/candidates.ts'
import {
  gameReducer,
  initialGame,
  type Game,
} from '../../../lib/hiring/game.ts'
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

export const paperStacks = [
  [2.81, -1.4, 107, 18],
  [-2.9, -1.1, 402, 16],
  [2.77, 1.18, 112, 21],
  [-2.63, 1.36, 157, 19],
  [-2.33, 4.24, 402, 16],
  [2.32, 4.73, 473, 13],
] as const

export const interview = [
  'technical',
  'project',
  'security',
  'clarify',
] as const
export function fileIndex(s: Save) {
  return Math.min(number(s, 'file'), candidates.length - 1)
}
export function reviewFile(index: number, round: number) {
  let game: Game = { ...initialGame(), current: index }
  for (const check of interview.slice(0, round))
    game = gameReducer(game, { type: 'check', check })
  return game
}
export function checkProof(
  index: number,
  round: number,
  proof: Evidence,
  keep: boolean,
) {
  const who = candidates[index]
  if (keep) {
    if (!who.qualified)
      return 'Read the work they did and the role we can offer. Which requirement is missing?'
    if (who.discrepancy && round < 4)
      return 'Two employers for the same five years. Ask for the company register.'
    if (proof !== (who.discrepancy ? 'clarify' : 'security'))
      return 'Which note independently confirms the dates?'
  } else {
    const g = gameReducer(reviewFile(index, round), {
      type: 'cite',
      evidence: proof,
    })
    const reject = gameReducer(g, { type: 'decide', kind: 'pass' }).files[index]
      .decision
    if (who.discrepancy && round < 4)
      return 'A different name for the employer is a reason to ask. Request the register.'
    if (!reject || reject.score < 3)
      return who.qualified
        ? 'The checks support this applicant. Which note resolves the doubt?'
        : 'That note doesn’t establish a mismatch. Check the work, required skills and pay.'
  }
  return ''
}
export function remaining(s: Save) {
  return vacancy.budget - number(s, 'pay-aiko') - number(s, 'pay-samuel')
}
export function desk(s: Save): Chapter {
  const denied = has(s, 'denial2'),
    ready = number(s, 'file') >= candidates.length,
    staff = has(s, 'aiko') || has(s, 'samuel')
  const lead = ['structure', 'route']
  const seats = candidates
    .filter((c) => c.qualified)
    .map((c, i) => {
      const hired = has(s, c.id)
      const skill = i
        ? 'I can shorten the road between two stops.'
        : 'I can find the edges of a shape in the dark.'
      return spot(
        lead[i],
        c.name,
        i ? -4.52 : 4.52,
        -3.5,
        1.87,
        0.65,
        !ready
          ? 'The chair is empty. Somebody has left the seat warm.'
          : hired
            ? c.name +
              ' · ' +
              number(s, 'pay-' + c.id) +
              ' credits. “' +
              skill +
              '”'
            : '“' +
              skill +
              '”  Asking ' +
              c.ask +
              ' credits. You have ' +
              remaining(s) +
              '.',
        ...(ready && (!hired || !i)
          ? [
              {
                ...book,
                label: hired ? 'Revisit the offer' : 'Discuss an offer',
                work: { hire: c.id },
              },
            ]
          : []),
      )
    })
  return {
    site: 'yandex',
    place: 'Yandex',
    title: 'The Hiring Desk',
    start: [-0.83, 5.73],
    bounds: [9.84, 7.27],
    pitch: 0.51,
    distance: 14,
    yaw: -0.21,
    blocks: [
      [-1.6, -0.85, 0.94],
      [-0.32, -0.85, 0.96],
      [0.86, -0.85, 0.94],
      [1.89, -0.85, 0.86],
      [0.67, -2.5, 0.63],
      ...paperStacks.map(([x, z]): [number, number, number] => [x, z, 0.49]),
      [-6, -3.86, 0.72],
      [6, -3.86, 0.72],
      [0, -5.31, 1],
    ],
    wrong: 'Faster alone.',
    finding:
      'Check the doubt. A company can change its name without losing a day.',
    task: first(
      !denied &&
        task(
          'Read the seventh file',
          'seal',
          'The cat has put his paw on a wax seal.',
        ),
      !ready &&
        task(
          'Review six files · ' + number(s, 'file') + '/6',
          'files',
          'Check the evidence on each file. Identify the note that proves a mismatch or confirms a hire.',
        ),
      !staff &&
        task(
          'Fill one or both seats',
          lead,
          'Aiko will talk about pay. Samuel needs 105 credits. You have 220.',
        ),
      task(
        has(s, 'samuel') && has(s, 'aiko')
          ? 'Lead the party out'
          : 'Recruit the second hire or leave',
        'lift',
        has(s, 'samuel') && has(s, 'aiko')
          ? 'Both chairs are empty. Your new companions are waiting by the lift.'
          : 'There is room for a second hire. Take the lift whenever you are ready.',
      ),
    ),
    spots: [
      spot(
        'seal',
        'Seventh file',
        -4.85,
        2.67,
        1.34,
        0.78,
        denied
          ? '“This file is already closed.” Dried wax. Your own whorl at the centre.'
          : 'An applicant for night watch. Years in the post, ten. Home address, a stone on the lake. Is this your file?',
        ...(!denied
          ? [
              {
                label: 'No.',
                flag: 'denial2',
                use: 'Seventh file',
                line: '“This file is already closed.”',
                speaker: 'Stamp',
              },
            ]
          : []),
      ),
      spot(
        'files',
        'Interview desk',
        0.46,
        -0.26,
        1.87,
        1.11,
        ready
          ? 'Two good files remain. By the window two people wait.'
          : 'Six applications for two seats. Check the work before you put your hand to a name. A mistaken stamp can be lifted while the ink is wet.',
        ...(denied && !ready ? [book] : []),
      ),
      ...seats,
      spot(
        'lampdesk',
        'Desk lamp',
        -1.91,
        -0.59,
        2.17,
        0.47,
        s.flame
          ? s.doors[3]
            ? 'The moth from the harbor beats against the shade. Its shadow has a feather at the brow.'
            : 'The shadow has a feather at the brow. When you move your hand it nearly keeps up.'
          : 'A paw print on the letter. One delivery was booked twice.',
        {
          label: s.flame ? 'Turn down the light' : 'Light the desk',
          flame: !s.flame,
        },
      ),
      spot(
        'register',
        'Company register',
        6.39,
        2.86,
        1.69,
        0.83,
        'A yellow flag in the margin. “Northwind Logistics became NW Freight. All staff retained.” A pencil line leads back to the double receipt.',
      ),
      spot(
        'lift',
        'The night lift',
        0,
        -5.45,
        3.3,
        1.02,
        staff
          ? has(s, 'aiko') && has(s, 'samuel')
            ? 'Seventy researchers are waiting. Aiko has the plans. Samuel has already found a faster way down.'
            : 'Seventy researchers are waiting. The lift has room for one more. This is your last chance to fill the other chair.'
          : 'A brass plate reads “No lone shifts beyond this point.”',
        ...(staff ? [door] : []),
      ),
    ],
  }
}
