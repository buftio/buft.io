export const rate = 60
export const duration = { main: 90 * rate, x: 18 * rate }

const sequence = [
  ['eye', 0, 0, '01'],
  ['step', 2.5, 0, '02'],
  ['lotus', 4, 0, '03'],
  ['loss', 6, 0, '04'],
  ['cloak', 8, 0, '05'],
  ['wick', 11, 0, '06'],
  ['iris', 14.25, 0, '07a'],
  ['sand', 15, 1, '07b'],
  ['cord', 16, 1, '08'],
  ['fork', 18, 1, '09'],
  ['turf', 20, 2, '10'],
  ['kick', 21, 2, '11'],
  ['empty', 23, 2, '12a'],
  ['stands', 23.5, 2, '12b'],
  ['coin', 24.5, 3, '13'],
  ['arch', 26.5, 3, '14'],
  ['train', 28, 4, '15'],
  ['wings', 29.5, 4, '16'],
  ['beacon', 31.5, 4, '17'],
  ['four', 34, 0, '18'],
  ['desk', 35, 5, '19'],
  ['stamp', 36, 5, '20'],
  ['aiko', 37, 5, '21'],
  ['lanes', 38, 6, '22'],
  ['bird', 39.5, 6, '23'],
  ['visitor', 41, 6, '23b'],
  ['bottles', 41.5, 7, '24'],
  ['gaze', 43, 7, '25'],
  ['one', 44, 0, '26'],
  ['castle', 45, 8, '27'],
  ['wall', 47, 8, '28'],
  ['wave', 48.5, 8, '29a'],
  ['place', 49, 8, '29b'],
  ['again', 49.5, 8, '29c'],
  ['two', 50, 8, '29d'],
  ['child', 50.5, 8, '30a'],
  ['jar', 51.25, 8, '30b'],
  ['maw', 52, 8, '31'],
  ['ring', 53, 8, '32'],
  ['sweep', 55, 8, '33'],
  ['breach', 56.5, 8, '34'],
  ['grip', 58.5, 8, '35'],
  ['wait', 60, 8, '36'],
  ['snuff', 64, 8, '37'],
  ['tracks', 66, 8, '38'],
  ['bell', 70, 2, '39'],
  ['shuttle', 72, 9, '40'],
  ['rafters', 73, 9, '41'],
  ['sailors', 74, 4, '42'],
  ['moth', 75, 5, '43a'],
  ['leap', 75.5, 5, '43b'],
  ['blast', 76, 6, '44a'],
  ['song', 76.5, 6, '44b'],
  ['beads', 77, 7, '45a'],
  ['laugh', 77.5, 1, '45b'],
  ['feast', 78, 9, '46'],
  ['diamond', 79, 9, '47a'],
  ['sail', 79.25, 10, '47b'],
  ['rise', 80, 0, '48'],
  ['nine', 83, 0, '49'],
  ['title', 84, 0, '50'],
  ['shut', 88, 0, '51'],
] as const

const pickups = [
  ['pig', 0, 6, 'x01', 60],
  ['gone', 60, 6, 'x02', 90],
  ['fall', 240, 0, 'x04', 90],
  ['gatekeeper', 465, 3, 'x07b', 8],
  ['stranger', 608, 7, 'x10b', 7],
  ['outposts', 660, 8, 'x12', 90],
] as const

export type Id = (typeof sequence | typeof pickups)[number][0]
export type Shot = {
  id: Id
  start: number
  chapter: number
  number: string
  frames: number
}
export const main: Shot[] = sequence.map(([id, at, chapter, number], i) => ({
  id,
  chapter,
  number,
  start: at * rate,
  frames: ((sequence[i + 1]?.[1] ?? 90) - at) * rate,
}))
export const slates = main.concat(
  pickups.map(([id, start, chapter, number, frames]) => ({
    id,
    start,
    chapter,
    number,
    frames,
  })),
)

export function slate(id: string) {
  const found = slates.find((s) => s.id === id)
  if (!found) throw Error('Unknown slate ' + id)
  return found
}

type Part = [Id, number, number?, number?]
const pieces: Part[] = [
  ['pig', 60],
  ['gone', 90],
  ['step', 90, 5, 89],
  ['fall', 90],
  ['cord', 45, 6, 76],
  ['kick', 45, 65, 119],
  ['arch', 45, 22, 77],
  ['gatekeeper', 8],
  ['beacon', 45, 65, 134],
  ['stamp', 45, 6, 59],
  ['gaze', 45, 9, 59],
  ['stranger', 7],
  ['shuttle', 45, 7, 56],
  ['outposts', 90],
  ['grip', 24, 0, 89],
  ['wait', 66, 92, 239],
  ['snuff', 30, 0, 34],
  ['bell', 60, 0, 87],
  ['title', 120],
  ['shut', 30],
]
type Edit = keyof typeof duration
type Interval = {
  id: Id
  start: number
  frames: number
  first: number
  last: number
}
const schedule = (parts: Part[]) => {
  let start = 0
  return parts.map(
    ([id, frames, first = 0, last = first + frames - 1]): Interval => {
      const part = { id, start, frames, first, last }
      start += frames
      return part
    },
  )
}
const edits = {
  main: schedule(main.map(({ id, frames }): Part => [id, frames])),
  x: schedule(pieces),
}
export const blinks = {
  main: [150, 1380, 2040, 2460, 2640, 3000, 5040, 5280],
  x: [60, 465, 608, 1050],
}
export function cut(edit: Edit, frame: number) {
  const segment = edits[edit].find(
    (s) => frame >= s.start && frame < s.start + s.frames,
  )
  if (!segment) throw Error('Frame out of range ' + frame)
  const { id, start, frames, first, last } = segment
  const local = frame - start
  const source =
    first + Math.round(((last - first) * local) / Math.max(1, frames - 1))
  const blink = blinks[edit].includes(start)
  const short = edit === 'x' && (start === 465 || start === 608)
  const lid = blink
    ? ((short ? [0.32, 1, 1, 0.34] : [0.23, 0.73, 1, 1, 0.72, 0.21])[local] ??
      0)
    : 0
  return { id, source, lid, previous: lid > 0 && local < (short ? 1 : 2) }
}
export const impact = { interrupted: 2.55, hit: 2.6 }
export function kickTime(id: 'kick' | 'bell', seconds: number) {
  return id === 'kick'
    ? impact.interrupted - 0.4 * Math.max(0, 2 - 1 / rate - seconds)
    : impact.hit + seconds
}
export const roundFrame = (time: number) => Math.round(rate * time)
