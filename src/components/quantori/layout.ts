import { MathUtils, Vector3 } from 'three'

export type V3 = [number, number, number]

export type Phase =
  | 'dock'
  | 'grail'
  | 'papers'
  | 'flight'
  | 'ready'
  | 'play'
  | 'won'
  | 'lost'

export const ARENA: V3 = [3.33, 0, -0.2]
export const PIG: V3 = [1.47, 0, 0.4]
export const GUN: V3 = [0, 2.0, 0]
export const gunAt = { x: GUN[0], y: GUN[1], z: GUN[2] }

const at = (offset: V3): V3 => [
  ARENA[0] + offset[0],
  ARENA[1] + offset[1],
  ARENA[2] + offset[2],
]

export const stations: Record<Phase, { position: V3; target: V3 }> = {
  dock: { position: [0, 1.75, 2.8], target: [0, 1.5, -2.7] },
  grail: { position: [0.6, 4.4, 8.5], target: [0.6, 2.2, -2] },
  papers: { position: [0.6, 4.8, 9], target: [0.6, 1.4, -1] },
  flight: { position: at([0.79, 1.85, 3.99]), target: at([0.66, 0.88, 0.2]) },
  ready: { position: at([0, 10, 6.5]), target: at([0, 0, -2]) },
  play: { position: at([0, 10, 6.5]), target: at([0, 0, -2]) },
  won: { position: at([0, 6, 6]), target: at([0, 0.6, 0]) },
  lost: { position: at([0, 6, 6]), target: at([0, 0.6, 0]) },
}

export const timeline = {
  grail: 2.8,
  flight: { hit: 2.02, leap: 2.31, land: 2.84, rise: 2.94, done: 3.87 },
}

export function station(phase: Phase, aspect: number, full = false) {
  const narrow = aspect < 1.15
  const lift = new Vector3(0, narrow && phase === 'dock' ? 0.2 : 0, 0)
  const portraitGame = narrow && (phase === 'play' || phase === 'ready')
  const target = new Vector3(...stations[phase].target)
  if (portraitGame) target.z = ARENA[2] - 3.5
  const position = (
    portraitGame
      ? new Vector3(ARENA[0], 11, ARENA[2] + 5)
      : new Vector3(...stations[phase].position)
  )
    .sub(target)
    .multiplyScalar(portraitGame ? 1.25 : narrow ? 1.45 : 1)
    .add(target)
    .add(lift)
  const fov =
    aspect < 0.75
      ? MathUtils.radToDeg(
          2 * Math.atan((Math.tan(MathUtils.degToRad(20)) * 0.75) / aspect),
        )
      : 40
  const offset = phase === 'dock' && !full
  const watch = phase === 'ready' || phase === 'play'
  const scale =
    watch && !narrow
      ? 0.815
      : offset
        ? narrow
          ? Math.min(0.79, aspect * 1.68)
          : Math.min(0.93, aspect / 1.96)
        : phase === 'dock'
          ? Math.min(0.93, Math.max(0.82, aspect / 1.42))
          : aspect < 0.75 && phase === 'flight'
            ? 0.784
            : 1
  const x =
    offset && !narrow
      ? -0.165
      : phase === 'dock'
        ? -0.04
        : aspect < 0.75 && phase === 'papers'
          ? 0.19
          : aspect < 0.75 && phase === 'flight'
            ? -0.036
            : 0
  const y =
    watch && !narrow
      ? -0.062
      : offset && narrow
        ? 0.18
        : aspect < 0.75 && phase === 'papers'
          ? -0.155
          : 0

  return { position, target: target.add(lift), x, y, scale, fov }
}
