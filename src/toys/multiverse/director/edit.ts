export const rate = 60
export const duration = { main: 90 * rate, x: 18 * rate }

const sequence = [
  ['eye', 0, 0],
  ['dawn', 106, 0],
  ['cloak', 367, 0],
  ['wick', 542, 0],
  ['cord', 695, 1],
  ['wings', 889, 4],
  ['arch', 1050, 3],
  ['turf', 1252, 2],
  ['kick', 1388, 2],
  ['lotus', 1508, 0],
  ['empty', 1715, 2],
  ['stands', 1802, 2],
  ['loss', 1922, 0],
  ['aiko', 2054, 5],
  ['gaze', 2205, 7],
  ['one', 2356, 0],
  ['wave', 2520, 8],
  ['place', 2605, 8],
  ['again', 2673, 8],
  ['two', 2714, 8],
  ['castle', 2805, 8],
  ['child', 2944, 8],
  ['bird', 3008, 6],
  ['lanes', 3125, 6],
  ['maw', 3186, 8],
  ['ring', 3241, 8],
  ['sweep', 3331, 8],
  ['breach', 3389, 8],
  ['grip', 3510, 8],
  ['wait', 3600, 8],
  ['snuff', 3840, 8],
  ['tracks', 3960, 8],
  ['bell', 4200, 2],
  ['shuttle', 4320, 9],
  ['rafters', 4380, 9],
  ['sailors', 4440, 4],
  ['moth', 4500, 5],
  ['leap', 4530, 5],
  ['blast', 4560, 6],
  ['song', 4590, 6],
  ['beads', 4620, 7],
  ['laugh', 4650, 1],
  ['feast', 4680, 9],
  ['diamond', 4740, 9],
  ['sail', 4755, 10],
  ['rise', 4800, 0],
  ['nine', 4980, 0],
  ['title', 5040, 0],
  ['shut', 5280, 0],
] as const

const pickups = [
  ['pig', 0, 6, 60],
  ['gone', 60, 6, 90],
  ['outposts', 665, 8, 90],
] as const

const alternates = [
  ['step', 0, 0, 90],
  ['iris', 0, 0, 45],
  ['sand', 0, 1, 60],
  ['fork', 0, 1, 120],
  ['coin', 0, 3, 120],
  ['gatekeeper', 0, 3, 8],
  ['train', 0, 4, 90],
  ['beacon', 0, 4, 150],
  ['four', 0, 0, 60],
  ['fall', 0, 0, 90],
  ['desk', 0, 5, 60],
  ['stamp', 0, 5, 60],
  ['visitor', 0, 6, 30],
  ['bottles', 0, 7, 90],
  ['stranger', 0, 7, 7],
  ['wall', 0, 8, 90],
  ['jar', 0, 8, 45],
] as const

export type Id = (
  | typeof sequence
  | typeof pickups
  | typeof alternates
)[number][0]
export type Shot = {
  id: Id
  start: number
  chapter: number
  number: string
  frames: number
}
export const main: Shot[] = sequence.map(([id, start, chapter], i) => ({
  id,
  chapter,
  number: String(i + 1).padStart(2, '0'),
  start,
  frames: (sequence[i + 1]?.[1] ?? duration.main) - start,
}))
export const slates = main.concat(
  pickups.map(([id, start, chapter, frames], i) => ({
    id,
    start,
    chapter,
    number: 'x' + (i + 1),
    frames,
  })),
)

export function slate(id: string): Shot {
  const found = slates.find((s) => s.id === id)
  if (found) return found
  const alt = alternates.find(([key]) => key === id)
  if (!alt) throw Error('Unknown slate ' + id)
  const [key, start, chapter, frames] = alt
  return { id: key, start, chapter, frames, number: 'alt' }
}

type Part = [Id, number, number?, number?]
const pieces: Part[] = [
  ['pig', 60],
  ['gone', 85],
  ['eye', 87, 0, 105],
  ['cloak', 62, 5, 122],
  ['cord', 75, 10, 185],
  ['arch', 66, 33, 196],
  ['wings', 44, 40, 148],
  ['kick', 58, 44, 119],
  ['stands', 57, 0, 96],
  ['two', 71, 0, 85],
  ['outposts', 83, 0, 89],
  ['grip', 29, 0, 89],
  ['wait', 63, 92, 239],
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
  main: [1802, 2714, 5040, 5280],
  x: [60, 537, 1050],
}
const shadow = [0.14, 0.41, 0.69, 0.81, 0.69, 0.41, 0.14]
const shut = [0.23, 0.73, 1, 1, 0.72, 0.21]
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
  const partial = id === 'stands' || id === 'two' || id === 'gone'
  const lid = blink ? ((partial ? shadow : shut)[local] ?? 0) : 0
  return {
    id,
    source,
    lid,
    local,
    previous: lid > 0 && local < (partial ? 3 : 2),
  }
}
export const impact = { interrupted: 2.55, hit: 2.6 }
export function kickTime(id: 'kick' | 'bell', seconds: number) {
  return id === 'kick'
    ? impact.interrupted - 0.4 * Math.max(0, 2 - 1 / rate - seconds)
    : impact.hit + seconds
}
export const roundFrame = (time: number) => Math.round(rate * time)
