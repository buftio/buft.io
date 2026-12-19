import { lake } from './lake.ts'
import { mill } from './mill.ts'
import { dawning } from './dawnhold.ts'
import { lens } from './lens.ts'
import { ward } from './ward.ts'
import { desk } from './desk.ts'
import { port } from './port.ts'
import { customs } from './customs.ts'
import { pitch } from './pitch.ts'
import { stone } from './stone.ts'
import { cafe } from './cafe.ts'
import { imprint } from './imprints.ts'
import type { Chapter, Save } from './types.ts'

export const chapters: ((s: Save) => Chapter)[] = [
  stone,
  cafe,
  pitch,
  customs,
  port,
  desk,
  ward,
  lens,
  dawning,
  mill,
  lake,
]
export function chapter(s: Save) {
  const area = chapters[s.chapter](s)
  const trace = imprint(s)
  if (trace) area.spots.push(trace)
  return area
}
