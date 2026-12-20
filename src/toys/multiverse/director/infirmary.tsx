import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import { redstart } from '@/cameos/redstart'
import type { Model } from '@/three/clay/shaded/model'
import { wardroom } from '../stage/ward'
import { Traveller } from '../stage/cast'
import { SetPiece } from '../stage/craft'
import { Floor } from '../stage/ground'
import { skyTown } from '../stage/shops'
import { Cot } from './blanket'
import { Sky } from './horizon'
import { Pilgrim } from './pilgrim'
import { Carrier } from './carried'
import { NightLanes } from './lanes'
import { Motes } from './effects'
import { ease, move, see, arc, type Cue, type Take, type V } from './take'

const perch: V = [5.446, 0.921, 4.724]
function fly(p: number): V {
  const f = ease(p, 0.063, 1.12)
  const v = arc(perch, [7.11, 2.834, 3.18], f)
  v[1] += 0.27 * Math.sin(f * Math.PI)
  return v
}

export function wardCamera(t: Take) {
  const { id, dolly: p, s } = t
  const guest = id === 'visitor'
  t.dark = true
  if (id === 'lanes') {
    t.grade({
      exposure: 0.87,
      sat: 0.94,
      glow: 0.86,
      flare: [0.49, 0.45, 0.44 * Math.exp(-(((s - 0.705) / 0.088) ** 2))],
    })
    return t.look(
      move(
        see([-0.75, 1.36, 4.02], [0, 1.42, 0.64], 48, 11, 2.61, 0.07),
        see([0.52, 3.14, 2.88], [0, 0.87, -1.91], 45, 8, 5.26, -0.048),
        p,
      ),
    )
  }
  if (id === 'blast') {
    t.grade({
      glow: 1.02,
      flare: [0.49, 0.5, 1.21 * Math.exp(-(((s - 0.21) / 0.064) ** 2))],
    })
    return t.look(
      move(
        see([-0.29, 0.39, 1.23], [0, 0.94, -2.34], 32, 14, 3.21, -0.19),
        see([0.19, 1.15, 0.29], [0, 0.93, -2.34], 36, 11, 2.4, 0.071),
        p,
      ),
    )
  }
  t.grade({
    exposure: guest ? 0.47 : 1.01,
    glow: 0.62,
    warmth: guest ? -0.221 : 0.191,
  })
  if (guest)
    return t.look(see([5.51, 1.72, 7.51], [6.07, 1.22, 3.52], 32, 11, 4.19))
  if (id === 'song') {
    const bird = fly(t.p)
    t.grade({ flare: [0.68, 0.64, 0.85 * ease(t.p, 0.23, 1)], glow: 0.92 })
    return t.look(
      see(
        arc([5.91, 1.131, 6.26], [7.15, 1.76, 5.29], p),
        [bird[0] + (t.notes.square ? -0.037 : 0.176), bird[1] + 0.213, bird[2]],
        t.notes.square ? 43 - 7 * p : 31,
        19,
        0,
        0.166 - 0.242 * p,
      ),
    )
  }
  if (id === 'bird') {
    const k = ease(s, 0.331, 1.442)
    return t.look(
      move(
        see([5.28, 1.18, 6.28], [5.761, 1.168, 4.39], 31, 28, 1.54, -0.036),
        see([5.71, 1.281, 6.438], [6.207, 1.197, 4.143], 32, 21, 2.266, 0.034),
        0.69 * k + 0.31 * p,
        k,
      ),
    )
  }
  t.run.t = 3.652
  t.look(see([6.738, 1.22, 5.91], [6.134, 1.308, 4.055], 38, 21, 1.815, -0.046))
}

function stand(m: Model) {
  m.drum('#46243e', [0, -0.464, 0], 0.038, 0.88)
  m.rod('#934632', [-0.43, -0.046, 0], [0.421, -0.046, 0], 0.057)
  m.oval('#efb152', [0, -0.106, 0], [0.086, 0.084, 0.087])
}

function birdPose(r: ReturnType<typeof redstart>, t: Take, k: number) {
  r.head.rotation.z =
    0.18 * Math.sin(t.s * 6.29) + 0.065 * Math.sin(t.s * 35) + 0.23
  r.bird.rotation.y = -0.26 + 0.316 * Math.cos(t.s * 3)
  r.first.rotation.x =
    1.34 -
    0.11 * Math.sin(t.s * 7.87) -
    (0.94 + 1.208 * Math.cos(t.s * 31)) * ease(k, 0.019, 0.138)
  r.other.rotation.x = -r.first.rotation.x
  r.bird.rotation.z = 0.31 * ease(k, 0, 0.21)
}
function Robin({ take: t }: Cue) {
  const r = useMemo(
    () =>
      redstart(
        new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 }),
      ),
    [],
  )
  const ref = useRef<T.Group>(null)
  useEffect(() => () => r.dispose(), [r])
  useFrame(() => {
    const k = t.id === 'song' ? t.p : 0
    ref.current!.position.set(...fly(k))
    birdPose(r, t, k)
  })
  return (
    <>
      <SetPiece build={stand} position={perch} />
      <group ref={ref} scale={1.218}>
        <primitive object={r.bird} />
      </group>
    </>
  )
}

function NightLight({ take: t }: Cue) {
  const lamp = useRef<T.Group>(null)
  const keeper = useRef<T.Group>(null)
  const pivot = new T.Vector3()
  useFrame(() => {
    const k = ease(t.s, -0.17, 1.39)
    const body = keeper.current!
    body.position.set(0, 0, 0)
    body.rotation.y = -1.37 + 0.09 * k
    lamp.current!.getWorldPosition(pivot)
    body.position.set(7.253 - 0.301 * k, 2.059 - 0.224 * k, 4.269).sub(pivot)
  }, 5)
  return (
    <group ref={keeper} scale={1.514}>
      <Carrier take={t} light={lamp} power={0.849} />
    </group>
  )
}
export function Nursery({ take: t }: Cue) {
  const visitor = t.id === 'visitor'
  const lanes = t.id === 'lanes' || t.id === 'blast'
  const bird = t.id === 'bird' || t.id === 'song'
  const dark = lanes || visitor
  const light = useRef<T.PointLight>(null)
  const sun = useRef<T.DirectionalLight>(null)
  useFrame(() => {
    const k = t.id === 'bird' ? ease(t.s, 0.076, 1.232) : 1
    sun.current!.intensity = dark ? 0.16 : 0.29 + 2.63 * k
    light.current!.intensity = dark ? 0.032 : 0.93 + 3.88 * k
    light.current!.position.x = 5.26 + 1.37 * k
  })
  return (
    <>
      <Sky
        take={t}
        sun={[0.116, 0.193, -1]}
        high={dark ? '#11102c' : '#473153'}
        low={dark ? '#32517d' : '#fb894a'}
        glow={dark ? '#3573b8' : '#ffd353'}
        brightness={dark ? 0.38 : 1.19}
      />
      <Floor type="marble" color="#546772" />
      <SetPiece build={skyTown} position={[0, -2, -6]} scale={1.25} />
      <SetPiece build={wardroom} />
      <directionalLight ref={sun} color="#ffc376" position={[4, 3, -5]} />
      <pointLight
        ref={light}
        position={[6.63, 2.93, 5.53]}
        color="#ff9343"
        distance={5}
      />
      <pointLight
        position={[4.98, 2.07, 2.3]}
        intensity={dark ? 2.54 : 5.38}
        color={dark ? '#5ea9ed' : '#ff9340'}
        distance={5.48}
      />
      {lanes ? <NightLanes take={t} /> : <Cot take={t} />}
      {bird && <Robin take={t} />}
      {t.id === 'bird' && <NightLight take={t} />}
      {visitor && (
        <>
          <Pilgrim at={[7.267, 0.013, 2.593]} size={1.184} bow={0.31} />
          <group position={[5.013, 0, 6.39]} rotation-y={2.76} scale={1.31}>
            <Traveller run={t.run} />
          </group>
        </>
      )}
      <Motes
        take={t}
        at={lanes ? [0, 2, -1] : [6, 1.5, 4]}
        spread={lanes ? [5, 3, 5] : [2, 1.82, 2.06]}
        density={319}
        size={lanes ? 0.015 : 0.006}
        tint={dark ? '#a3d3ff' : '#ffc891'}
        power={dark ? 0.495 : 1.01}
      />
    </>
  )
}
