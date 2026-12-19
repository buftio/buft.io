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
    bend(limb(k + 'Foot'), [0.025 * side, -0.027, 0.09])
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
    return { thigh, shin, upper, lower, side, fold }
  })
  const head = limb('Head'),
    tilt = head.rotation.x
  return {
    grip: limb('LeftHand'),
    move(phase: number, walk: number, t: number, lit: boolean, hug: number) {
      hips.position.y =
        base.y +
        walk * (Math.sin(2 * phase - 0.9) * 2.45 + 1.4) +
        0.56 * Math.sin(t * 2.2)
      hips.position.x = base.x + walk * 2.7 * Math.cos(phase)
      head.rotation.x = tilt + 0.04 * Math.sin(t * 1.41) - 0.11
      for (const { side, thigh, shin, upper, lower, fold } of limbs) {
        const swing = side * Math.sin(phase) * walk
        const knee = Math.max(0, side * Math.cos(phase)) * walk
        thigh(-swing * 0.53 - 0.18 * knee)
        shin(swing * 0.078 + 0.73 * knee)
        const hold = lit && side > 0
        upper(hold ? -0.22 + 0.065 * swing : 0.33 * swing)
        lower(hold ? -0.69 + 0.049 * swing : 0.25 * swing)
        fold(hug)
      }
    },
  }
}
