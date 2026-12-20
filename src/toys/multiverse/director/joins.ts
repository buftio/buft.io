import { cut, main, type Id } from './edit.ts'

type Blend = 'flame' | 'match' | 'rise' | 'wings' | 'sweep'
type Join = [Id, number, Blend]

const mainJoins: Join[] = [
  ['dawn', 19, 'flame'],
  ['cloak', 24, 'match'],
  ['cord', 13, 'flame'],
  ['arch', 18, 'wings'],
  ['turf', 22, 'rise'],
  ['loss', 25, 'match'],
  ['gaze', 16, 'flame'],
  ['one', 12, 'flame'],
  ['breach', 8, 'sweep'],
  ['grip', 15, 'match'],
]

const handles: Partial<Record<Id, number>> = {
  empty: 3,
  again: 3,
}
for (const [id, length] of mainJoins) {
  const previous = main[main.findIndex((shot) => shot.id === id) - 1]
  handles[previous.id] = length
}

export const extra = (id: Id) => handles[id] ?? 0

export function joinAt(edit: 'main' | 'x', frame: number) {
  const { id, local } = cut(edit, frame)
  const entry = mainJoins.find(
    ([target, length]) => target === id && local < length,
  )
  if (!entry) return
  const [, length, blend] = entry
  const before = cut(edit, frame - local - 1)
  const source = before.source + local + 1
  return { id: before.id, source, blend, progress: (local + 1) / (length + 1) }
}
