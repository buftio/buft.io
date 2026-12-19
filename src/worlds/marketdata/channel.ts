import { CubicBezierCurve3, MathUtils, Vector3 } from 'three'

export const berth = { x: 1.223, z: 2.01 }
export const courseIn = new CubicBezierCurve3(
  new Vector3(0.16, 0, 5.04),
  new Vector3(1.37, 0, 5.04),
  new Vector3(berth.x, 0, 4.11),
  new Vector3(berth.x, 0, berth.z),
)

const { clamp, smoothstep } = MathUtils
const approach = 0.94
export const moored = 4.6
export const pickedUp = 5.04
export const unloaded = 8.06
const settled = 9.8

export function channel(delivered: boolean) {
  return {
    delivered,
    open: delivered,
    age: delivered ? settled : 0,
    time: 0,
    progress: 0,
    position: new Vector3(),
    bow: new Vector3(),
    lamp: new Vector3(),
    yaw: 0,
    roll: 0,
  }
}
export type Channel = ReturnType<typeof channel>

export function steer(
  state: Channel,
  open: boolean,
  delta: number,
  reduced: boolean,
) {
  const dt = reduced ? 0 : Math.min(delta, 0.05)
  state.time += dt
  state.open = open
  const change = open ? dt : -2.1 * dt
  state.age = reduced
    ? open
      ? settled
      : 0
    : clamp(state.age + change, 0, settled)
  const p = smoothstep(state.age, approach, moored)
  state.progress = p
  const afloat = 1 - smoothstep(p, 0.82, 1)
  courseIn.getPointAt(p, state.position)
  courseIn.getPointAt(p + (p < 0.999 ? 0.001 : -0.001), state.bow)
  const forward = state.bow.sub(state.position)
  if (p >= 0.999) forward.negate()
  state.yaw = p === 1 ? 0 : Math.atan2(-forward.x, -forward.z)
  state.position.y = afloat * Math.sin(state.time * 1.84) * 0.017
  state.roll =
    afloat *
    (Math.sin(state.time * 2.3) * 0.029 - 0.048 * Math.sin(p * Math.PI))
  state.lamp.set(-0.094, 0.533, -0.55)
  state.lamp.applyAxisAngle(up, state.yaw).add(state.position)
}
const up = new Vector3(0, 1, 0)
