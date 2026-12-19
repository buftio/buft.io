import { candidates, rounds } from '../../../lib/fragments.ts'
import {
  aligned,
  distance,
  guidance,
  starts,
  step,
} from '../../../lib/ward/dock.ts'
import {
  book,
  door,
  first,
  has,
  number,
  spot,
  task,
  type Chapter,
  type Point,
  type Save,
} from './types.ts'

const sequence = [4, 2, 5]
export const trays = [
  [1, 4, 3],
  [2, 0, 3],
  [4, 0, 5],
]
export function specimen(n: number) {
  return candidates[sequence[n]]
}
export function shape(i: number, degrees: number) {
  const angle = (degrees * Math.PI) / 180
  return candidates[i].cells.map(([x, z]): Point => [
    x * Math.cos(angle) - z * Math.sin(angle),
    x * Math.sin(angle) + z * Math.cos(angle),
  ])
}
export function examine(n: number, id: number, turns: number, aiko: boolean) {
  if (id !== sequence[n])
    return aiko
      ? 'Aiko · The branching points don’t match. Try another shadow.'
      : 'The shape itself is wrong. Compare the length and the branch.'
  const angle = distance(starts[n] + step * turns)
  if (aligned(angle)) return ''
  if (aiko) return 'Aiko · ' + guidance(angle)
  return Math.abs(angle) > 90
    ? 'The shadow points away from the gold. Keep turning.'
    : 'The shape fits. Turn it a little more to align the fork.'
}
export function sampleAngle(n: number, turns: number) {
  return starts[n] + step * turns
}
export function ward(s: Save): Chapter {
  const n = number(s, 'fit'),
    fast = has(s, 'pig'),
    slow = has(s, 'patient'),
    done = slow || fast
  const morning = has(s, 'morning'),
    denied = has(s, 'denial3')
  return {
    site: 'quantori',
    place: 'Quantori',
    title: 'Night Watch',
    start: [-3.64, 5.16],
    bounds: [10.6, 8.18],
    distance: 15.6,
    pitch: 0.54,
    yaw: -0.23,
    blocks: [
      [-6.8, -2.1, 1.18],
      [-7.86, -2.1, 0.89],
      [-5.83, -2.1, 0.87],
      [0, 2.15, 0.86],
      [0, 3.51, 0.85],
      [6.41, 0.07, 0.8],
    ],
    wrong: 'Close enough.',
    finding:
      'The fit must be exact. A shadow can test it without hurting anyone.',
    task: first(
      !done &&
        n === 0 &&
        task(
          'Match a shadow to the gold',
          'dock',
          'In the notebook, pick a piece from the tray and turn it until the branches overlap the gold.',
        ),
      !done &&
        !has(s, 'care') &&
        task(
          'Decide how to finish the test',
          'piglet',
          'There are two more outlines. The pig pen is by the warm grate.',
        ),
      !done &&
        n < rounds &&
        task(
          'Fit all three shadows · ' + n + '/3',
          'dock',
          'Return to the golden outline. The careful path takes one lotus.',
        ),
      !morning &&
        task(
          'Hold the bed until sunrise',
          'bed',
          'Light a threatened lane with Wick. During a rush, hide the bed with Pip. You can pause and give orders.',
        ),
      !denied &&
        task(
          'Speak to the last researcher',
          'researcher',
          'Look by the window. A redstart is due.',
        ),
      task(
        'Follow the redstart',
        'wardgate',
        'A little bird is beating its wings against the glass.',
      ),
    ),
    spots: [
      ...(s.doors[4]
        ? [
            spot(
              'cover',
              'Change of shift',
              -7.21,
              3.24,
              1.58,
              0.52,
              has(s, 'aiko') && has(s, 'samuel')
                ? 'Two names at the foot of the letter. “We’ve taken the last watch. You can go to sleep.” No one at the desk would have sent this alone.'
                : 'One name on the rota. A second line in pencil. “If you’re reading this, can you take the last hour?”',
            ),
          ]
        : []),
      spot(
        'dock',
        'Gold outline',
        -6.75,
        -1.32,
        2.74,
        1.09,
        done
          ? 'The empty space shows exactly where the fork went.'
          : 'The researchers have left three shapes on a tray. Hold one up to the light and match the shadow to the outline.',
        ...(!done && (n === 0 || has(s, 'care')) ? [book] : []),
      ),
      spot(
        'piglet',
        'Sleeping pig',
        5.95,
        3.75,
        1.38,
        0.99,
        fast
          ? 'An empty blanket. The counter is one short.'
          : !n
            ? 'A pig sleeps with a paper star under its ear.'
            : slow
              ? 'The pig is still sleeping. You spent a little more of the night.'
              : 'The shortcut is written in a hurried hand. One trial here would replace two more fittings. The cost is a life. Two more shadows will cost a lotus instead.',
        ...(n === 1 && !has(s, 'care') && !done
          ? [
              {
                label: 'Fit both shadows · lose a lotus',
                flag: 'care',
                line: 'Two outlines remain. The little animal sleeps on.',
              },
              {
                label: 'Test on the pig · lose one life',
                flag: 'pig',
                work: { fit: rounds },
                line: 'You saved a lotus. One fewer life is safe.',
              },
            ]
          : []),
      ),
      spot(
        'bed',
        'Patient’s bed',
        0,
        2.85,
        1.54,
        1.19,
        morning
          ? 'The bed is empty. Somebody has folded the sheet.'
          : done
            ? 'Hold the three approaches for 45 seconds. The patient can survive two strikes. Wick can light one lane at a time. Pip can hide the bed from all three.'
            : 'Seventy names in the night book. At the last one the pen has fallen out of a sleeping hand.',
        ...(done && !morning
          ? [{ label: 'Take the night shift', open: 'encounter' as const }]
          : []),
      ),
      {
        ...spot(
          'researcher',
          'Last researcher',
          6.37,
          -0.87,
          1.92,
          0.68,
          morning && !denied
            ? '“Someone sat with the pig all night. With you?”'
            : 'The seventieth researcher has put a chair by the window.',
          ...(morning && !denied
            ? [{ label: 'No.', flag: 'denial3', beat: 'bird' as const }]
            : []),
        ),
        speaker: morning ? 'Researcher' : undefined,
      },
      spot(
        'wardgate',
        'East window',
        6.34,
        -5.84,
        3.11,
        1.04,
        denied
          ? 'The first note of the redstart’s song is the whistle of a glassblower.'
          : 'The sky has gone the colour of a bruise.',
        ...(denied ? [door] : []),
      ),
      spot(
        'names',
        'Night register',
        -7.22,
        3.22,
        1.53,
        0.94,
        'A name crossed out seventy times. Under each one another name, in another hand. None of these people worked alone.',
      ),
      spot(
        'wickbed',
        'Wick’s stool',
        3.49,
        -2.48,
        0.86,
        0.54,
        'Wick left a little tower of spent wicks. One was snuffed neatly, with the whole stem left for morning.',
      ),
    ],
  }
}
