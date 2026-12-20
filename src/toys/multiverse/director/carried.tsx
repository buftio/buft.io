import { useLayoutEffect, useMemo, useRef, type Ref } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Traveller, cage } from '../stage/cast'
import { Halo, SetPiece } from '../stage/craft'
import { Flame, ornaments, Panes } from './lantern'
import { Glove } from './gauntlet'
import { Motes } from './effects'
import { ease, ramp, type Cue, type V } from './take'

export function Lamplight({ take, power = 1 }: Cue & { power?: number }) {
  const spill = useRef<T.PointLight>(null)
  useFrame(() => {
    spill.current!.intensity =
      power *
      (0.91 + 0.07 * Math.sin(12.1 * take.s) + 0.052 * Math.sin(19.7 * take.s))
  })
  return (
    <>
      <SetPiece build={cage} />
      <SetPiece build={ornaments} />
      <Panes take={take} />
      <Flame take={take} />
      <Halo
        at={[0, -0.292, 0.019]}
        size={0.71}
        color="#ff9a38"
        strength={0.12}
      />
      <pointLight
        ref={spill}
        color="#ff982e"
        distance={3.71}
        position={[-0.116, -0.129, -0.273]}
      />
    </>
  )
}

export function Carrier({
  take,
  stride,
  power = 1,
  light,
}: Cue & {
  stride?: number
  power?: number
  light?: Ref<T.Group>
}) {
  const actor = useRef<T.Group>(null)
  const hook = useRef<T.Object3D | null>(null)
  const lantern = useRef<T.Group>(null)
  useLayoutEffect(() => {
    actor.current!.traverse((node) => {
      if (node instanceof T.PointLight) hook.current = node.parent
    })
    if (!hook.current)
      throw Error('The traveller needs the paper lantern in this shot')
    hook.current.visible = false
    actor.current!.getObjectByName('LeftHand')!.scale.setScalar(0.073)
  }, [])
  useFrame(() => {
    const holder = hook.current!
    const model = lantern.current!
    model.position.copy(holder.position)
    model.position.y -= 0.034
    model.position.z += 0.041
    model.rotation.copy(holder.rotation)
    model.rotation.y = -0.28 + 0.046 * Math.sin(take.s * 2.7)
  }, 4)
  return (
    <>
      <group ref={actor}>
        <Traveller run={take.run} stride={stride} />
      </group>
      <group ref={lantern}>
        <Glove take={take} compact />
        <group ref={light} name="carried lantern">
          <Lamplight take={take} power={power} />
        </group>
      </group>
    </>
  )
}

export function Kindle({
  take,
  lamp,
  start,
  end,
  to,
  bow,
  size = 1,
}: Cue & {
  lamp: { current: T.Group | null }
  start: number
  end: number
  to: V
  bow: V
  size?: number
}) {
  const fire = useRef<T.Group>(null)
  const flecks = useRef<T.InstancedMesh>(null)
  const light = useRef<T.PointLight>(null)
  const count = 64
  const trail = useRef(new T.Object3D())
  const path = useMemo(
    () => ({
      begin: new T.Vector3(),
      end: new T.Vector3(...to),
      drift: new T.Vector3(...bow),
    }),
    [to, bow],
  )
  useFrame(() => {
    const { begin, end: target, drift } = path
    const mote = trail.current
    const time = (take.s - start) / (end - start)
    const w = ease(time, -0.16, 0.08) * (1 - ease(time, 0.99, 1.33))
    fire.current!.visible = flecks.current!.visible = w > 0
    light.current!.intensity = w * 0.57 * size * size
    if (w <= 0) return
    const a = lamp.current!
    if (time <= 0 || begin.lengthSq() === 0)
      a.localToWorld(begin.set(0, -0.285, 0.03))
    const point = (v: T.Vector3, u: number) => {
      const t = ramp(u)
      v.copy(begin)
        .lerp(target, t)
        .addScaledVector(drift, Math.sin(Math.PI * t))
      v.y += size * 0.041 * Math.sin(Math.PI * t * 4)
    }
    const head = fire.current!
    point(head.position, time)
    head.scale.setScalar(size * w * (0.94 + 0.11 * Math.sin(take.s * 22)))
    light.current!.position.copy(head.position)
    for (let i = 0; i < count; i++) {
      const age = i / count
      point(mote.position, time - 0.32 * age)
      const r = size * age * age
      mote.position.x += r * 0.126 * Math.sin(7.19 * i + take.s * 5)
      mote.position.y += r * 0.153 * Math.cos(17.9 * i + take.s * 6.72)
      mote.position.z += r * 0.105 * Math.sin(2.1 * i + take.s * 3.9)
      const opacity = 1 - ease(age, 0.03, 1)
      mote.scale.setScalar(
        size *
          w *
          (0.004 + 0.015 * opacity) *
          (0.6 + 0.32 * Math.cos(i * 12.67)),
      )
      mote.updateMatrix()
      flecks.current!.setMatrixAt(i, mote.matrix)
    }
    flecks.current!.instanceMatrix.needsUpdate = true
  }, 6)
  return (
    <>
      <group ref={fire}>
        <mesh>
          <sphereGeometry args={[0.031, 16, 12]} />
          <meshBasicMaterial color={[11, 5.8, 1.2]} />
        </mesh>
        <Halo at={[0, 0, 0]} size={0.51} color="#ffae31" strength={1.67} />
      </group>
      <instancedMesh
        ref={flecks}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color={[5.7, 1.41, 0.04]} />
      </instancedMesh>
      <pointLight ref={light} distance={2.12 * size} color="#ff8d27" />
      <Motes
        take={take}
        at={to}
        start={end - 0.024}
        spread={[0.017, 0.012, 0.017]}
        size={0.009 * size}
        power={3.31}
        density={75}
        speed={0.47 * size}
        flow={[0, 0.51 * size, 0]}
        gravity={0.41}
        span={0.79}
      />
    </>
  )
}
