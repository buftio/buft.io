import type { ProjectId } from '../lib/projects.ts'

// The index is chronological. The river follows what people make.
const order: ProjectId[] = [
  'akts',
  'glite',
  'sperasoft',
  'kontur',
  'marketdata',
  'yandex',
  'quantori',
  'lumiprobe',
  'epam',
]
export const banks = order.map((from, i) => ({
  from,
  left: order[(i + order.length - 1) % order.length],
  right: order[(i + 1) % order.length],
}))
