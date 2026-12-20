import { lamps } from './lens.ts'
import { foundPages } from './imprints.ts'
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

export function dawning(s: Save): Chapter {
  const wall = has(s, 'wall')
  const turned = has(s, 'turned')
  const offered = has(s, 'offer')
  const jar = owns(s, 'Glass jar')
  const waved = has(s, 'waved')
  const spent = has(s, 'spent')
  const heard = has(s, 'other')
  const scan = has(s, 'swept')
  const slide = has(s, 'compared')
  const tick = has(s, 'tick')
  const mark = has(s, 'mark')
  const breach = lamps[number(s, 'breach')]
  const unwritten = [
    !wall && 'greatwall',
    !turned && 'child',
    !offered && 'bazaar',
  ].filter((x): x is string => !!x)
  return {
    site: 'epam',
    place: 'EPAM · Dawnhold',
    title: 'The Last Lit Castle',
    start: [-1.12, 7.73],
    bounds: [13.25, 10.47],
    yaw: 0.026,
    distance: 16.62,
    pitch: 0.317,
    blocks: [
      [-10.25, 2.91, 1.16],
      [-7.95, 0.17, 1.16],
      [-12.91, 5.11, 1.16],
      [-7.51, -5.52, 1.88],
      [8.78, 2.24, 1.62],
      [-1.01, -8.32, 2.74],
      [-1.65, -0.39, 1.4],
      [4.89, -3.83, 1.27],
      [10.65, 8.88, 1.28],
      [-5.35, 7.14, 0.71],
      [3.8, 7.14, 0.71],
    ],
    wrong: spent
      ? slide
        ? 'Only I can see it.'
        : 'The man who came after me put them out.'
      : 'Burn it out.',
    finding:
      'A guard with the Mark can see the Blight even when the Eye is gone.',
    task: first(
      unwritten.length > 0 &&
        task(
          'Walk the three wards · ' + (3 - unwritten.length) + '/3',
          unwritten,
          'Read the Great Wall, watch a drill at the Academy and hear the man with the jar.',
        ),
      !waved &&
        task(
          'Seek the Queen of Dawnhold',
          'queen',
          'Two waves from the balcony. Only one is for you.',
        ),
      !scan &&
        task(
          'Ring the Maw with light',
          'campaign',
          'Start a mine in the gold pool. Follow the Crown’s chain all the way round. The eye must cross to the Tick too.',
        ),
      !spent &&
        task(
          'Put the lantern out',
          'campaign',
          'Listen to Pip at the field table. Snuff the last light.',
        ),
      !heard &&
        task(
          'Face the Pilgrim',
          'twin',
          'Look at his hand. One of you has ink on his thumb.',
        ),
      !slide &&
        task(
          'Compare the two kingdoms',
          'compare',
          'Slide the glass aside. Watch what the Crown Guard fails to see.',
        ),
      !tick &&
        task(
          'Make a mark the guards can read',
          'child',
          'Take both notebooks to the Academy. Try the pattern on the Tick first.',
        ),
      !mark &&
        task(
          'Give him the last light',
          'campaign',
          'The villager drew a ring at the ' +
            breach +
            '. Leave him that spot.',
        ),
      task(
        'Ride with the apprentice',
        'weavers',
        'Take the Mark to a mill that can make enough for everyone.',
      ),
    ),
    spots: [
      spot(
        'ribs',
        'Whale Rib',
        -4.43,
        7.84,
        2.83,
        1.05,
        'The ribs of a whale stand up like a cathedral. A man at the dig remembers a second set of sandals, going the other way.',
      ),
      spot(
        'greatwall',
        'The Great Wall',
        -9.96,
        3.61,
        3.04,
        1.19,
        'DAYS WITHOUT AN INVASION   3,653. Behind the board, the arrow slits look out to sea. Down in the valley, black flowers are opening.',
        ...(wall
          ? []
          : [
              {
                label: 'Look over the parapet',
                flag: 'wall',
                line: 'The enemy is already on this side of the wall.',
              },
            ]),
      ),
      spot(
        'child',
        'The Academy',
        -6.34,
        -3.63,
        2.1,
        0.82,
        slide
          ? mark
            ? 'A little guard offers the costume a hand up.'
            : tick
              ? 'The guard throws his wooden spear. It finds the disguised child, even in the dark.'
              : 'Two small desks slide together. You have a word, a form, a fit and a name. The children lend you a guard to test them on.'
          : turned
            ? 'The costume has a bare patch on the back. When the child turns, the guards walk past.'
            : 'A child in a Blight costume is teaching the guards a game. “Stand perfectly still when the great eye passes overhead. Someone always blinks.”',
        ...(!turned
          ? [
              {
                label: 'Wait for him to turn',
                flag: 'turned',
                beat: 'child' as const,
              },
            ]
          : slide && !tick
            ? [book]
            : []),
      ),
      spot(
        'bazaar',
        'Bubble Bazaar',
        8.47,
        3.26,
        2.88,
        1.21,
        jar
          ? 'The top hat has taken itself off. The jar marked TAME BLIGHT rattles in your pack.'
          : '“Three,” the top hat whispers. “Three brass buttons. Going out is natural. A glass jar keeps the wind away. You can always keep things as they are.”',
        ...(jar
          ? []
          : [
              {
                label: 'Buy the jar · 3 buttons',
                flag: 'offer',
                take: 'Glass jar',
                line: 'You undo three buttons at your cuff. The dealer goes through a door you cannot see.',
              },
              ...(!offered
                ? [
                    {
                      label: 'Keep the buttons',
                      flag: 'offer',
                      line: 'The jar goes back on the shelf.',
                    },
                  ]
                : []),
            ]),
      ),
      spot(
        'queen',
        'Dawnhold',
        -0.41,
        -5.69,
        3.47,
        1.34,
        waved
          ? 'The Queen leans over the balcony to watch the field table.'
          : unwritten.length
            ? 'The Queen will hear a report from each ward before she lends you her crown.'
            : 'She raises her hand to you. Then she turns a little and waves at the space beside you.',
        ...(!waved && !unwritten.length
          ? [
              {
                label: 'Take the crystal crown',
                flag: 'waved',
                take: 'Crystal crown',
                line: 'The first lighthouse must take its light from here.',
              },
            ]
          : []),
      ),
      spot(
        'campaign',
        'Field table',
        -1.39,
        0.34,
        1.52,
        1.26,
        mark
          ? 'Five lights. Two sets of fingerprints.'
          : tick
            ? 'Your villager is lifting his lamp. You have oil enough for four others.'
            : spent
              ? 'The Maw is spreading again. One black petal curls right through a lighthouse.'
              : scan
                ? 'Wick looks at the last inch of wick. “Now, Great Eye.” Pip puts her hand on his. “Wick. Put it out. Just once.”'
                : waved
                  ? 'Two infestations. The Maw is swallowing houses. The Tick is still small. A note reads “Mine the gold pool. Pay the lighthouses in oil.”'
                  : 'A tableful of lighthouses, waiting for the Queen’s crown.',
        ...(!waved || mark
          ? []
          : !scan || tick
            ? [book]
            : !spent
              ? [
                  {
                    label: 'Snuff the last flame',
                    flag: 'spent',
                    flame: false,
                    beat: 'twin' as const,
                  },
                ]
              : []),
      ),
      {
        ...spot(
          'twin',
          'The Pilgrim',
          1.07,
          1.86,
          2.04,
          0.73,
          heard
            ? foundPages(s).length
              ? 'Your copies lie on top of his pages. Each letter fills a little hollow. He runs a finger over the words you found.'
              : 'He turns your empty lantern over. A first light is still burning in the glass.'
            : '“You saw my lake. Mine went out first. Every time I came near, you raised the light. I couldn’t reach you.” His thumb leaves an ink stain on yours.',
          ...(!heard
            ? [
                {
                  label: 'Take his hand',
                  flag: 'other',
                  beat: 'embrace' as const,
                },
              ]
            : []),
        ),
        hidden: !spent,
      },
      spot(
        'compare',
        'Royal eyepiece',
        4.31,
        -3.17,
        2.54,
        1,
        slide
          ? 'Every guard at his post. And a tiny shape going right past them.'
          : heard
            ? 'He takes the far edge of the slide. The two of you slide the kingdom out of its frame.'
            : 'It takes two hands, almost a kingdom apart, to work the brass catches.',
        ...(heard && !slide ? [book] : []),
      ),
      spot(
        'lintel',
        'Magenta thread',
        -11.16,
        -6.17,
        1.63,
        0.6,
        'A thread stretched above a door. The soldiers check for it on their last round. Someone lives here.',
      ),
      spot(
        'ark',
        'Southern Shoals',
        10.14,
        8.19,
        2.16,
        1.35,
        'SECOND CHANCE. In the little ark someone has packed two sets of everything. Even the spoons.',
      ),
      spot(
        'weavers',
        'Weavers’ Quarter',
        10.02,
        -6.65,
        3.43,
        0.91,
        mark
          ? '“You make the first one,” the apprentice says. “We can make all the rest.” A carpet unrolls at his feet.'
          : 'An apprentice has waited all night with his rug. He keeps asking for a pattern.',
        ...(mark ? [door] : []),
      ),
    ],
  }
}
