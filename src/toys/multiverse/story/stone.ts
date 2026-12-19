import {
  first,
  has,
  owns,
  spot,
  task,
  type Chapter,
  type Save,
} from './types.ts'

export function stone(s: Save): Chapter {
  const lantern = owns(s, 'Paper lantern')
  const wick = has(s, 'wick')
  const shore = has(s, 'shore')
  const carved = has(s, 'carved')
  const fire = has(s, 'fire')
  const joined = has(s, 'joined')
  const asked = has(s, 'wave')
  return {
    title: 'The Stone',
    place: 'The lake',
    site: 'lake',
    start: [0.5, 1.7],
    bounds: [6, 4.55],
    pitch: 0.51,
    yaw: -0.2,
    distance: 12,
    wrong: 'Stay awake.',
    finding: 'A reflection can go out before the thing it reflects.',
    task: first(
      !fire &&
        task(
          'Inspect the watch fire',
          'fire',
          'Follow the gold diamond to the embers. Select it to walk over.',
        ),
      !carved &&
        task(
          'Read the carving on the stone',
          'stone',
          'Look near the great stone at the back of the fire.',
        ),
      !shore &&
        task(
          'Look into the water',
          'water',
          'A reflection is missing on the western shore.',
        ),
      !lantern &&
        task(
          'Take the paper lantern',
          'lantern',
          'It hangs from the low branch on the right.',
        ),
      !wick &&
        task(
          'Light the lantern at the fire',
          'fire',
          'Return to the flames with the folded lantern.',
        ),
      !joined &&
        task(
          'Meet the moon-boat',
          'moon',
          'The Folk have crossed from the east.',
        ),
      !asked &&
        task(
          'See whom Pip is waving to',
          'water',
          'Take the lamplighters back to the western shore.',
        ),
      task(
        'Set out for the buried café',
        'moon',
        'Take the little boat. Someone has already folded it for you.',
      ),
    ),
    spots: [
      spot(
        'fire',
        'Watch fire',
        -0.85,
        0.05,
        1.05,
        0.7,
        wick
          ? 'The fire pulls towards the nearest lotus. So does the flame behind the paper.'
          : lantern
            ? 'A wick of twisted yarn. Bring it close enough and the flame will fork.'
            : 'Nine threads run from the coals to the flowers. All night you have been tying the same thread back on.',
        ...(!fire
          ? [
              {
                label: 'Inspect the coals',
                flag: 'fire',
                line: 'The knot holds only while you look at it.',
              },
            ]
          : []),
        ...(lantern && !wick
          ? [
              {
                label: 'Light the paper lantern',
                flag: 'wick',
                flame: true,
                line: 'A crescent of pale wood bumps the stone.',
              },
            ]
          : []),
      ),
      spot(
        'stone',
        'Carved stone',
        -0.9,
        -2.85,
        1.88,
        1.12,
        'A line of nine flowers. No tally marks. Your thumb knows exactly where to look for them.',
        ...(!carved
          ? [
              {
                label: 'Trace the carving',
                flag: 'carved',
                line: 'There is a folded page in the crack. The writing is yours.',
              },
            ]
          : []),
      ),
      spot(
        'water',
        'Still water',
        -5.35,
        -0.45,
        0.57,
        0.05,
        joined
          ? 'Pip waves. The water waves back, a fraction too late.'
          : 'Under the far flower a patch of water has gone dark. Above it the flame is still burning.',
        ...(!shore
          ? [
              {
                label: 'Watch the reflection',
                flag: 'shore',
                line: 'One beat later, the flower goes dark too.',
              },
            ]
          : []),
        ...(joined && !asked
          ? [
              {
                label: 'Kneel beside Pip',
                flag: 'wave',
                speaker: 'Pip  /  Old Wick',
                line: '“Who’s that?”   “Nobody. Don’t wave.”',
              },
            ]
          : []),
      ),
      ...(!lantern
        ? [
            spot(
              'lantern',
              'Paper lantern',
              3.5,
              -1.2,
              1.62,
              0.36,
              'Nine clear panes. Someone has scratched out the first instruction. Stay awake.',
              {
                label: 'Take the lantern',
                take: 'Paper lantern',
                line: 'The frame is light enough to carry a house in.',
              },
            ),
          ]
        : []),
      ...(wick
        ? [
            {
              ...spot(
                'moon',
                'Moon-boat',
                5.76,
                1.02,
                0.96,
                0.18,
                joined
                  ? 'A pale prow points at the flower under the dunes. A folded boat is waiting inside the crescent.'
                  : '“Great Eye. The lamps won’t stay lit.”',
                ...(!joined
                  ? [
                      {
                        label: 'Make room for Wick and Pip',
                        flag: 'joined',
                        line: 'One keeps a taper. The other keeps a tally.',
                      },
                    ]
                  : asked
                    ? [{ label: 'Board the paper boat', cross: true }]
                    : []),
              ),
              speaker: !joined ? 'Old Wick' : undefined,
            },
          ]
        : []),
      spot(
        'sandals',
        'Two sandals',
        -3.6,
        2.58,
        0.31,
        0.15,
        'The petals burn without being used up. You left your sandals here on the first night.',
        {
          label: 'Turn them towards home',
          flag: 'sandals',
          line: 'One pair of prints comes ashore barefoot. Another never leaves the water.',
        },
      ),
    ],
  }
}
