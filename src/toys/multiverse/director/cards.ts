import { cut, duration, mainTitle, offset } from './edit.ts'
import { extra } from './joins.ts'

type Edit = keyof typeof duration

export const questions = {
  world: 'What is this world?',
  blink: 'Who blinks?',
  care: 'Why should I care?',
}

const moments: [keyof typeof questions, number, number, number][] = [
  ['world', 139, 298, 27],
  ['blink', 1514, 1630, 17],
  ['care', 2364, 2488, 21],
]

function words(f: number) {
  if (f >= 3660 && f < 3840) return 'out'
  if (f >= mainTitle.end) return 'closed'
  if (f >= mainTitle.play) return 'play'
  if (f >= mainTitle.hit) return 'title'
  return ''
}
export function layer(edit: Edit, f: number) {
  const current = cut(edit, f)
  let { id, source } = current
  const { lid, previous, local } = current
  if (previous) {
    f -= local + 1
    const prior = cut(edit, f)
    id = prior.id
    source = prior.source + Math.min(extra(id), local + 1)
  }
  f += offset[edit]
  const black = lid === 1 || (id === 'title' && f < mainTitle.hit)
  const moment = moments.find(([, start, end]) => f >= start && f < end)
  const key = black ? '' : (moment?.[0] ?? words(f))
  let opacity = 1
  if (moment) {
    const [, start, end, fade] = moment
    const u = Math.min(1, (f - start + 1) / fade, (end - f) / fade)
    opacity = u * u * (3 - 2 * u)
  }
  return {
    black,
    id,
    source,
    opacity,
    card: key ? edit + '-' + key : '',
    mask: !black && lid ? edit + '-lid' + Math.round(lid * 100) : '',
  }
}
export function artwork() {
  const assets = new Set<string>()
  for (const edit of ['main', 'x'] as const) {
    for (let frame = 0; frame < duration[edit]; frame++) {
      const { card, mask } = layer(edit, frame)
      if (card) assets.add(card)
      if (mask) assets.add(mask)
    }
  }
  return [...assets]
}
