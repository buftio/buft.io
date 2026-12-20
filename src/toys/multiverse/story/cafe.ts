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

export const words = [
  {
    heard: 'desert',
    word: 'dessert',
    sound: 'dih-ZURT',
    request: 'Something sweet, after supper.',
    wrong: 'A dune spills over the sugar bowl.',
    right: 'The sugar is white again. Two forks surface.',
    image: 'cake',
  },
  {
    heard: 'ghost',
    word: 'guest',
    sound: 'GEST',
    request: 'Someone to sit in the other chair.',
    wrong: 'The chair casts a shadow. The diner does not.',
    right: 'The chair sinks under a little weight.',
    image: 'guest',
  },
  {
    heard: 'stray',
    word: 'stay',
    sound: 'STAY',
    request: 'Ask them not to leave.',
    wrong: 'A collar without a cat. A trail of paw prints leads away.',
    right: 'The plate stays warm. The new word goes into the dictionary.',
    image: 'stay',
  },
] as const

export function cafe(s: Save): Chapter {
  const asked = has(s, 'order')
  const page = owns(s, 'Order slip') || has(s, 'word')
  const n = number(s, 'words')
  const learned = n === 3
  const table = has(s, 'table')
  const thread = owns(s, 'Rug thread')
  const awake = has(s, 'cafe')
  const revealed = has(s, 'print')
  return {
    title: 'Cake for Two',
    place: 'Glite',
    site: 'glite',
    start: [-3.6, 4.75],
    bounds: [10.85, 8.3],
    distance: 14.2,
    yaw: -0.32,
    pitch: 0.54,
    blocks: [
      [-3.72, -2.8, 0.64],
      [-3.72, -4, 0.74],
      [-3.15, -5, 0.69],
      [-2, -5, 0.69],
      [-0.8, -5, 0.69],
      [0.4, -5, 0.69],
      [1.6, -5, 0.69],
      [2.8, -5, 0.69],
      [-0.9, 0.89, 0.5],
    ],
    wrong: 'Say it louder.',
    finding: 'Stay. Ask them to show you what they heard.',
    task: first(
      !asked &&
        task(
          'Find the tutor in the dunes',
          'tutor',
          'Follow the sound of cups under the sand.',
        ),
      !page &&
        task(
          'Recover the windblown order',
          'order',
          'Look for a scrap on the cactus to the west.',
        ),
      !learned &&
        task(
          'Help the tutor picture the order',
          'tutor',
          'Use the slip with the tutor. Test what the tutor heard, then choose the word that matches the order.',
        ),
      !table &&
        task(
          'Inspect the table for two',
          'table',
          'The second place is still warm.',
        ),
      !revealed &&
        task(
          'Look under the café rug',
          'rug',
          'Pip can snuff the light. Look beneath the table in the dark.',
        ),
      !awake &&
        !thread &&
        task(
          'Follow the second set of prints',
          'fringe',
          'The tracks end at the weaving caught on the well.',
        ),
      !awake &&
        task(
          'Mend the pull cord and light the lamp',
          'lamp',
          'Use the rug thread at the brass lamp.',
        ),
      task(
        'Leave through the arch',
        'arch',
        'Each door can carry a friend or a stain. You decide which risk to take.',
      ),
    ),
    spots: [
      {
        ...spot(
          'tutor',
          'The tutor',
          0.92,
          -2.25,
          3.43,
          0.69,
          learned
            ? '“I heard: cake for two.”'
            : !asked
              ? 'The tutor mouths a word. A wave of sand comes through the window. On his slate a picture of a desert keeps drawing itself.'
              : page
                ? 'On the slip three wishes are written in syrup. The tutor can draw what he hears. Try each wish and look at the picture.'
                : 'A torn corner sticks to his sleeve. The rest of the order went west on the wind.',
          ...(!asked
            ? [
                {
                  label: 'Read the slate',
                  flag: 'order',
                  line: 'The customer wanted something sweet. Find the rest of the order.',
                },
              ]
            : page && !learned
              ? [book]
              : []),
        ),
        speaker: learned ? 'Tutor' : undefined,
      },
      ...(!page
        ? [
            spot(
              'order',
              'Order slip',
              -6.75,
              -2.72,
              1.67,
              0.57,
              'Sugar, two small thumbprints, a hurried note. “Something sweet. Someone to share it with. Ask them to stay.”',
              {
                label: 'Take the slip',
                take: 'Order slip',
                line: 'Three orders. One lesson on the reverse.',
              },
            ),
          ]
        : []),
      spot(
        'table',
        'Table for two',
        0,
        -0.64,
        1.45,
        1.17,
        learned
          ? 'One slice has been cut down the middle, the way you cut it. One fork is clean. There is a line of bright yarn under the table.'
          : 'A plate is just visible beneath the dune. Two spoons stand in the sand.',
        ...(learned && !table
          ? [
              {
                label: 'Lift the second plate',
                flag: 'table',
                line: 'The lamplight is so bright that it hides the pattern.',
              },
            ]
          : []),
      ),
      ...(table
        ? [
            spot(
              'rug',
              'Borrowed rug',
              -1.35,
              0.34,
              0.44,
              0.1,
              s.flame && !revealed
                ? 'Something glints through the weave. Pip has been waiting for you to ask.'
                : 'Two trails of flour, one leading to the well. Bright wool is tucked between the stones.',
              ...(!revealed
                ? [
                    {
                      label: s.flame
                        ? 'Pip  ·  Snuff the lantern'
                        : 'Follow the prints',
                      flame: false,
                      flag: 'print',
                      line: 'The dark is full of footprints.',
                    },
                  ]
                : []),
            ),
          ]
        : []),
      ...(revealed && !awake && !thread
        ? [
            spot(
              'fringe',
              'Loose fringe',
              6.36,
              2.32,
              1.54,
              1.14,
              'A strand of red and gold is caught on the windlass. The weaver’s knot is from the other end of the lake.',
              {
                label: 'Wind the thread',
                take: 'Rug thread',
                line: 'It will reach the broken pull cord.',
              },
            ),
          ]
        : []),
      spot(
        'lamp',
        'Brass lamp',
        3.22,
        -3.34,
        3.42,
        0.5,
        awake
          ? 'Two shadows lean across the table.'
          : 'The pull cord ends a hand above your head.',
        ...(thread && !awake
          ? [
              {
                label: 'Knot the thread and pull',
                flag: 'cafe',
                flame: true,
                use: 'Rug thread',
                line: 'Pip points her snuffer at the arch. More tracks, on the other side.',
              },
            ]
          : []),
      ),
      spot(
        'arch',
        'The arch',
        6.08,
        -5.43,
        3.25,
        0.95,
        awake
          ? 'Cold air rushes through the wall. You can hear a crowd holding its breath.'
          : 'An unlit arch. A frayed cord runs from its keystone back to the café.',
        ...(awake ? [door] : []),
      ),
      spot(
        'spoon',
        'A teaspoon',
        -7.46,
        2.33,
        0.5,
        0.25,
        'The back of the spoon reflects a stadium. In the stands a single white ball.',
        {
          label: 'Polish the silver',
          flag: 'spoon',
          line: 'In the reflection the ball falls twice. The first time it passes through the bell.',
        },
      ),
    ],
  }
}
