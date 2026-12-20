import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { Figurine, joints } from '@/cameos/weavers/figurine'
import { rate } from '../../director/edit'
import { Take } from '../../director/take'
import { Shuttle } from '../../director/loom'
import { Motes } from '../../director/effects'
import { ease, Shade, type StageProps } from '../craft'

export const outOfLoom = 2.16
const cheers = 5.97
const coats = ['#268d8e', '#c8423a', '#e5a13d', '#943350', '#37896d']
const seats = [
  [-4.63, 1.94, 1.44],
  [-3.09, 2.22, 1.56],
  [-1.5, 1.91, 1.38],
  [0.06, 2.23, 1.49],
  [-4.8, 4.22, 1.35],
  [-3.15, 4.53, 1.62],
  [-1.52, 4.18, 1.61],
  [0.19, 4.51, 1.47],
]

function Eight({ run }: StageProps) {
  const crew = useRef<T.Group>(null)
  useFrame(({ camera }) => {
    const t = run.beatTime - cheers
    const group = crew.current!
    group.visible = t >= 0
    if (!group.visible) return
    group.children.forEach((o, i) => {
      const turn = ease(t, 0.035 * i, 0.51 + 0.035 * i)
      const torso = o.getObjectByName(joints.upper)!
      const face = torso.children.at(-1)!
      const hand = o.getObjectByName(joints.armR)
      const phase = 6 * t + i * 2.36
      o.rotation.y =
        (1 - turn) * (i % 2 ? -0.85 : 0.86) +
        turn *
          Math.atan2(
            camera.position.x - o.position.x,
            camera.position.z - o.position.z,
          )
      o.position.y = 0.086 + 0.165 * Math.max(0, Math.sin(phase)) ** 2 * turn
      torso.rotation.x = -0.12 * turn
      torso.rotation.z = 0.093 * Math.sin(phase)
      face.rotation.x = 0.09 - 0.97 * turn
      face.rotation.z = 0.104 * Math.cos(phase)
      if (hand)
        hand.rotation.z = 1.26 + turn * (1.28 + 0.61 * Math.sin(11 * t + i))
    })
  })
  return (
    <group ref={crew} visible={false}>
      {seats.map(([x, z, size], i) => (
        <group key={i} position={[x, 0.086, z]}>
          <Figurine
            pose={i % 3 ? 'wave' : 'dance'}
            weaver
            color={coats[i % 5]}
            variant={i}
            scale={size}
          />
          <Shade r={0.46} />
        </group>
      ))}
    </group>
  )
}

export function FirstCarpet({ run }: StageProps) {
  const take = useMemo(() => new Take('shuttle'), [])
  const shuttle = useMemo(() => <Shuttle take={take} />, [take])
  const inside = useRef<T.Group>(null)
  const last = useRef(-1)
  const get = useThree((state) => state.get)
  useEffect(() => {
    if (!inside.current || run.view.beat === 'loom') return
    const { gl, camera, scene } = get()
    const lighting = new T.Scene()
    lighting.fog = scene.fog
    for (const source of scene.children)
      if (source instanceof T.Light) lighting.add(source.clone())
    void gl.compileAsync(inside.current, camera, lighting).catch(() => {})
  }, [get, run])
  useFrame(({ camera, size }) => {
    if (!(camera instanceof T.PerspectiveCamera) || run.view.beat !== 'loom')
      return
    const t = run.beatTime
    const phone = size.width < size.height
    const macro = t < outOfLoom
    inside.current!.visible = macro
    take.set(rate * (macro ? (t * 0.75) / outOfLoom : t))
    if (macro) {
      const p = t / outOfLoom,
        x = -Math.cos(Math.PI * (4 * take.s + 0.012))
      camera.position.set(
        0.55 * x + 0.16 * p - 0.08,
        0.022 - 0.033 * p,
        0.936 + 0.19 * Math.sin(Math.PI * p),
      )
      camera.lookAt((phone ? 1.09 : 0.93) * x, 0.014, 0.25)
      camera.rotateZ(0.105 - 0.21 * p)
      camera.fov = phone ? 63 : 39
    } else if (t < cheers) {
      const p = ease(t, outOfLoom, cheers)
      camera.position.set(
        0.55 - 2.32 * p,
        2.2 + 2.47 * p,
        (phone ? 4.73 : 2.26) - 1.08 * p,
      )
      camera.lookAt(-0.61, 1.46 - 0.95 * p, -3.02 + 1.28 * p)
      camera.fov = phone ? 55 : 43
    } else {
      const p = ease(t, cheers, 8)
      camera.position.set(
        -3.61 + 2.46 * p,
        (phone ? 10.5 : 8.63) - 1.12 * p,
        5.92 + 0.56 * p,
      )
      camera.lookAt(-2.29, 0.79 + 0.4 * p, 3.46)
      camera.rotateZ(-0.13 + 0.21 * p)
      camera.fov = phone ? 75 : 47
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const beat =
      t >= cheers
        ? 18
        : macro
          ? Math.floor(take.s * 4)
          : 3 + Math.floor((t - outOfLoom) * 3.7)
    if (beat <= last.current) return
    last.current = beat
    if (t >= cheers) {
      run.music.bell(7, 2.1)
      run.music.tone(440, 0.12, 1.45, 0.06)
    } else {
      run.music.rustle(
        macro ? 1210 : 640,
        macro ? 0.31 : 0.15,
        macro ? 0.53 : 0.22,
        0.047,
        beat % 2 ? 0.6 : -0.6,
      )
      run.music.tone(
        beat % 2 ? 166 : 127,
        0.11,
        0.12,
        macro ? 0.52 : 0.16,
        'triangle',
      )
    }
  }, -3)
  return (
    <group visible={run.view.beat === 'loom'}>
      <group ref={inside}>
        <mesh position-z={-2.35}>
          <planeGeometry args={[20, 10]} />
          <meshBasicMaterial color="#351129" />
        </mesh>
        {shuttle}
      </group>
      <Eight run={run} />
      <Motes
        take={take}
        at={[-2.29, 1.2, 3.32]}
        spread={[3.6, 1.6, 2]}
        size={0.021}
        density={330}
        start={cheers}
        span={2.25}
        power={2.2}
        flow={[0.14, 0.78, 0]}
        speed={0.45}
      />
    </group>
  )
}
