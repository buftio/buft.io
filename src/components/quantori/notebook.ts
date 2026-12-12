import { candidates, slots, isSolved, guessOf, type Dock } from './dock.ts'

const key = 'buft.docking.v1'

export function recordDiscovery(dock: Dock) {
  if (!isSolved(dock)) return
  try {
    localStorage.setItem(key, JSON.stringify(guessOf(dock)))
  } catch {}
}

export function readDiscovery() {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (
      !Array.isArray(ids) ||
      ids.length !== slots.length ||
      new Set(ids).size !== ids.length ||
      !ids.every((i) => Number.isInteger(i) && candidates[i])
    )
      return null
    return ids.map((i) => candidates[i])
  } catch {
    return null
  }
}
