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

const key = 'buft.docking.v1'
export const rounds = 3

export function recordDiscovery(sequence: number[]) {
  try {
    localStorage.setItem(key, JSON.stringify(sequence))
  } catch {}
}

export function readDiscovery() {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (
      !Array.isArray(ids) ||
      ids.length !== rounds ||
      new Set(ids).size !== ids.length ||
      !ids.every((i) => Number.isInteger(i) && candidates[i])
    )
      return null
    return ids.map((i) => candidates[i])
  } catch {
    return null
  }
}
