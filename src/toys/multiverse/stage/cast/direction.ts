import * as T from 'three'
import type { XYZ } from '@/three/clay/shaded/model'
import type { Run } from '../../run'

type Beat = {
  at: XYZ
  from?: XYZ
  distance?: number
  seconds?: number
}
const active = new WeakMap<
  Run,
  {
    begin: number
    seconds: number
    at: T.Vector3
    from: T.Vector3
    yaw: number
    pitch: number
    distance: number
  }
>()

export function cameraBeat(run: Run, beat: Beat) {
  if (
    run.view.settings.reduced ||
    run.view.mode !== 'play' ||
    run.view.beat ||
    run.view.panel
  )
    return
  const { yaw, pitch, distance } = run.hero
  const at = new T.Vector3(...beat.at)
  const from = beat.from
    ? new T.Vector3(...beat.from)
    : new T.Vector3()
        .setFromSphericalCoords(
          beat.distance ?? Math.min(7, distance * 0.78),
          Math.PI / 2 - pitch,
          yaw,
        )
        .add(at)
  active.set(run, {
    begin: run.t,
    seconds: beat.seconds ?? 2,
    at,
    from,
    yaw,
    pitch,
    distance,
  })
}

export function direct(
  run: Run,
  eye: T.Vector3,
  target: T.Vector3,
  aspect: number,
) {
  const cue = active.get(run)
  if (!cue) return
  const { hero, view } = run
  const t = run.t - cue.begin
  if (
    t >= cue.seconds ||
    view.mode !== 'play' ||
    view.beat ||
    view.panel ||
    view.settings.reduced ||
    hero.walking ||
    hero.route.length ||
    hero.yaw !== cue.yaw ||
    hero.pitch !== cue.pitch ||
    hero.distance !== cue.distance
  ) {
    active.delete(run)
    return
  }
  const part = t / cue.seconds
  const k =
    T.MathUtils.smoothstep(part, 0, 0.26) *
    (1 - T.MathUtils.smoothstep(part, 0.56, 1))
  eye.lerp(cue.from, k)
  if (aspect < 1) {
    const room = T.MathUtils.clamp(0.65 / aspect - 1, 0.14, 0.55) * k
    eye.addScaledVector(cue.from, room).addScaledVector(cue.at, -room)
  }
  target.lerp(cue.at, k)
}
