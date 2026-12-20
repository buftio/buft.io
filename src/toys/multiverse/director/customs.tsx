import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { banner, gable } from '@/travel/river/buildings'
import {
  gold,
  ink,
  pine,
  red,
  ivory,
  wood,
  type Model,
} from '@/three/clay/shaded/model'
import { barrier } from '../stage/customs'
import { Carrier, Kindle } from './carried'
import { Garland, festoon } from './garland'
import { SetPiece, Shade, tau } from '../stage/craft'
import { Floor, Gate, cable } from '../stage/ground'
import { grocer, local, registry, skyTown } from '../stage/shops'
import { Sky } from './horizon'
import { Motes } from './effects'
import { Pilgrim } from './pilgrim'
import { ease, mix, orbit, see, type V, type Cue, type Take } from './take'

export function crossing(t: Take) {
  t.preRoll = t.id === 'coin' ? 0 : 56
  t.block({ save: { pack: ['Paper lantern'], work: { toll: 1 } } })
}
const ride = (t: Take) => 4.72 - 5.24 * t.s + 1.97 * ease(t.s, 1.26, 2.21)
export function customsCamera(t: Take) {
  const { id, dolly: p, s } = t
  t.grade({ exposure: 1.04, glow: 0.76, sat: 0.93, warmth: 0.18 })
  if (id === 'coin') {
    const z = ride(t),
      rise = ease(s, 0.97, 1.96)
    t.grade({ flare: [0.52, 0.68, 0.24 * ease(s, 1.49, 1.91)] })
    t.look(
      see(
        [
          0.53 + 0.18 * Math.sin(p * 5.1),
          1.87 + 0.38 * rise,
          z + 1.24 + 0.47 * p,
        ],
        [-0.245 + 0.24 * p, 1.365 + 0.016 * rise, z - 0.17 - 0.44 * rise],
        32 + 7 * p,
        17 - 10 * rise,
        1.39 + 0.61 * p,
        -0.11 + 0.17 * p,
      ),
    )
    return
  }
  if (id === 'arch') {
    const lit = ease(s, 1.29, 2.211)
    const lift = ease(s, 1.169, 3.434)
    t.dark = true
    t.grade({
      glow: 0.642 + 0.186 * lit,
      exposure: 0.441 + 0.52 * lit,
      warmth: -0.319 + 0.619 * lit,
      flare: [0.47, 0.519, 0.18 * lit],
    })
    t.look(
      orbit(
        [-0.51 + 0.535 * p, 0.974 + 0.701 * lift, -1.89 - 3.03 * p],
        3.25 + 1.13 * lift,
        -0.372 + 0.631 * p,
        0.609 + 0.169 * p,
        36 + 9.31 * lift,
        14 - 8 * lift,
        -0.038 + 0.08 * p,
      ),
    )
    return
  }
  const guest = id === 'gatekeeper',
    u = guest ? 1 : p
  t.dark = guest
  t.grade(
    guest
      ? { sat: 0.49, exposure: 0.45, warmth: -0.25, glow: 0.35 }
      : {
          glow: 0.72,
          exposure: 0.924,
          flare: [0.52, 0.56, 0.026 + 0.23 * u * u],
        },
  )
  t.look(
    orbit(
      [-0.06 + 0.38 * u, 1.21 + 0.1 * u, -2.54 - 2.73 * u],
      4.87 - 1.47 * u,
      -0.17 + 0.41 * u,
      0.5 + 0.31 * u,
      39 + 2 * u,
      11,
      -0.085 + 0.1 * u,
    ),
  )
}

function plinth(m: Model) {
  const z = -0.18
  m.box(pine, [0, 0.43, z], [1.34, 0.86, 11.7])
  for (let j = -40; j <= 40; j++) {
    const at = j * 0.142 + z
    m.rod('#9b5e39', [-0.59, 0.892, at], [0.59, 0.892, at], 0.065)
    if (j % 3 === 0)
      for (const d of [-1, 1]) {
        m.drum(gold, [d * 0.663, 0.766, at], 0.111, 0.1, [0, 0, Math.PI / 2])
        m.drum(ink, [d * 0.715, 0.766, at], 0.083, 0.038, [0, 0, Math.PI / 2])
      }
  }
  for (const d of [-1, 1]) {
    m.box('#ca8738', [d * 0.625, 0.879, z], [0.157, 0.154, 11.64])
    m.box('#f8bd62', [d * 0.646, 0.979, z], [0.071, 0.059, 11.64])
  }
}
function coin(m: Model) {
  const yellow = '#ffda68',
    rim = '#eb8a2a'
  m.drum(
    '#f7aa31',
    [0, 0, 0],
    0.285,
    0.07,
    [Math.PI / 2, 0, 0],
    0.51,
    0.285,
    80,
  )
  for (const s of [-1, 1]) {
    const p = (x: number, y: number): V => [x, y, s * 0.045]
    m.put(
      new T.TorusGeometry(0.265, 0.015, 8, 80),
      yellow,
      p(0, 0),
      undefined,
      undefined,
      0.66,
    )
    m.put(new T.TorusGeometry(0.23, 0.006, 6, 80), rim, p(0, 0))
    for (let i = 0; i < 18; i++) {
      const a = (i * tau) / 18
      m.oval(
        yellow,
        p(0.2 * Math.sin(a), 0.2 * Math.cos(a)),
        [0.012, 0.012, 0.008],
      )
    }
    for (const d of [-1, 1])
      for (const j of [-1, 1]) {
        m.rod(rim, p(0, d * 0.148), p(j * 0.111, 0), 0.025)
        m.rod(yellow, p(0, d * 0.132), p(j * 0.099, 0), 0.021)
      }
    m.oval('#ffde75', p(0, 0), [0.036, 0.063, 0.027])
  }
  for (let i = 0; i < 60; i++) {
    const a = (i * tau) / 60,
      x = 0.284 * Math.sin(a),
      y = 0.284 * Math.cos(a)
    m.rod('#ffa843', [x, y, -0.031], [x, y, 0.031], 0.006)
  }
}
function office(m: Model) {
  m.box(pine, [0, 0.59, 0], [1.72, 1.16, 1.05])
  m.box(gold, [0, 1.195, 0], [1.96, 0.13, 1.21])
  for (const x of [-0.82, 0.82])
    m.rod(wood, [x, 0, 0.22], [x, 2.45, 0.22], 0.078)
  gable(m, [0, 2.51, 0], 2.18, 1.58, 0.67, '#187988', gold)
  local(m, [0, 0.57, -0.13], 1.53, red)
  for (const d of [-1, 1]) {
    m.ring(gold, [0.61 * d, 0.57, 0.553], 0.137)
    for (let j = 0; j < 4; j++)
      m.drum(gold, [0.58 * d, 1.31 + 0.061 * j, 0.3], 0.13, 0.062)
  }
}
function street(m: Model) {
  for (const d of [-1, 1]) {
    const x = d * 1.644
    banner(m, [x, 0.62, -5.42], 2.61, red)
    m.box(wood, [x, 0.46, -5.42], [0.58, 0.94, 0.71])
    for (let i = 0; i < 9; i++) {
      m.box(
        '#714339',
        [x + d * (i * 0.94 + 0.8), 0.64, -6],
        [0.923, 1.41, 0.23],
      )
      m.box(
        '#dda86e',
        [x + d * (i * 0.94 + 0.8), 1.18, -6],
        [0.969, 0.184, 0.29],
      )
    }
    for (const z of [-6, 0, 5])
      m.rod(ink, [d * 4.37, 0, z], [d * 4.37, 5.9, z], 0.079)
  }
  for (const z of [-6, 0, 5])
    cable(m, [-4.37, 5.8, z], [4.37, 5.8, z], 13, 1.48, false)
  for (let i = 0; i < 15; i++) {
    m.box('#93514b', [0, 0.014, 3.29 - 0.6 * i], [2.08, 0.038, 0.59])
    for (const d of [-1, 1])
      m.box(
        '#ffa341',
        [d * 0.861, 0.038, 3.29 - 0.6 * i],
        [0.036, 0.022, 0.591],
      )
  }
}
function clerk(m: Model) {
  local(m, [0, 0, 0], 1.43, pine, ink)
  m.box('#b33138', [0, 0.71, 0.46], [0.525, 0.418, 0.072], [0.15, 0, -0.12])
  m.ring(gold, [0, 0.71, 0.507], 0.11)
}
function Bank({ take: t, n }: Cue & { n: number }) {
  const bulb = useRef<T.PointLight>(null)
  useFrame(() => {
    bulb.current!.intensity =
      0.4 + 6.5 * ease(t.s, n * 0.5 + 0.038, n * 0.5 + 0.217)
  })
  return (
    <group position={[-1.86, 0, 3.58 - 2.62 * n]} rotation-y={1.03}>
      {Array.from({ length: n + 1 }, (_, i) => (
        <mesh position={[(i - n * 0.5) * 0.203, 0.67, 0.546]} key={i}>
          <sphereGeometry args={[0.076, 16, 16]} />
          <meshStandardMaterial
            color="#ffbc54"
            emissive="#ff962a"
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
      <SetPiece build={office} />
      <pointLight
        ref={bulb}
        position={[0, 1.95, 0.77]}
        color="#ffad38"
        distance={3.9}
      />
    </group>
  )
}

function Lights({ take }: Cue) {
  const arc: V[] = Array.from({ length: 15 }, (_, i) => {
    const angle = (1 - i / 14) * Math.PI
    return [1.069 * Math.cos(angle), 2.34 + 1.069 * Math.sin(angle), -5.301]
  })
  const left: V[] = [1.036, 1.53, 2.003].map((y) => [-1.04, y, -5.301])
  const right = left.map<V>(([, y, z]) => [1.04, y, z]).reverse()
  const time = take.id === 'arch' ? 1.016 : -4
  return (
    <>
      <Garland
        take={take}
        at={time}
        travel={1.073}
        radius={0.055}
        points={[...left, ...arc, ...right]}
      />
      {[-6, 0, 5].map((z, i) => (
        <Garland
          key={z}
          take={take}
          at={time + 0.42 + 0.19 * i}
          travel={1.42}
          points={festoon([-4.37, 5.8, z], [4.37, 5.8, z], 13, 1.48)}
        />
      ))}
    </>
  )
}
export function Toll({ take: t }: Cue) {
  const lantern = useRef<T.Group>(null)
  const bar = useRef<T.Group>(null),
    gild = useRef<T.Group>(null),
    walk = useRef<T.Group>(null)
  const light = useRef<T.PointLight>(null),
    guard = useRef<T.Group>(null)
  const coinShot = t.id === 'coin',
    guest = t.id === 'gatekeeper'
  useFrame(() => {
    const k = coinShot ? ease(t.s, 1.5, 1.946) : ease(t.s, 1.061, 2.047)
    bar.current!.rotation.z = 1.46 * k
    light.current!.intensity = guest ? 0 : 1.53 + 27.6 * k
    if (gild.current) {
      gild.current.position.set(
        0.018 * Math.sin(t.s * 11),
        1.261 + 0.038 * Math.sin(t.s * 19),
        ride(t),
      )
      gild.current.rotation.set(
        0.09 * Math.cos(t.s * 11),
        0.56 * Math.sin(t.s * 9.2) + 0.7 * t.s,
        0.17 * Math.sin(t.s * 7),
      )
    }
    if (walk.current)
      walk.current.position.set(mix(-0.43, 0.1, t.p), 0.043, -1.21 - 3.94 * t.p)
    guard.current!.rotation.y = coinShot
      ? -0.94
      : -0.42 - 1.22 * (guest ? 1 : t.dolly)
  }, 3)
  return (
    <>
      <Sky
        take={t}
        high="#402d59"
        low="#f37350"
        glow="#ff9d5c"
        sun={[-0.4, 0.4, -1]}
        brightness={guest ? 0.16 : 0.94}
      />
      <Floor color="#a66b51" />
      <SetPiece build={street} />
      <SetPiece build={skyTown} />
      <SetPiece
        build={registry}
        position={[-5.87, -0.62, -4.81]}
        scale={1.25}
      />
      <SetPiece
        build={grocer}
        position={[5.08, -0.53, -1.58]}
        rotation-y={-0.98}
      />
      <Gate at={[0, 0, -5.62]} open={false} />
      {!guest && <Lights take={t} />}
      {t.id === 'arch' && (
        <Kindle
          take={t}
          lamp={lantern}
          start={0.381}
          end={1.012}
          to={[-1.04, 1.036, -5.301]}
          bow={[-0.229, 0.431, 0.017]}
          size={1.53}
        />
      )}

      <pointLight
        ref={light}
        color="#ff9631"
        position={[0, 1.71, -5.09]}
        distance={6.8}
      />
      <group ref={bar} position={[-1.58, 1.28, -5.12]}>
        <SetPiece build={barrier} />
      </group>
      <group ref={guard} position={[1.42, 0, -3.93]}>
        <SetPiece build={clerk} />
        <Shade r={0.42} />
      </group>
      {coinShot && (
        <>
          <SetPiece build={plinth} />
          <group ref={gild}>
            <SetPiece build={coin} />
            <pointLight
              position={[0.07, 0.56, 0.38]}
              color="#ffb142"
              distance={1.5}
              intensity={0.76}
            />
          </group>
          {[0, 1, 2].map((n) => (
            <Bank n={n} key={n} take={t} />
          ))}
        </>
      )}
      {!coinShot && !guest && (
        <group ref={walk} rotation-y={Math.PI - 0.077}>
          <Carrier take={t} stride={4.813} power={1.323} light={lantern} />
          <Shade r={0.526} />
        </group>
      )}
      {guest && <Pilgrim at={[0.1, 0.043, -5.15]} size={1.12} />}
      {!guest && (
        <Motes
          take={t}
          at={[0, 1.3, -4.7]}
          spread={[1.2, 1, 0.78]}
          flow={[0, 1.18, 0]}
          size={0.012}
          density={460}
          tint={ivory}
          power={1.87}
        />
      )}
    </>
  )
}
