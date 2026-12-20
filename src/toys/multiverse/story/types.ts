import type { ProjectId } from '../../../lib/projects.ts'

export type Point = [number, number]
export type Ending = 'watch' | 'wall' | 'turns'
export type Quality = 'auto' | 'high' | 'low' | 'map'
export type Settings = { volume: number; quality: Quality; reduced: boolean }
export type Save = {
  chapter: number
  flags: string[]
  pack: string[]
  doors: boolean[]
  flame: boolean
  work: Record<string, string | number>
  position: Point
  seconds: number
  ending?: Ending
}
export type WindowName =
  | 'inspect'
  | 'book'
  | 'notes'
  | 'pack'
  | 'map'
  | 'settings'
  | 'help'
  | 'door'
  | 'restart'
  | 'choice'
  | 'credits'
  | 'encounter'
export type Patch = {
  flag?: string
  take?: string
  use?: string
  flame?: boolean
  work?: Save['work']
}
export type Choice = Patch & {
  label: string
  open?: WindowName
  line?: string
  speaker?: string
  beat?: import('./beats.ts').Scene
  cross?: boolean
}
export type Spot = {
  id: string
  label: string
  at: Point
  height: number
  radius: number
  text: string
  options: Choice[]
  speaker?: string
  hidden?: boolean
}
export type Task = { goal: string; targets: string[]; hint: string }
export type Chapter = {
  title: string
  site: ProjectId | 'lake'
  place: string
  start: Point
  bounds: Point
  pitch?: number
  yaw?: number
  distance?: number
  blocks?: [number, number, number][]
  walls?: [number, number, number, number][]
  spots: Spot[]
  task: Task
  wrong: string
  finding: string
}

export function spot(
  id: string,
  label: string,
  x: number,
  z: number,
  height: number,
  radius: number,
  text: string,
  ...options: Choice[]
): Spot {
  return { id, label, at: [x, z], height, radius, text, options }
}
export function task(
  goal: string,
  target: string | string[],
  hint: string,
): Task {
  return { goal, targets: typeof target === 'string' ? [target] : target, hint }
}
export function has(s: Save, flag: string) {
  return s.flags.includes(flag)
}
const discoveries = [
  [],
  ['word'],
  ['editor'],
  ['filed'],
  ['turn'],
  ['aiko', 'samuel'],
  ['pig', 'patient'],
  ['label'],
  ['mark'],
  ['woven'],
]
export function panes(s: Save) {
  const solved = discoveries[s.chapter]?.some((flag) => has(s, flag))
  return Math.min(
    9,
    s.doors.length + (solved && s.chapter > s.doors.length ? 1 : 0),
  )
}
export function owns(s: Save, item: string) {
  return s.pack.includes(item)
}
export function number(s: Save, key: string, fallback = 0) {
  const n = s.work[key]
  return typeof n === 'number' ? n : fallback
}
export const door: Choice = { label: 'Choose the crossing', open: 'door' }
export const book: Choice = { label: 'Open the notebook', open: 'book' }
const folk = 499632
export function safe(s: Save) {
  return folk - (has(s, 'pig') ? 1 : 0)
}
export function first(...steps: (Task | false)[]): Task {
  return steps.find((t): t is Task => !!t)!
}
export function add(list: string[], value?: string) {
  return value && !list.includes(value) ? [...list, value] : list
}
export function change(s: Save, p: Patch): Save {
  return {
    ...s,
    flags: add(s.flags, p.flag),
    pack: add(p.use ? s.pack.filter((i) => i !== p.use) : s.pack, p.take),
    flame: p.flame ?? s.flame,
    work: p.work ? { ...s.work, ...p.work } : s.work,
  }
}
