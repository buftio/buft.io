import { cut, duration } from './edit.ts'

type Edit = keyof typeof duration

function words(edit: Edit, f: number) {
  const say = (name: string, beat: number) =>
    name + Math.max(0, Math.min(4, f - beat + 1))
  if (edit === 'x') {
    if (f < 60) return 'safe'
    if (f < 150) return 'lost'
    if (f < 240) return 'blink'
    if (f >= 330 && f < 660) return 'worlds'
    if (f >= 750 && f < 840) return 'out'
    if (f >= 930) return f >= 1050 ? 'closed' : 'play'
  } else {
    if (f < 134) return 'nights'
    if (f >= 360 && f < 480) return 'once'
    if (f >= 487 && f < 647) return 'water'
    if (f >= 699 && f < 833) return 'great'
    if (f >= 1080 && f < 1200) return say('louder', 1140)
    if (f >= 1890 && f < 2010) return say('watch', 1950)
    if (f >= 2700 && f < 2820) return 'castle'
    if (f >= 3300 && f < 3510) return say('burn', 3480)
    if (f >= 3660 && f < 3840) return 'out'
    if (f >= 5046) return f >= 5280 ? 'closed' : f >= 5160 ? 'play' : 'title'
  }
  return ''
}
export function layer(edit: Edit, f: number) {
  let { id, source, lid, previous } = cut(edit, f)
  if (previous) {
    do {
      f--
    } while (cut(edit, f).lid)
    ;({ id, source } = cut(edit, f))
  }
  const black = lid === 1 || (id === 'title' && edit === 'main' && f < 5046)
  const key = black ? '' : words(edit, f)
  return {
    black,
    id,
    source,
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
