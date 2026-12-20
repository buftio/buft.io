import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { WindowWorker } from '@/cameos/hiring/worker'
import { DeskLamp } from '@/cameos/hiring/lamp'
import { shopperParts } from '@/cameos/hiring/shopper'
import type { Model } from '@/three/clay/shaded/model'
import { SetPiece, Halo } from '../stage/craft'
import { Floor } from '../stage/ground'
import { files, hall } from '../stage/desk'
import { Seal } from '../stage/seal'
import { skyTown } from '../stage/shops'
import { Sky } from './horizon'
import { Glove } from './gauntlet'
import { Lamplight } from './carried'
import { Motes } from './effects'
import { Silk, Tabby } from './animals'
import { move, ease, see, arc, type Take, type Cue, type V } from './take'

export function nightWatch(t: Take) {
  t.block({ save: { flags: ['aiko', 'hired'], work: { file: 6 } } })
}
function flight(p: number): V {
  const v = arc([1.61, 2.68, -1.05], [4.72, 2.94, -7.68], ease(p, 0.068, 0.91))
  v[1] += 1.5 * Math.sin(ease(p, 0.041, 0.944) * Math.PI)
  return v
}
function wings(v: number): V {
  return [
    -1.76 + 1.08 * Math.sin(v),
    2.32 + 0.26 * Math.sin(2 * v),
    -0.28 + 0.73 * Math.cos(v),
  ]
}
export function officeCamera(t: Take) {
  const { id, dolly: p, s } = t
  t.dark = true
  t.grade({ glow: 0.74, exposure: 1.03, sat: 0.98, warmth: 0.22 })
  if (id === 'desk')
    return t.look(
      move(
        see([0.62, 1.38, 7.92], [-0.35, 1.63, -0.61], 36, 10, 8.5, 0.091),
        see([-0.2, 2.26, 3.56], [-0.038, 1.97, -0.48], 38, 13, 4.11, -0.032),
        p,
      ),
    )
  if (id === 'stamp') {
    t.run.beatTime = s <= 0.25 ? s * 3.16 : 0.79 + 2.88 * (s - 0.25)
    const hit = Math.exp(-Math.max(0, s - 0.25) * 18) * ease(s, 0.236, 0.254)
    return t.look(
      move(
        see([0.2, 3.21, 0.469], [0.45, 1.93, -0.56], 30.5, 17, 1.59, 0.13),
        see(
          [0.68, 3.48, -0.18],
          [0.49, 1.88, -0.545],
          29.4,
          18,
          1.65 + 0.064 * hit * Math.sin(s * 69),
          0.024 * hit - 0.053,
        ),
        p,
      ),
    )
  }
  if (id === 'aiko') {
    const lift = ease(s, 0.382, 1.978)
    t.grade({
      glow: 0.78,
      warmth: -0.283 + 0.391 * lift,
      exposure: 0.58 + 0.378 * lift,
    })
    const view = move(
      see(
        [3.897, 1.844, -1.614],
        [4.218, 1.799, -3.065],
        34,
        24,
        1.089,
        -0.044,
      ),
      see([4.243, 1.803, -2.26], [4.513, 1.875, -3.459], 28, 21, 1.071, 0.014),
      p * 0.74 + lift * 0.26,
    )
    view.focus += 0.437 * Math.sin(ease(s, 0.24, 2.563) * Math.PI)
    const lens = see(
      [4.279, 1.834, -2.553],
      [4.361, 1.897, -3.33],
      6.791,
      12,
      0,
      -0.053,
    )
    const approach = ease(s, 1.671, 2.873)
    return t.look(move(view, lens, approach, ease(s, 1.922, 2.59)))
  }
  if (id === 'moth' && t.notes.square) {
    const look = wings(t.p * 4.19 - 1.91)
    const turn = ease(p, 0.52, 1)
    return t.look(
      see(
        arc([-3.57, 2.67, 2.042], [-2.48, 2.17, 1.14], p),
        arc(look, flight(0), turn),
        38 - 6 * turn,
        14,
        0,
        0.16 - 0.3 * p,
      ),
    )
  }
  if (id === 'moth')
    return t.look(
      move(
        see([-3.57, 2.67, 2.042], [-2.187, 2.35, -0.42], 27, 17, 2.79, 0.16),
        see([-2.48, 2.17, 1.14], [-0.21, 2.63, -0.77], 32, 14, 3.45, -0.14),
        p,
      ),
    )
  const cat = flight(t.p)
  t.grade({ flare: [0.53, 0.48, 0.56 * ease(p, 0.58, 0.98)], glow: 0.97 })
  t.look(
    see(
      arc([-1.32, 2.56, -0.9], [1.25, 3.26, -4.22], p),
      cat,
      t.notes.square ? 41 : 33,
      11,
      0,
      0.1 - 0.225 * p,
    ),
  )
}

function desk(m: Model) {
  hall(m, true)
  files(m, [1.59, 1.565, -1.14], 938, 10)
  files(m, [2.83, 0.075, -1.4], 107, 18)
  files(m, [-2.9, 0.07, -1.1], 402, 16)
  files(m, [2.77, 0.075, 1.18], 112, 25)
  files(m, [-2.63, 0.075, 1.36], 157, 23)
  files(m, [-2.14, 0.06, 4.24], 402, 28)
  files(m, [2.22, 0.06, 4.73], 473, 23)
}

function Applicant({ take: t }: Cue) {
  const aide = useRef<T.Group>(null)
  const light = useRef<T.PointLight>(null)
  const specs = useRef<T.Group>(null),
    scarf = useRef<T.Group>(null)
  useLayoutEffect(() => {
    const base = aide.current!.getObjectByName('aiko')!
    base.children[1].visible = false
    base.add(scarf.current!)
    base.getObjectByName(shopperParts.head)!.add(specs.current!)
  }, [])
  useFrame(() => {
    const look = ease(t.s, 0.453, 1.486)
    const head = aide.current!.getObjectByName(shopperParts.head)!
    head.rotation.x = 0.21 - 0.386 * look
    head.rotation.y = -0.17 + 0.23 * look
    light.current!.intensity = 1.03 + 4.4 * look
  }, 2)
  return (
    <>
      <group ref={scarf}>
        {[-1, 1].map((d) => (
          <mesh
            key={d}
            position={[d * 0.185, 0.501, 0]}
            scale={[0.09, 0.09, 0.087]}
          >
            <sphereGeometry args={[1, 26, 16]} />
            <meshStandardMaterial color="#6d7950" />
          </mesh>
        ))}
        <mesh position-y={0.61}>
          <cylinderGeometry args={[0.066, 0.095, 0.16, 24]} />
          <meshStandardMaterial color="#783e27" />
        </mesh>
        <mesh position-y={0.577} rotation-x={1.69}>
          <torusGeometry args={[0.118, 0.038, 10, 40]} />
          <meshStandardMaterial color="#ae3144" />
        </mesh>
        {[-1, 1].map((i) => (
          <mesh
            key={i}
            rotation-z={i * 0.62}
            position={[i * 0.059, 0.521, 0.111]}
          >
            <boxGeometry args={[0.13, 0.032, 0.049]} />
            <meshStandardMaterial color="#f3b447" />
          </mesh>
        ))}
      </group>
      <group ref={specs}>
        <mesh position={[0, 0.035, 0.191]}>
          <boxGeometry args={[0.045, 0.013, 0.014]} />
          <meshStandardMaterial color="#24b8af" />
        </mesh>
        {[-1, 1].map((i) => (
          <group key={i}>
            <mesh position={[i * 0.076, 0.028, 0.183]} rotation-y={i * 0.216}>
              <torusGeometry args={[0.065, 0.0085, 12, 44]} />
              <meshStandardMaterial
                color="#28c8bc"
                metalness={0.25}
                roughness={0.28}
                emissive="#0c716a"
                emissiveIntensity={0.74}
              />
            </mesh>
            <mesh position={[i * 0.076, 0.028, 0.183]} rotation-y={i * 0.216}>
              <circleGeometry args={[0.063, 42]} />
              <meshStandardMaterial
                color="#b7ffef"
                transparent
                opacity={0.083}
                depthWrite={false}
                roughness={0.05}
              />
            </mesh>
            <mesh position={[i * 0.07 - 0.006, 0.038, 0.182]}>
              <sphereGeometry args={[0.007, 12, 10]} />
              <meshBasicMaterial color="#fff3ca" />
            </mesh>
            <mesh
              position={[i * 0.159, -0.078, 0.079]}
              scale={[0.016, 0.024, 0.017]}
            >
              <sphereGeometry args={[1, 18, 14]} />
              <meshStandardMaterial
                color="#ffc139"
                metalness={0.32}
                roughness={0.22}
              />
            </mesh>
          </group>
        ))}
      </group>
      <group position={[4.54, 0.79, -3.5]} scale={1.29} ref={aide}>
        <WindowWorker aiko reduced={false} />
      </group>
      <pointLight
        ref={light}
        position={[3.92, 2.66, -2.48]}
        distance={3.7}
        color="#ffad3f"
      />
    </>
  )
}
function Flight({ take: t }: Cue) {
  const moth = useRef<T.Group>(null),
    cat = useRef<T.Group>(null)
  useFrame(() => {
    if (moth.current) {
      const v = t.p * 4.19 - 1.91
      moth.current.position.set(...wings(v))
      moth.current.rotation.set(-0.36, 0.3 * v, 0.58 * Math.sin(v))
    }
    cat.current!.position.set(...flight(t.id === 'leap' ? t.p : 0))
    cat.current!.rotation.y =
      t.id === 'leap' ? 1.786 + 1.17 * ease(t.p, 0, 0.471) : -0.774
  })
  return (
    <>
      <group ref={cat} scale={0.805}>
        <Tabby take={t} />
      </group>
      {t.id === 'moth' && (
        <group ref={moth} scale={0.428}>
          <Silk take={t} />
        </group>
      )}
    </>
  )
}
function Ink({ take: t }: Cue) {
  const mount = useRef<T.Group>(null)
  const glint = useRef<T.PointLight>(null)
  useLayoutEffect(() => {
    const ink = new T.MeshStandardMaterial({
      color: '#c62737',
      metalness: 0.18,
      roughness: 0.204,
      alphaTest: 0.2,
      transparent: true,
      depthWrite: false,
    })
    mount.current!.traverse((m) => {
      if (!(m instanceof T.Mesh) || m.geometry.parameters?.width !== 0.757)
        return
      ink.map = m.material.map
      m.material.dispose()
      m.material = ink
    })
    return () => ink.dispose()
  }, [])
  useFrame(() => {
    glint.current!.position.x = 0.06 + ease(t.s, 0.35, 0.948) * 1.18
    glint.current!.intensity = 0.174 * ease(t.s, 0.44, 0.52)
  })
  return (
    <>
      <group ref={mount}>
        <Seal run={t.run} />
      </group>
      <pointLight
        ref={glint}
        position={[0.2, 2.36, -0.74]}
        distance={1.42}
        color="#fff8e3"
      />
    </>
  )
}
function Visitor({ take: t }: Cue) {
  const hand = useRef<T.Group>(null)
  useFrame(() => {
    const lift = ease(t.s, -0.273, 1.591)
    hand.current!.position.set(
      3.937 - 0.33 * lift,
      1.927 + 0.26 * lift,
      -2.792 - 0.043 * lift,
    )
    hand.current!.rotation.set(0.059, 0.124, -0.081 + 0.164 * lift)
  })
  return (
    <group ref={hand} scale={0.796}>
      <Glove take={t} />
      <Lamplight take={t} power={0.31} />
    </group>
  )
}
export function Registry({ take: t }: Cue) {
  const dusk = t.id === 'leap'
  return (
    <>
      <Sky
        take={t}
        sun={[0.538, 0.13, -1]}
        high="#652445"
        low="#fc7039"
        glow="#ffc376"
        brightness={dusk ? 2.76 : 1.14}
      />
      <Floor type="wood" color="#79473d" />
      <SetPiece build={desk} />
      <SetPiece build={skyTown} position={[2, -2.7, -11]} scale={1.19} />
      <group position={[-5.77, 0.19, -2]} scale={1.22}>
        <DeskLamp lit toggle={() => {}} />
      </group>
      <Halo
        at={[-2.11, 2.32, -0.365]}
        color="#ffc66e"
        size={1.9}
        strength={0.74}
      />
      <pointLight
        position={[-1.28, 2.54, 0.052]}
        color="#ffb559"
        intensity={10}
        distance={6}
      />
      <pointLight
        position={[2.51, 3.43, -0.16]}
        color="#ff9849"
        intensity={9.47}
        distance={5}
      />
      <pointLight
        position={[4.58, 3.44, -6.28]}
        color="#ff8e39"
        intensity={dusk ? 38 : 16}
        distance={7}
      />
      <directionalLight
        position={[-1, 3, -7]}
        color="#f48e50"
        intensity={1.47}
      />
      {t.id === 'stamp' && <Ink take={t} />}
      {t.id === 'aiko' && (
        <>
          <Visitor take={t} />
          <Applicant take={t} />
        </>
      )}
      <Flight take={t} />
      <Motes
        take={t}
        at={[0, 2, -1]}
        spread={[5, 2.2, 5.4]}
        tint="#ffd16e"
        power={1.09}
        size={0.009}
        density={634}
      />
    </>
  )
}
