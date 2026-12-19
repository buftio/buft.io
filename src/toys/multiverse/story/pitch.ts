import {
  book,
  door,
  first,
  has,
  owns,
  spot,
  task,
  type Chapter,
  type Save,
} from './types.ts'

export const trials = [
  { range: 7.4, height: 1.5, wall: 4, bar: 1.8, name: 'The practice hoop' },
  { range: 11.5, height: 2.6, wall: 5.5, bar: 3.1, name: 'The bell' },
]

export function trajectory(angle: number, speed: number, n: number) {
  const { range, height, wall, bar } = trials[n]
  const theta = (angle * Math.PI) / 180
  const y = (x: number) =>
    0.22 + Math.tan(theta) * x - 4.9 * (x / (speed * Math.cos(theta))) ** 2
  const blocked = y(wall) < bar + 0.2
  const delta = y(range) - height
  const hit = !blocked && Math.abs(delta) <= 0.65
  const points: [number, number][] = []
  const end = blocked ? wall : range
  for (let i = 0; i <= 60; i++) {
    const x = (end * i) / 60
    points.push([x, Math.max(0.18, y(x))])
    if (y(x) < 0.18) break
  }
  const readout = blocked
    ? 'Into the wall. Lift the angle or give it more speed.'
    : hit
      ? n
        ? 'The ghost strikes bronze. The real ball can follow.'
        : 'Through the hoop. Try the high wall now.'
      : delta > 0
        ? delta.toFixed(1) + ' m high. Ease off the speed.'
        : y(range) < 0
          ? 'It fell short. Add speed or lower a steep angle.'
          : (-delta).toFixed(1) + ' m low. Try a little more speed.'
  return { points, readout, hit, y }
}

export function pitch(s: Save): Chapter {
  const bag = owns(s, 'Boot hook'),
    ball = owns(s, 'Match ball'),
    lit = has(s, 'bell')
  const plan = has(s, 'editor')
  return {
    site: 'sperasoft',
    place: 'Sperasoft',
    title: 'The Dark Pitch',
    start: [-3.5, 5.4],
    bounds: [10.5, 8.1],
    pitch: 0.49,
    yaw: -0.35,
    distance: 14.5,
    wrong: 'No time to test.',
    finding: 'Try it small first. A ghost can miss a hundred times.',
    walls: [
      [4.81, -6.59, 8.55, -3.43],
      [-1.91, -7.57, 1.91, -6.4],
      [6.76, 1.37, 7.84, 4.33],
    ],
    blocks: [
      [-1.05, 0, 0.63],
      [0, 0, 0.63],
      [1.05, 0, 0.63],
      [-7, -1, 0.46],
      [6.6, -2, 0.6],
    ],
    task: first(
      !lit &&
        !bag &&
        !ball &&
        task(
          'Search the abandoned kit',
          'kit',
          'The red bag is open. Look inside the boot.',
        ),
      bag &&
        task(
          'Free the ball in the stands',
          'net',
          'Reach it with the long hook.',
        ),
      !lit &&
        !plan &&
        task(
          'Try a ghost kick',
          'editor',
          'Use the editor beside the white line. Clear the wall and land inside the brass hoop, then aim at the bell.',
        ),
      !lit &&
        task(
          'Take the kick for real',
          'spot',
          'The ground remembers your settings. The white spot is at the near end of the pitch.',
        ),
      task(
        'Follow the bell out',
        'tunnel',
        'The players’ tunnel has filled with gold dust.',
      ),
    ),
    spots: [
      spot(
        'kit',
        'Abandoned kit',
        -6.8,
        2,
        1,
        0.65,
        bag || ball || lit
          ? 'A pair of shoes for a boy with two left feet.'
          : 'Half-time oranges. A shin guard with a small tooth in it. Under a boot, a long hook for pulling down nets.',
        ...(!bag && !ball && !lit
          ? [
              {
                label: 'Take the boot hook',
                take: 'Boot hook',
                line: 'Somebody tried to climb the net in wet sandals.',
              },
            ]
          : []),
      ),
      spot(
        'net',
        'Upper stand',
        6.68,
        -4.72,
        3.32,
        1.77,
        ball || lit
          ? 'The net holds a few grains of sugar.'
          : 'The last match ball is wedged between two seats. Stretch as far as you like. It stays a finger away.',
        ...(bag
          ? [
              {
                label: 'Unhook the ball',
                use: 'Boot hook',
                take: 'Match ball',
                line: 'A thin line of chalk runs from the ball to the editor.',
              },
            ]
          : []),
      ),
      spot(
        'editor',
        'Course editor',
        -4.78,
        -2,
        1.77,
        0.76,
        lit
          ? 'The ghost keeps taking the perfect kick.'
          : plan
            ? 'Two arcs in white chalk. You could draw them in your sleep.'
            : 'A game inside the game. Move the brass levers to send a chalk ball over a wall. Only a real one can ring the bell.',
        ...(ball && !plan ? [book] : []),
      ),
      spot(
        'spot',
        'Kick spot',
        0,
        5.5,
        0.4,
        0.24,
        lit
          ? 'The chalk is gone. A little clear circle remains.'
          : plan
            ? 'The crowd is holding a breath from ten years ago.'
            : 'A boot has scuffed the turf down to the clay. One ball left.',
        ...(plan && !lit
          ? [
              {
                label: 'Kick for real',
                flag: 'bell',
                use: 'Match ball',
                take: 'Brass whistle',
                flame: true,
                beat: 'kick' as const,
              },
            ]
          : []),
      ),
      spot(
        'tunnel',
        'Players’ tunnel',
        -7.75,
        -6.3,
        3,
        0.85,
        lit
          ? 'A line of children queue with coin-sized tickets. On each a picture of the same gate.'
          : 'Locked. The keeper has left the bell rope on the pitch.',
        ...(lit ? [door] : []),
      ),
      spot(
        'home',
        'Home bench',
        7.3,
        2.85,
        1.2,
        0.7,
        s.doors[0]
          ? 'A jam-stained thumbprint on a spare boot. The pastry cook has taken a seat.'
          : 'There are crumbs between two empty seats. Nothing fresh.',
      ),
      spot(
        'tower',
        'Floodlight',
        -7,
        -1,
        3.75,
        0.55,
        lit
          ? 'Each lamp wakes the next. The last has no wire back to the first.'
          : 'A mute relay. Bell to lamp. Lamp to lamp. No keeper.',
      ),
    ],
  }
}
