import { port } from './port.ts'
import { customs } from './customs.ts'
import { pitch } from './pitch.ts'
import { stone } from './stone.ts'
import { cafe } from './cafe.ts'
import type { Chapter, Save } from './types.ts'

export const chapters: ((s: Save) => Chapter)[] = [
  stone,
  cafe,
  pitch,
  customs,
  port,
]
export function chapter(s: Save) {
  return chapters[s.chapter](s)
}
