import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { MathUtils, type Group } from 'three'
import { Handoff } from '../../travel/flight/handoff'
import { Slim } from '../../three/clay/bake'
import type { Dock } from '../../lib/ward/dock.ts'
import { ARENA, PIG, type Phase } from './layout'
import { BaseShadow } from '../../three/props/base-shadow'
import { Pig } from './models'
import { Poke } from './poke'

const { smoothstep } = MathUtils
const homeX = ARENA[0] + PIG[0]
const homeZ = ARENA[2] + PIG[2]

export function CuriousPig({
  phase,
  dock,
  reduced,
  onPoke,
}: {
  phase: Phase
  dock: Dock
  reduced: boolean
  onPoke: (streak: number) => void
}) {
  const root = useRef<Group>(null)
  const body = useRef<Group>(null)
  const invalidate = useThree((s) => s.invalidate)
  const walk = useRef({ step: 0, stride: 0, sniff: 0 })
  const time = useRef({ enter: 0, leave: 0, turn: 10 })
  useLayoutEffect(() => {
    if (dock.moved || dock.hint) time.current.turn = 0
  }, [dock])
  useFrame((_, delta) => {
    const pig = root.current
    if (!pig || !body.current) return
    const action = walk.current
    const clock = time.current
    if ((reduced && phase !== 'dock') || phase === 'papers') {
      pig.position.set(0, 0, 0)
      body.current.position.y = 0
      pig.rotation.y = 0
      action.stride = action.sniff = 0
      return
    }
    const dt = reduced ? 0 : Math.min(delta, 0.08)
    if (phase === 'dock') {
      clock.enter += dt
      if (dock.moved || dock.hint) clock.enter = Math.max(clock.enter, 0.8)
    } else clock.leave += dt
    clock.turn += dt
    const enter = reduced ? 1 : smoothstep(clock.enter, 0.8, 2.21)
    const leave = smoothstep(clock.leave, 0.12, 1.79)
    const walkOut = smoothstep(enter, 0, 0.54)
    const x =
      MathUtils.lerp(1.7, 2.22, walkOut) - 0.31 * smoothstep(enter, 0.55, 1)
    const z = -5.5 + 3.08 * enter
    const step = enter * 23 + leave * 33
    action.step = step
    action.stride = Math.sin((enter + leave) * Math.PI) ** 2
    const nose = reduced
      ? clock.turn
      : Math.min(clock.turn, (clock.enter + 5.26) % 7.6)
    action.sniff =
      (smoothstep(nose, 0, 0.16) - smoothstep(nose, 0.4, 1.08)) *
      (0.78 + Math.sin(nose * 20) * 0.22) *
      (1 - leave)
    body.current.position.y = Math.abs(Math.sin(step)) * 0.057 * action.stride
    pig.position.set((x - homeX) * (1 - leave), 0, (z - homeZ) * (1 - leave))
    const face = -0.62 - 0.96 * walkOut - 1.13 * smoothstep(enter, 0.62, 1)
    pig.rotation.y =
      (face + 1.92 * smoothstep(clock.leave, 0, 0.34)) * (1 - leave)
  }, -1)
  return (
    <group position={PIG}>
      <group ref={root} name="pig-walk">
        <Handoff prop="pig">
          <BaseShadow width={1.61} depth={0.96} height={0.009} />
          <group ref={body}>
            <Poke
              enabled={phase === 'papers' || phase === 'dock'}
              position={[0, 0, 0]}
              reduced={reduced}
              onPoke={(streak) => {
                if (phase === 'papers') return onPoke(streak)
                const t = time.current
                t.turn = reduced ? (t.turn === 0.36 ? 10 : 0.36) : 0
                invalidate()
              }}
            >
              <Slim>
                <Pig curious={walk} still={reduced} />
              </Slim>
            </Poke>
          </group>
        </Handoff>
      </group>
    </group>
  )
}
