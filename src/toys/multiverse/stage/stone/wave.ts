import type { Group } from 'three'
import type { Run } from '../../run'
import { has } from '../../story/types'

export function atWater(run: Run, id: string, companion: Group, dt: number) {
  const { save, settings, note, selected } = run.view
  const [x, z] = run.hero.at
  const reply =
    note &&
    has(save, 'wave') &&
    !run.hero.walking &&
    Math.hypot(x + 5.35, z + 0.45) < 1.42
  if (selected?.id !== 'water' && !reply) return false

  const pip = id === 'pip'
  const side = z > 0.27 ? -1 : 1
  const step = settings.reduced ? 1 : 1 - Math.exp(-dt * 7)
  const place = companion.position
  const t = settings.reduced ? 0 : run.t
  place.x += ((pip ? -5.74 : -4.93) - place.x) * step
  place.z += ((pip ? 0.73 : 1.35) * side - place.z) * step
  const wave = pip ? Math.max(0, Math.sin(t * 4)) : 0
  place.y = 0.038 + wave * 0.129
  const turn = -1.15 + wave * 0.59 - companion.rotation.y
  companion.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * step
  return true
}
