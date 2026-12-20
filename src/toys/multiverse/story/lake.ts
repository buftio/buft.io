import {
  has,
  owns,
  spot,
  task,
  first,
  type Chapter,
  type Save,
  type Ending,
} from './types.ts'
export const epilogues = {
  watch: { name: 'The Watch', time: 85, line: 'He was sure it was enough.' },
  wall: {
    name: 'The Wall',
    time: 24,
    line: 'Nothing came in. Nothing came out.',
  },
  turns: {
    name: 'The Turns',
    time: 59,
    line: 'Someone always blinks. So we took turns.',
  },
}
export function choices(s: Save) {
  const open = s.doors.filter(Boolean).length
  return {
    watch: true,
    wall: !open && owns(s, 'Glass jar'),
    turns: open > 0,
    open,
  }
}
const turns = [0, 5.7, 12.6, 19.3, 24.6, 35.3, 40.8, 46.5, 52.2]
const wall = [0, 6.1, 12, 17.2]
export function phase(ending: Ending, t: number) {
  const times = ending === 'turns' ? turns : wall
  return times.filter((v) => t >= v).length - 1
}
export function lake(s: Save): Chapter {
  const net = has(s, 'net')
  const dark = has(s, 'black')
  const sleep = has(s, 'pillow')
  const talk = has(s, 'stay')
  const open = choices(s).open
  const text =
    open === 9
      ? 'Every door is open.'
      : !open
        ? 'All nine doors are shut.'
        : open === 1
          ? 'One door is open.'
          : open + ' doors are open.'
  return {
    site: 'lake',
    place: 'The lake',
    title: 'Someone Always Blinks',
    start: [3.61, 2.36],
    bounds: [5.89, 4.23],
    yaw: -0.21,
    pitch: 0.414,
    distance: 12.81,
    blocks: [
      [-0.87, -2.72, 1.14],
      [-0.85, 0.05, 0.59],
      [5, -1.42, 0.51],
      [-5.51, -2.1, 0.42],
    ],
    wrong: '',
    finding: 'Someone always blinks.',
    task: first(
      !net &&
        task(
          'Unroll the mill’s net',
          'skiff',
          'The little boat with the mill’s pattern has come to rest at the east bank.',
        ),
      !dark &&
        task(
          'Look below the water',
          'still',
          'Try the thread where you saw the first reflection fail.',
        ),
      !sleep &&
        task(
          'Read the stone once more',
          'pillow',
          'There is still room for a first tally. Or for a pillow.',
        ),
      !talk &&
        task(
          'Call to the other shore',
          'friend',
          'There is a man waiting on the western side of the stone.',
        ),
      task(
        'Choose what to do with the fire',
        'coals',
        'This is your last choice. ' + text,
      ),
    ),
    spots: [
      spot(
        'skiff',
        'A sail of diamonds',
        5.38,
        1.87,
        2.14,
        0.574,
        net
          ? 'All the folds lie flat. A fine thread disappears over the side.'
          : 'A boat has come from behind the rock, where there was only stone. Its sail has the pattern you made at the mill.',
        ...(!net
          ? [
              {
                label: 'Unroll the net',
                flag: 'net',
                use: 'Woven net',
                take: 'Nine wicks',
                line: 'A row of nine little wicks. A thread from each to the water.',
              },
            ]
          : []),
      ),
      spot(
        'still',
        'Black water',
        -5.34,
        -0.41,
        0.394,
        0.18,
        dark
          ? 'No answer yet. A tug at the other end of the thread.'
          : 'The moon is missing from the water. All nine fires have gone out. On the far side of the lake the same nine flowers wait.',
        ...(net && !dark
          ? [
              {
                label: 'Lower the thread',
                flag: 'black',
                line: 'There is a hand on the other end.',
              },
            ]
          : []),
      ),
      spot(
        'pillow',
        'The empty stone',
        -0.71,
        -2.44,
        1.77,
        1.237,
        sleep
          ? 'Two sandals, side by side. Not a mark on the stone.'
          : '3,653 nights on his stone. No tally on yours. The hollow beneath the carving is the shape of your head.',
        ...(dark && !sleep
          ? [
              {
                label: 'Set the stone by the fire',
                flag: 'pillow',
                line: 'The stone is warm from the fire.',
              },
            ]
          : []),
      ),
      spot(
        'friend',
        'A stranger no longer',
        -3.37,
        1.59,
        2.11,
        0.71,
        talk
          ? 'He holds out two empty hands. They have the same old burns.'
          : '“I tried to keep all nine alight. I thought if I could hold on for one more night, the children might have time to find a way.”',
        ...(sleep && !talk
          ? [
              {
                label: 'Ask him to stay',
                flag: 'stay',
                line: '“Until the next watch.”',
                speaker: 'The Other',
              },
            ]
          : []),
      ),
      spot(
        'coals',
        'Last fire',
        -0.85,
        0.05,
        1.34,
        0.921,
        talk
          ? 'One flame left, no oil in the lantern. ' +
              text +
              ' Wick kneels to coax a spark out of the ash. Pip waits.'
          : 'A few coals cling to the edge of the fire. One bright spot at the centre.',
        ...(talk
          ? [{ label: 'Decide who watches', open: 'choice' as const }]
          : []),
      ),
      spot(
        'branch',
        'Paper and string',
        3.37,
        -1.35,
        1.76,
        0.441,
        'The branch is empty. The paper lantern at your side is dark, but the nine panes still shine as you turn it.',
      ),
    ],
  }
}
