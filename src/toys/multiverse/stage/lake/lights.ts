import type { Run } from '../../run'
import { ease } from '../craft'

export const returning = Array.from({ length: 9 }, (_, i) => [
  (4 - i) * 2.06,
  -10.23 + 0.22 * (i - 4) ** 2,
])
export const ignition = (i: number) => 24.9 + i * 0.91

export function kindled(run: Run, i: number, mirror: boolean) {
  const s = run.since - ignition(i) - (mirror ? 0.41 : 0)
  if (run.view.settings.reduced) return ease(s, -0.09, 0.82)
  return ease(s, -0.09, 0.19) * (1 + 0.34 * Math.exp(-Math.max(0, s) * 4))
}
