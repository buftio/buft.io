import { stone } from './stone.ts'
import { cafe } from './cafe.ts'
import type { Chapter, Save } from './types.ts'

export const chapters: ((s: Save) => Chapter)[] = [stone, cafe]
export function chapter(s: Save) {
  return chapters[s.chapter](s)
}
