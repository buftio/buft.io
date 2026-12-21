import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import {
  Euler,
  Group,
  MathUtils,
  Quaternion,
  Vector3,
  type Object3D,
} from 'three'

// The conversation clip keeps its joints. A second pivot at each shoulder
// and neck lets the two actors answer each other over the original gestures.
export function tableRig(room: Object3D) {
  function pivot(name: string) {
    const joint = room.getObjectByName(name)!
    const turn = new Group()
    turn.name = name + 'Gesture'
    turn.position.copy(joint.position)
    joint.position.set(0, 0, 0)
    joint.parent!.add(turn)
    turn.add(joint)
    return turn
  }
  const wave = pivot('TutorArmR')
  return {
    girl: pivot('LearnerHead'),
    robot: pivot('TutorHead'),
    left: pivot('TutorAntennaL'),
    right: pivot('TutorAntennaR'),
    catchArm: pivot('LearnerArmL'),
    throwArm: pivot('TutorArmL'),
    wave,
    shoulder: wave.position.clone(),
  }
}

const { smoothstep, clamp } = MathUtils
const handToMouth = new Quaternion().setFromEuler(new Euler(-1.1, -0.75, -0.12))

function beat(t: number, start: number, end: number, ease = 0.24) {
  return (
    smoothstep(t, start, start + ease) * (1 - smoothstep(t, end - ease, end))
  )
}

export function useTableTalk(
  rig: ReturnType<typeof tableRig>,
  corrected: boolean,
  paused: boolean,
  phase: RefObject<number>,
) {
  const berry = useRef<Group>(null)
  const invalidate = useThree((s) => s.invalidate)
  const aim = useMemo(() => new Vector3(), [])
  const turn = useMemo(() => new Quaternion(), [])
  const sneeze = useRef({ previous: 1, progress: 1 })
  const scene = useRef({ time: 0, hello: -10, learner: false })
  useLayoutEffect(() => {
    scene.current = { time: 0, hello: -10, learner: false }
  }, [corrected, paused])

  useFrame((_, dt) => {
    const fruit = berry.current
    if (!fruit) return
    const play = scene.current
    if (!paused) play.time += Math.min(0.08, dt)
    const t = corrected ? play.time : 0
    if (corrected && !paused && t < 3.15) invalidate()
    const { girl, robot, catchArm, throwArm, wave } = rig
    const greeting = play.time - play.hello
    const look = paused ? 0 : (play.time + (corrected ? 5.6 : 7.6)) % 10
    const herTurn = Math.max(
      beat(greeting - (play.learner ? 0 : 0.43), 0, 1.45),
      beat(look, 0, 1.7) * 0.52,
    )
    const hisTurn = Math.max(
      beat(greeting - (play.learner ? 0.4 : 0), 0, 1.5),
      beat(look, 0.42, 1.94) * 0.54,
    )
    const launch = beat(t, 0.68, 1.68)
    const reach = beat(t, 1.19, 2.55)
    const flight = clamp((t - 1.13) / 0.62, 0, 1)
    const arc = 4 * flight * (1 - flight)
    const bite = beat(t, 1.74, 2.48)
    const nod = beat(t, 2.34, 3.04, 0.14) * Math.sin(17 * (t - 2.34))
    const thanks = beat(t, 2.22, 3.12)
    girl.rotation.set(
      -0.32 * herTurn - 0.52 * arc + 0.18 * bite + 0.2 * nod,
      -0.8 * herTurn,
      -0.15 * herTurn + 0.13 * reach,
    )
    // One little intake and a dip into the free hand. Finish the gesture
    // even if the order reverses, without sneezing on the way back.
    const reaction = sneeze.current
    const p = phase.current
    if (paused) reaction.progress = 1
    else if (reaction.previous < 0.54 && p >= 0.54) reaction.progress = p
    else
      reaction.progress = Math.min(
        1,
        reaction.progress + Math.abs(p - reaction.previous),
      )
    reaction.previous = p
    const s = reaction.progress
    const inhale = beat(s, 0.54, 0.76, 0.1)
    const dip = smoothstep(s, 0.69, 0.79) * (1 - smoothstep(s, 0.8, 0.98))
    const cover = beat(s, 0.59, 1, 0.15)
    const spring = beat(s, 0.71, 1, 0.07) * Math.sin((s - 0.71) * 24)
    rig.left.rotation.set(0, 0, -0.31 * spring)
    rig.right.rotation.set(0, 0, 0.31 * spring)
    robot.rotation.set(
      -0.27 * hisTurn + 0.17 * launch - 0.5 * arc - 0.24 * inhale + 0.54 * dip,
      0.7 * hisTurn - 0.32 * launch + 0.32 * cover,
      0.2 * hisTurn + 0.15 * thanks - 0.16 * dip,
    )
    const wiggle = Math.sin(greeting * 16)
    wave.rotation.set(
      -1.6 * hisTurn - 0.83 * thanks,
      0,
      hisTurn * (0.8 + wiggle * 0.43),
    )
    wave.position.copy(rig.shoulder)
    if (cover) {
      // Cancel the conversation clip's wave as the hand comes forward.
      turn.copy(wave.children[0].quaternion).invert().premultiply(handToMouth)
      wave.quaternion.slerp(turn, cover)
      wave.position.addScaledVector(aim.set(-0.045, 0.025, 0.16), cover)
    }
    catchArm.rotation.set(
      -0.77 * reach - 0.25 * bite - 1.55 * herTurn,
      0,
      -herTurn * (0.78 + wiggle * 0.46),
    )
    throwArm.rotation.set(-0.73 * launch - 0.59 * beat(t, 1, 1.52, 0.12), 0, 0)
    fruit.visible = t < 2.21
    if (!fruit.visible) return
    const pick = smoothstep(t, 0.66, 0.95)
    const ripe = smoothstep(phase.current, 0.035, 0.76)
    const hop = 4 * ripe * (1 - ripe)
    fruit.position.set(
      0.06 - 0.049 * ripe,
      0.591 - 0.195 * ripe + 0.165 * hop,
      -0.08 - 0.012 * ripe,
    )
    fruit.rotation.z = -flight * Math.PI * 2 - hop * 0.38
    fruit.scale.setScalar((0.37 + 0.63 * ripe) * (1 - smoothstep(t, 2, 2.21)))
    if (!pick) return
    const hand = (arm: Group, x: number, y: number) => {
      arm.children[0].localToWorld(aim.set(x, y, 0.214))
      aim.setY(aim.y + 0.156)
      return fruit.parent!.worldToLocal(aim)
    }
    fruit.position.lerp(hand(throwArm, -0.115, -0.149), pick)
    fruit.position.lerp(hand(catchArm, -0.057, -0.175), flight)
    fruit.position.y += arc * 0.76
    if (bite) {
      girl.children[0].localToWorld(aim.set(-0.13, 0.13, 0.255))
      fruit.position.lerp(fruit.parent!.worldToLocal(aim), bite)
    }
  })
  const greet = (object: Object3D) => {
    for (let node: Object3D | null = object; node; node = node.parent) {
      if (node.name !== 'Learner' && node.name !== 'Tutor') continue
      scene.current.learner = node.name === 'Learner'
      scene.current.hello = paused
        ? scene.current.hello === -0.8
          ? -10
          : -0.8
        : Math.max(scene.current.time, corrected ? 2.35 : 0)
      invalidate()
      return true
    }
    return false
  }
  return { berry, greet }
}
