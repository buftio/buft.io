import {
  build,
  charge,
  economy,
  LINK,
  POST,
  SCAN,
} from '../../lib/dawnhold/build.ts'
import {
  CELL,
  createWar,
  reveal,
  step,
  type Point,
} from '../../lib/dawnhold/sim.ts'
import { lamps } from './story/lens.ts'

export const castle = { x: 1130, y: 5320 }
export const maw = { x: 8750, y: 5200 }
export const tick = { x: 3500, y: 1890 }
export const size = { width: 13600, height: 10400 }
const pool = { x: 3860, y: 5310, rich: 1.34 }
const ring = lamps.map((label, i) => {
  const a = (i - 1) * Math.PI * 0.4
  return {
    label,
    x: Math.round(maw.x + Math.sin(a) * 2460),
    y: Math.round(maw.y - Math.cos(a) * 2460),
  }
})
export const stops = [
  { ...pool, label: 'Gold pool' },
  ...ring,
  { label: 'Reef', x: 4840, y: 8300 },
  { label: 'Tower', x: 12330, y: 2320 },
]
export const routes = [castle, ...stops].flatMap((p, i) =>
  stops
    .slice(i)
    .filter((q) => Math.hypot(p.x - q.x, p.y - q.y) <= LINK)
    .map((q) => [p, q]),
)
function seeds(p: Point, r: number) {
  return Array.from({ length: 14 }, (_, i): [number, number] => [
    p.x + r * Math.cos(i * 0.449),
    p.y + r * Math.sin(i * 0.449),
  ])
}
export function campaign(history: string) {
  const n = Math.ceil(size.width / CELL) * Math.ceil(size.height / CELL)
  const war = createWar(size, [seeds(maw, 835), seeds(tick, 381)], {
    tissue: new Uint8Array(n).fill(1),
    folk: new Uint8Array(n),
    castles: [castle],
    deposits: [pool],
  })
  const active = new Set<number>()
  function place(i: number) {
    const p = stops[i]
    if (!p || active.has(i)) return 'taken'
    const kind = build(war, p.x, p.y, 0)
    if (kind === 'post' || kind === 'mine') {
      active.add(i)
      economy(war, 4)
      step(war, 0.1)
    }
    return kind
  }
  for (const c of history) place(Number(c))
  const complete = ring.every((_, i) => active.has(i + 1))
  const oil = Math.floor(war.fat)
  const scan = (p: Point) => {
    if (!charge(war)) return false
    reveal(war, p.x - 1430, p.y - 1440, p.x + 1430, p.y + 1440)
    step(war, 0.4)
    return true
  }
  return { war, active, complete, oil, place, scan, cost: POST, sweep: SCAN }
}

export const ciphers = [
  {
    field: 'Word',
    choices: ['Stray', 'Stay'],
    right: 1,
    why: 'The café dictionary. Ask someone to remain.',
  },
  {
    field: 'Form',
    choices: ['Three seals', 'One seal'],
    right: 0,
    why: 'One form that all three banks would honour.',
  },
  {
    field: 'Fit',
    choices: ['Any edge', 'Exact edge'],
    right: 1,
    why: 'In the ward, only a matching shadow would hold.',
  },
  {
    field: 'Name',
    choices: ['Position', 'Colour'],
    right: 0,
    why: 'Both bottles were red. Where the bead sat changed its name.',
  },
]
export function testMark(choices: number[]) {
  return ciphers.find((item, i) => item.right !== choices[i])?.why
}
