import { candidates, starts, isSolved, type Dock } from './dock.ts'

const key = 'buft.docking.v1'

export function recordDiscovery(dock: Dock) {
  if (!isSolved(dock)) return
  try {
    localStorage.setItem(key, JSON.stringify(dock.sequence))
  } catch {}
}

export function readDiscovery() {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (
      !Array.isArray(ids) ||
      ids.length !== starts.length ||
      new Set(ids).size !== ids.length ||
      !ids.every((i) => Number.isInteger(i) && candidates[i])
    )
      return null
    return ids.map((i) => candidates[i])
  } catch {
    return null
  }
}
