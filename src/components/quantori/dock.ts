type Cells = [number, number][]

export const candidates: {
  name: string
  color: string
  cells: Cells
}[] = [
  {
    name: 'pink',
    color: '#e88fb4',
    cells: [
      [0, 0],
      [-1, 0],
      [0, 1],
      [-1, 1],
      [0, 2],
    ],
  },
  {
    name: 'teal',
    color: '#3fb8af',
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
    ],
  },
  {
    name: 'sky',
    color: '#6fa8dc',
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [1, 1],
    ],
  },
  {
    name: 'coral',
    color: '#f2766b',
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [1, 1],
    ],
  },
  {
    name: 'lilac',
    color: '#b48ad8',
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [-1, 0],
    ],
  },
  {
    name: 'amber',
    color: '#f2b84b',
    cells: [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
      [0, 2],
    ],
  },
]

export const starts = [-60, 90, -120]
export const step = 30
export const tolerance = 13

export type Dock = {
  sequence: number[]
  round: number
  angle: number
  bound: boolean
  moved: boolean
  hint: boolean
}

export function newDock(): Dock {
  return {
    sequence: [
      [1, 4],
      [2, 3],
      [0, 5],
    ].map((pair) => pair[Math.floor(Math.random() * 2)]),
    round: 0,
    angle: starts[0],
    bound: false,
    moved: false,
    hint: false,
  }
}

export const isSolved = (dock: Dock) =>
  dock.bound && dock.round === dock.sequence.length - 1

export const distance = (angle: number) => angle - 360 * Math.round(angle / 360)

// Catch the field even when a fast swipe skips across it between two events.
export function caught(from: number, to: number) {
  const target =
    (to > from ? Math.ceil(from / 360) : Math.floor(from / 360)) * 360
  return (
    Math.abs(to - target) <= tolerance ||
    (to > from ? to >= target : to <= target)
  )
}

export function turn(dock: Dock, angle: number): Dock {
  if (dock.bound) return dock
  const bound = caught(dock.angle, angle)
  const stop = bound ? 0 : Math.round(angle / step) * step
  return {
    ...dock,
    angle: stop,
    bound: bound || distance(stop) === 0,
    moved: true,
    hint: false,
  }
}

export function nextRound(dock: Dock): Dock {
  if (!dock.bound || isSolved(dock)) return dock
  const round = dock.round + 1
  return { ...dock, round, angle: starts[round], bound: false, hint: false }
}

export function guidance(angle: number) {
  const steps = Math.abs(distance(angle) / step)
  return `Turn ${distance(angle) > 0 ? 'left' : 'right'} ${steps === 1 ? 'once' : steps === 2 ? 'twice' : steps + ' times'}.`
}
