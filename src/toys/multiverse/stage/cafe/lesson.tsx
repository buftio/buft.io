import { createPortal, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group, Object3D } from 'three'
import { dessert, silverware } from '../../director/tea'
import { number } from '../../story/types'
import { damp, ease, SetPiece, type StageProps } from '../craft'
import type { Pull } from './lamp'

export function Lesson({
  run,
  scene,
  time,
}: StageProps & { scene: Object3D; time: Pull }) {
  const actors = useMemo(
    () =>
      ['TutorHead', 'TutorArmR', 'Learner', 'LearnerHead'].map((name) =>
        scene.getObjectByName(name)!,
      ),
    [scene],
  )
  const cast = useRef(actors)
  const mouth = useRef<Group>(null)
  const plate = useRef<Group>(null)
  const phase = number(run.view.save, 'words')
  const progress = useRef(phase)
  const attention = useRef(0)
  const last = useRef(phase)
  const reply = useRef(3)
  useFrame((_, dt) => {
    const [head, arm, guest, friend] = cast.current
    const still = run.view.settings.reduced
    const t = still ? 0 : run.t
    const near =
      run.view.selected?.id === 'tutor' || run.hero.toward?.id === 'tutor'
    const listening = near || run.view.panel === 'book'
    attention.current = still
      ? 0
      : damp(attention.current, listening ? 1 : 0, 5, dt)
    if (last.current !== phase) {
      reply.current = 0
      last.current = phase
    }
    reply.current = still ? 3 : reply.current + dt
    const k = (progress.current = still
      ? phase
      : damp(progress.current, phase, 4, dt))
    const arrival = ease(k, 1.01, 1.73)
    guest.visible = arrival > 0
    guest.position.y =
      0.24 * (1 - arrival) - 0.036 * Math.sin(arrival * Math.PI)
    guest.scale.setScalar(arrival)
    const serving = ease(k, 0.04, 0.76)
    plate.current!.visible = serving > 0
    plate.current!.scale.setScalar(
      (serving + 0.085 * Math.sin(serving * Math.PI)) / 1.92,
    )
    plate.current!.rotation.y = -0.55 * (1 - serving)

    const laughTime = Math.min(
      reply.current,
      time.current < 0.61 ? 3 : time.current - 0.61,
    )
    const laugh = still
      ? 0
      : (1 - ease(laughTime, 0.83, 1.71)) *
        (0.5 - 0.5 * Math.cos(laughTime * 18))
    const speech = attention.current * (0.5 + 0.5 * Math.sin(t * 14))
    const turn = Math.atan2(
      run.hero.at[0] - 0.96,
      Math.max(0.3, run.hero.at[1] + 2.21),
    )
    const face = Math.min(0.81, Math.max(-0.75, turn + 0.18))
    const glance = arrival * (0.5 + 0.5 * Math.cos(t * 1.43))
    head.rotation.set(
      0.094 + 0.062 * Math.sin(2.71 * t) - 0.28 * laugh + speech * 0.095,
      -0.28 * glance + face * attention.current,
      0.05 * Math.sin(1.79 * t) + 0.14 * attention.current,
    )
    friend.rotation.x = 0.075 + 0.079 * Math.sin(t * 2.58) - 0.183 * laugh
    arm.rotation.x = -0.52 - 0.51 * attention.current - 0.27 * laugh
    const open = Math.max(laugh, speech * 0.68)
    mouth.current!.visible = open > 0.1
    mouth.current!.scale.y = 0.41 + open
  })
  return (
    <>
      {createPortal(
        <group ref={mouth} position={[0, 0.165, 0.315]}>
          <mesh scale={[0.083, 0.036, 0.018]}>
            <sphereGeometry args={[1, 16, 8]} />
            <meshStandardMaterial color="#30112a" />
          </mesh>
          <mesh position={[0, -0.018, 0.015]} scale={[0.049, 0.012, 0.007]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#f05062" />
          </mesh>
        </group>,
        actors[0],
      )}
      <group ref={plate} position={[0, 0.788, 0]}>
        <SetPiece build={dessert} position={[0, 0, 0.072]} />
        <SetPiece
          build={silverware}
          position={[0.776, 0.03, 0.201]}
          rotation-y={0.24}
        />
        <SetPiece
          build={silverware}
          position={[-0.773, 0.027, 0.09]}
          rotation-y={-0.32}
        />
      </group>
    </>
  )
}
