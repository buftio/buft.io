import type { Run } from '../../run'
import { ease } from '../craft'

export const mast = 0.774
export function voyage(run: Run) {
  const k =
    run.view.beat === 'return' && !run.view.settings.reduced
      ? ease(run.beatTime, 0.22, 8.69)
      : 1
  const angle = -1.61 + k * 1.91
  const x = 7.26 * Math.cos(angle)
  const z = 5.85 * Math.sin(angle)
  const yaw = -Math.atan2(5.85 * Math.cos(angle), -7.26 * Math.sin(angle))
  return { k, angle, x, z, yaw }
}
