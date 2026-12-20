import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import type { Group, Object3D, PointLight } from 'three'
import { pullCord } from '@/cameos/cafe/patisserie'
import { gold, ivory, type Model } from '@/three/clay/shaded/model'
import { has } from '../../story/types'
import {
  ease,
  Figurine,
  Halo,
  SetPiece,
  tau,
  up,
  type StageProps,
} from '../craft'

function tassel(m: Model) {
  for (const side of [-1, 1]) {
    let x = side * 0.012
    for (let i = 0; i < 18; i++) {
      const next = side * 0.012 * Math.cos((i + 1) * 1.1)
      m.rod(
        side < 0 ? '#cf2441' : gold,
        [x, -0.02 * i, 0],
        [next, -0.02 * (i + 1), 0],
        0.009,
      )
      x = next
    }
  }
  m.oval('#ba233f', [0, -0.37, 0], [0.049, 0.056, 0.049])
  m.ring(gold, [0, -0.394, 0], 0.048, up, true)
  for (let i = 0; i < 10; i++) {
    const a = (tau * i) / 10
    m.rod(
      i % 3 ? '#d83243' : gold,
      [0, -0.39, 0],
      [0.075 * Math.cos(a), -0.52, 0.075 * Math.sin(a)],
      0.016,
    )
  }
}

export function Fringe({ run }: StageProps) {
  const fringe = useRef<Group>(null)
  useFrame(() => {
    fringe.current!.rotation.z = run.view.settings.reduced
      ? -0.21
      : -0.21 + 0.145 * Math.sin(run.t * 3.68)
  })
  return (
    <group ref={fringe} position={[-0.18, 1.89, 0.17]} scale={1.62}>
      <SetPiece build={tassel} />
      <Halo at={[0, -0.36, 0.03]} size={0.46} strength={0.53} />
    </group>
  )
}

function spark(m: Model) {
  m.bulb([0, 0, 0], 0.047, 0.55, ivory)
  for (let i = 1; i <= 18; i++) {
    const r = 0.043 + 0.006 * i
    m.oval(
      i % 2 ? ivory : gold,
      [Math.cos(2.4 * i) * r, -i * 0.021, Math.sin(2.4 * i) * r],
      [0.011, 0.016, 0.011],
      undefined,
      2,
    )
  }
}

export function usePull(run: StageProps['run']) {
  const lit = has(run.view.save, 'cafe')
  const time = useRef(lit ? 3 : -1)
  useFrame((_, dt) => {
    if (!lit) time.current = -1
    else if (run.view.settings.reduced) time.current = 3
    else if (time.current < 3) {
      if (time.current < 0) {
        run.music.rustle(530, 0.23, 0.46)
        run.music.tone(196, 0.11, 0.2, 0.22, 'triangle')
        run.music.tone(587, 0.12, 1.1, 0.54)
        run.music.tone(784, 0.08, 1.65, 0.76)
        run.music.tone(1174, 0.046, 1.35, 0.96)
      }
      time.current = Math.max(0, time.current) + Math.min(dt, 0.08)
    }
  }, -3)
  return time
}
export type Pull = RefObject<number>

export function Lamp({
  run,
  time,
  bulb,
}: { time: Pull; bulb: Object3D } & StageProps) {
  const globe = useRef(bulb)
  const cord = useRef<Group>(null)
  const light = useRef<PointLight>(null)
  const pool = useRef<PointLight>(null)
  const glow = useRef<Group>(null)
  const knot = useRef<Group>(null)
  const ember = useRef<Group>(null)
  const lit = has(run.view.save, 'cafe')
  useFrame(() => {
    const t = time.current
    const pull = ease(t, 0.11, 0.33) - ease(t, 0.36, 0.58)
    const swing = Math.max(0, t - 0.31)
    const k = ease(t, 0.45, 0.67)
    globe.current.visible = k > 0.05
    cord.current!.scale.y = 1 + 0.17 * pull
    cord.current!.rotation.z = run.view.settings.reduced
      ? 0
      : Math.sin(run.t * 2.21) * 0.034 +
        0.284 * Math.sin(10 * swing) * Math.exp(-swing * 2.1)
    if (!lit) return
    knot.current!.scale.y = ease(t, 0, 0.19)
    const flight = ease(t, 0.21, 0.61)
    ember.current!.visible = t > 0.14 && t < 0.68
    ember.current!.position.set(-0.15 * flight, -0.89 + 0.97 * flight, 0)
    const flare = Math.exp(-(((t - 0.61) / 0.18) ** 2))
    light.current!.intensity = k * 22 + flare * 14
    pool.current!.intensity = ease(t, 0.63, 1.35) * 8.4
    glow.current!.scale.setScalar(k + flare * 0.51)
  })
  return (
    <>
      <group ref={cord} position={[1.83, 1.63, -1.3]}>
        <Figurine build={pullCord} />
        {lit && (
          <>
            <group ref={knot} position-y={-0.465}>
              <SetPiece build={tassel} />
            </group>
            <group ref={ember}>
              <SetPiece build={spark} />
            </group>
          </>
        )}
      </group>
      {lit && (
        <>
          <pointLight
            ref={light}
            position={[1.58, 1.62, -1.09]}
            distance={9}
            color="#ff982f"
          />
          <pointLight
            ref={pool}
            position={[0.034, 2.01, 0.78]}
            distance={8}
            color="#ffbd6a"
          />
          <group ref={glow} position={[1.65, 1.61, -1.29]}>
            <Halo at={[0, 0, 0]} size={1.46} strength={0.94} />
          </group>
        </>
      )}
    </>
  )
}
