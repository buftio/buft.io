import { stepLength } from '../walk.ts'
import type { Acting } from './cast/acting'
import * as T from 'three'
import type { XYZ } from '@/three/clay/shaded/model'

const axis = new T.Vector3(1, 0, 0)
const pointing = new T.Vector3(0, 1, 0)
function bend(bone: T.Object3D, dir: XYZ, from = pointing) {
  const parent = bone.parent!.getWorldQuaternion(new T.Quaternion()).invert()
  const old = from.clone().applyQuaternion(bone.quaternion)
  const next = new T.Vector3(...dir).normalize().applyQuaternion(parent)
  bone.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(old, next))
  const rest = bone.quaternion.clone()
  const hinge = axis.clone().applyQuaternion(parent)
  return (r: number) =>
    bone.quaternion.setFromAxisAngle(hinge, r).multiply(rest)
}
export function joints(body: T.Object3D) {
  const limb = (key: string) => body.getObjectByName(key)!
  const hips = limb('Hips')
  const base = hips.position.clone()
  const limbs = [-1, 1].map((side) => {
    const k = side > 0 ? 'Left' : 'Right'
    const thigh = bend(limb(k + 'UpLeg'), [0.023 * side, -0.45, 0.075])
    const shin = bend(limb(k + 'Leg'), [-0.02 * side, -0.43, -0.09])
    const foot = bend(limb(k + 'Foot'), [0.025 * side, -0.027, 0.09])
    const upper = bend(limb(k + 'Arm'), [side * 0.098, -0.235, -0.012])
    const lower = bend(limb(k + 'ForeArm'), [side * 0.046, -0.215, 0.195])
    const arm = limb(k + 'Arm')
    const forearm = limb(k + 'ForeArm')
    const palm = limb(k + 'Hand')
    const rest = palm.quaternion.clone()
    const over = side > 0
    bend(arm, over ? [0.156, 0.042, 0.192] : [-0.088, -0.179, 0.172])
    bend(forearm, over ? [-0.065, -0.01, 0.274] : [0.137, 0.014, 0.254])
    bend(
      palm,
      over ? [-0.211, -0.139, 0.036] : [0.19, 0.081, 0.018],
      over
        ? new T.Vector3(0.219, 0.416, 0.582).normalize()
        : new T.Vector3(0.023, 0.75, 0.197).normalize(),
    )
    const reach = arm.quaternion.clone()
    const hold = forearm.quaternion.clone()
    const fingers = palm.quaternion.clone()
    const fold = (k: number) => {
      arm.quaternion.slerp(reach, k)
      const press = T.MathUtils.smoothstep(k, 0.27, 1)
      forearm.quaternion.slerp(hold, press)
      palm.quaternion.copy(rest).slerp(fingers, press)
    }
    upper(0)
    lower(0)
    fold(0)
    return { thigh, shin, foot, upper, lower, side, fold }
  })
  const head = limb('Head'),
    tilt = head.rotation.clone()
  const chest = limb('Spine01'),
    rest = chest.rotation.clone()
  return {
    grip: limb('LeftHand'),
    move(
      phase: number,
      walk: number,
      t: number,
      lit: boolean,
      hug: number,
      glance: number,
      acting?: Acting,
    ) {
      const { lift = 0, nod = 0, win = 0, miss = 0 } = acting ?? {}
      const shift = Math.sin(phase) * walk
      const plant = Math.cos(phase * 2 - 0.27) * walk
      const breath = Math.sin(t * 2.2)
      hips.position.y = base.y - walk * 2.4 - plant * 3.34 + 0.48 * breath
      hips.position.x = base.x + shift * 3.3
      chest.rotation.set(
        rest.x + 0.091 * walk + 0.16 * miss - 0.079 * win + 0.045 * nod,
        rest.y + 0.118 * Math.cos(phase) * walk + 0.22 * glance,
        rest.z - 0.062 * shift,
      )
      head.rotation.set(
        tilt.x -
          0.11 +
          0.037 * Math.sin(t * 1.41) +
          0.21 * lift +
          0.235 * nod +
          0.12 * miss -
          0.09 * win,
        tilt.y + glance + miss * 0.23 * Math.sin(t * 16),
        tilt.z + 0.052 * shift + 0.084 * miss,
      )
      for (const { side, thigh, shin, foot, upper, lower, fold } of limbs) {
        const u = (phase / (2 * Math.PI) + (side > 0 ? 0 : 0.5)) % 1
        const support = 0.417
        const flight = Math.max(0, (u - support) / (1 - support))
        const reach = (stepLength * support) / 1.13
        const z =
          reach *
          (1 -
            (2 * u) / support +
            (2 * T.MathUtils.smoothstep(flight, 0, 1)) / support)
        const arc = Math.sin(Math.PI * flight)
        const y = 0.855 - 0.034 * Math.cos(phase * 2 - 0.27) - 0.161 * arc * arc
        const knee = Math.acos(
          T.MathUtils.clamp(
            (y * y + z * z - 0.456 ** 2 - 0.423 ** 2) / (2 * 0.456 * 0.423),
            -1,
            1,
          ),
        )
        const angle =
          Math.atan2(z, y) +
          Math.atan2(0.423 * Math.sin(knee), 0.456 + 0.423 * Math.cos(knee))
        const a = (0.165 - angle) * walk
        const b = (knee - 0.37) * walk
        thigh(a)
        shin(b)
        foot(
          -a -
            b +
            walk *
              (0.63 * arc * (1 - flight) - 0.16 * Math.cos(2 * Math.PI * u)),
        )
        const swing = (z / reach) * walk
        const hold = lit && side > 0
        upper(
          hold
            ? -0.22 + 0.096 * swing - 0.53 * lift - 0.21 * win
            : 0.37 * swing + 0.1 * miss - 0.2 * win,
        )
        lower(
          hold
            ? -0.69 + 0.049 * swing + 0.17 * lift
            : 0.095 * swing - 0.23 * walk - 0.32 * win,
        )
        fold(hug)
      }
    },
  }
}
