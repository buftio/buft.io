import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { castle } from '@/travel/river/landmarks'
import { Disguise } from './bazaar'
import { random, gold, ink, wood, type Model } from '@/three/clay/shaded/model'
import { Sign } from '../stage/sign'
import { greatWall, whaleRib, village, relief } from '../stage/citadel'
import { hand, queen } from '../stage/kingdom'
import { Floor, cable } from '../stage/ground'
import { SetPiece, Shade, Halo, tau } from '../stage/craft'
import { Carrier } from './carried'
import { local } from '../stage/shops'
import { Motes } from './effects'
import { Pilgrim } from './pilgrim'
import { Sky } from './horizon'
import { ease, move, orbit, see, type Cue, type Take } from './take'

export function ford(t: Take) {
  if (['castle', 'place', 'two', 'grip', 'wait', 'snuff'].includes(t.id))
    t.block({ save: { pack: ['Paper lantern'], flame: true } })
}
export function royalCamera(t: Take) {
  const { id, dolly: p, s } = t
  t.dark = true
  t.grade({ glow: 0.97, sat: 1.05, exposure: 1.03, warmth: 0.048 })
  if (id === 'castle') {
    const rise = ease(s, 0.343, 2.134)
    t.grade({
      glow: 0.729,
      exposure: 0.927,
      sat: 1.18,
      vignette: 0.523,
      flare: [0.167, 0.813, 0.181 * rise],
    })
    return t.look(
      see(
        [
          -0.53 - 0.83 * Math.sin(t.p * Math.PI) - 2.696 * p * p,
          0.188 + 7.312 * rise,
          11.89 - 5.99 * p,
        ],
        [
          -0.77,
          1.593 + 1.847 * ease(s, 0.22, 1.91),
          4.461 - 11.431 * ease(s, 0.184, 2.187),
        ],
        44 + 7.34 * p,
        13 - 9 * rise,
        6 + 8.37 * ease(s, 0, 1.31),
        0.064 - 0.105 * p,
      ),
    )
  }
  if (id === 'wall')
    return t.look(
      move(
        see([-0.96, 0.431, 6.92], [0, 1.98, 1.236], 30, 16, 6, 0.074),
        see([-0.16, 1.49, 5.57], [0, 1.927, 1.29], 28, 9, 4.096, -0.009),
        p,
      ),
    )
  if (id === 'wave' || id === 'again') {
    const u = (id === 'again' ? 0.578 : 0) + 0.422 * p
    return t.look(
      orbit(
        [-0.413, 2.05, -5.134],
        3.467 - 0.37 * u,
        0.356 - 0.493 * u,
        1.596 + 0.51 * u,
        34,
        19,
        -0.083 + 0.1 * u,
      ),
    )
  }
  if (id === 'place' || id === 'two') {
    t.run.t = 3.9 + (id === 'two' ? s : s - 1.11) * 0.263
    if (id === 'two')
      t.grade({ glow: 0.51, exposure: 0.49, sat: 0.48, warmth: -0.39 })
    const push = id === 'two' ? ease(s, 0.294, 1.969) : 0
    return t.look(
      see(
        [-0.596, 2.41 - 0.496 * push, -4.939 + 1.47 * push],
        [-0.565, 0.907 + 0.162 * push, 1.92],
        23.5,
        14,
        6.77 - 1.473 * push,
        0.037 - 0.044 * push,
      ),
    )
  }
  if (id === 'child')
    return t.look(
      move(
        see([-0.805, 0.824, 2.589], [-0.072, 0.81, 0], 36, 19, 2.23, -0.118),
        see([0.361, 0.714, 2.13], [0, 0.841, 0], 42, 17, 1.77, 0.063),
        p,
      ),
    )
  t.look(
    move(
      see([0.21, 1.18, 4.186], [-0.163, 1.329, 0.801], 34, 14, 3.36, 0.098),
      see([0.179, 1.39, 3.617], [0.034, 1.44, 0.918], 32, 16, 2.454, -0.062),
      p,
    ),
  )
}

function dayBoard(m: Model) {
  greatWall(m, false)
}
function Lamp({ take: t, d }: Cue & { d: number }) {
  const lamp = useRef<T.PointLight>(null),
    bulb = useRef<T.MeshBasicMaterial>(null)
  const at = d < 0 ? 0.495 : 0.995
  useFrame(() => {
    const k =
      (1 - ease(t.s, at, at + 0.087)) * (1 + 0.076 * Math.sin(31 * t.s + d))
    lamp.current!.intensity = k * 4.79
    bulb.current!.color.setRGB(
      0.087 + 3.68 * k,
      0.028 + 1.25 * k,
      0.014 + 0.181 * k,
    )
  })
  return (
    <group position={[1.969 * d, 1.963, 1.24]}>
      <mesh>
        <cylinderGeometry args={[0.228, 0.228, 0.654, 12]} />
        <meshStandardMaterial color="#3e2231" />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.239, 0.239, 0.48, 12]} />
        <meshBasicMaterial ref={bulb} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.16, 0, 0.174]}>
          <cylinderGeometry args={[0.021, 0.021, 0.596, 12]} />
          <meshStandardMaterial color="#493040" />
        </mesh>
      ))}
      <mesh position-y={0.39}>
        <coneGeometry args={[0.344, 0.279, 9]} />
        <meshStandardMaterial color="#bd702c" />
      </mesh>
      <pointLight
        ref={lamp}
        position-z={0.41}
        color="#ffab42"
        distance={3.82}
      />
      <Motes
        take={t}
        at={[0, 0, 0.19]}
        spread={[0.1, 0.17, 0.081]}
        start={at}
        span={0.636}
        speed={1.02}
        flow={[0, 0.735, 0.34]}
        size={0.011}
        density={72}
        power={3.54}
      />
    </group>
  )
}
function Notice({ take: t }: Cue) {
  return (
    <>
      <SetPiece build={dayBoard} />
      <group position={[0, 1.91, 1.292]}>
        <Sign
          head="DAYS WITHOUT AN INVASION"
          line="3,653"
          width={3.28}
          height={1.5}
        />
      </group>
      <Lamp take={t} d={-1} />
      <Lamp take={t} d={1} />
    </>
  )
}
function Balcony({ take: t }: Cue) {
  const crown = useRef<T.Group>(null),
    wave = useRef<T.Group>(null)
  useFrame(() => {
    const again = t.id === 'again'
    const phase = again ? t.s + 2.55 : t.s
    crown.current!.rotation.y =
      0.178 - (again ? 0.486 * ease(t.s, -0.088, 0.362) : 0)
    crown.current!.rotation.x = 0.084 + 0.048 * Math.cos(phase * 6.89)
    wave.current!.rotation.z = -0.914 + 0.561 * Math.sin(phase * 6.433 - 0.947)
  })
  return (
    <group position={[-0.72, -0.17, -8.03]}>
      <SetPiece build={castle} scale={1.68} position-y={-0.36} />
      <mesh position={[0, 1.104, 2.18]} castShadow>
        <cylinderGeometry args={[1.27, 0.93, 0.31, 32]} />
        <meshStandardMaterial color={gold} />
      </mesh>
      <group ref={crown} position={[0.112, 1.241, 2.494]} scale={1.48}>
        <SetPiece build={queen} />
        <group ref={wave} position={[0.35, 0.459, 0.031]}>
          <SetPiece build={hand} />
        </group>
        {[-1, 1].map((d) => (
          <mesh key={d} position={[d * 0.139 - 0.019, 0.679, 0.485]}>
            <sphereGeometry args={[0.015, 16, 10]} />
            <meshBasicMaterial color="#fffbbd" />
          </mesh>
        ))}
      </group>
      <pointLight
        position={[1.32, 2.87, 3.71]}
        color="#ffbd60"
        intensity={6.74}
        distance={5.6}
      />
      <pointLight
        position={[-1.35, 2.41, 2.19]}
        color="#ff8146"
        intensity={4.18}
        distance={5}
      />
      <Halo at={[-0.08, 6.97, -0.78]} size={3.21} />
    </group>
  )
}

function summit(m: Model) {
  const rnd = random(7881)
  for (let i = 0; i < 51; i++) {
    const x = -48 + i * 1.93,
      z = -38 - rnd() * 14
    const y = rnd() * 11 + 3 + Math.abs(x) * 0.235
    m.put(
      new T.ConeGeometry(7, y * 1.62, 7),
      '#243556',
      [x, 0.237 * y, z],
      [1, 1, 0.61],
      [0.07, rnd() * 2, 0.29 * (rnd() - 0.5)],
    )
  }
  for (let i = -6; i <= 6; i++) {
    if (Math.abs(i) < 3) continue
    const x = i * 2.761 + 0.28,
      z = -17 - rnd() * 2.53
    const h = 3.82 + rnd() * 2.021
    m.drum('#473b64', [x, h * 0.5, z], 1.142, h, undefined, 0.1, 0.929, 16)
    m.drum('#3e3456', [x, h, z], 1.361, 0.42)
    m.drum(
      i % 2 ? '#194555' : '#49284d',
      [x, h + 1.12, z],
      1.364,
      2.29,
      undefined,
      0.35,
      0.06,
      12,
    )
    m.oval(gold, [x, h + 2.36, z], [0.15, 0.236, 0.15])
    for (let k = 0; k < 7; k++) {
      const a = (tau * k) / 7
      m.oval(
        '#ff9d49',
        [x + 0.911 * Math.sin(a), h - 0.983, z + 0.911 * Math.cos(a)],
        [0.113, 0.273, 0.128],
        undefined,
        2,
      )
    }
  }
}
function plaza(m: Model) {
  for (const d of [-1, 1]) {
    const x = -0.72 + d * 3.341
    for (const z of [3.13, -2.83]) {
      m.rod(wood, [x, 0.019, z], [x, 3.864, z], 0.086)
      m.oval(gold, [x, 3.872, z], [0.133, 0.156, 0.133])
      cable(m, [x, 3.718, z], [-0.72 + d * 7.54, 5.18, z - 5.17], 12, 1.06)
    }
    cable(m, [x, 3.718, 3.13], [x, 3.718, -2.83], 11, 0.92)
    for (let j = 0; j < 7; j++) {
      const z = 3.37 - j * 1.23
      m.box('#673d55', [-0.705 + d * 0.954, 0.012, z], [1.884, 0.053, 1.218])
      m.box(gold, [-0.705 + d * 1.732, 0.052, z], [0.052, 0.018, 1.214])
    }
  }
  for (let j = 0; j < 18; j++) {
    const z = 4.84 + j * 0.411
    for (const d of [-1, 1]) {
      const x = -0.784 + d * 1.066
      m.box('#613339', [x, 0.061, z], [0.234, 0.078, 0.399])
      m.box('#c28744', [x, 0.114, z], [0.107, 0.039, 0.406])
      m.rod(ink, [x - d * 0.148, 0.052, z], [x + d * 0.148, 0.052, z], 0.029)
    }
  }
}

function Citizens({ take }: Cue) {
  const square = useRef<T.Group>(null)
  useFrame(() => {
    square.current!.children.forEach((villager, i) => {
      const d = i % 2 === 0 ? -1 : 1
      const watch = ease(take.s, 0.179 + 0.052 * i, 0.782 + 0.071 * i)
      villager.rotation.y = d * (-0.42 - 1.513 * watch)
      villager.rotation.z = 0.041 * Math.sin(take.s * 3.6 + i * 3.12)
    })
  })
  return (
    <group ref={square}>
      {Array.from({ length: 18 }, (_, i) => {
        const d = i % 2 === 0 ? -1 : 1
        const coat = [
          '#27aba1',
          '#b1463f',
          '#3759ba',
          '#d58827',
          '#793bc4',
          '#d36445',
          '#246381',
        ][i % 7]
        const skin = ['#ffa774', '#a75838', '#f9cc7d', '#693327'][i % 4]
        const scale = i % 4 === 1 ? 0.73 : 1.06 + 0.11 * Math.sin(i * 4.73)
        return (
          <group
            key={i}
            position={[
              -0.71 + d * (1.801 + 0.23 * Math.cos(i)),
              0.054,
              5.74 - Math.floor(i / 2) * 1.12 + 0.27 * Math.sin(i * 2.37),
            ]}
          >
            <SetPiece
              build={(m) => local(m, [0, 0, 0], scale, coat, ink, skin)}
            />
            <Shade r={0.43 * scale} />
          </group>
        )
      })}
    </group>
  )
}

function Square({ take: t }: Cue) {
  const reverse = t.id === 'place' || t.id === 'two'
  const dark = t.id === 'two'
  return (
    <>
      <SetPiece build={whaleRib} />
      <SetPiece build={plaza} />
      {!reverse && <Balcony take={t} />}
      {t.id === 'castle' && (
        <>
          <Citizens take={t} />
          <SetPiece build={summit} />
          <SetPiece build={village} />
          <SetPiece build={relief} />
          <pointLight
            position={[-3.9, 2.21, 6.23]}
            color="#ffaa42"
            intensity={24}
            distance={7.8}
          />
          <pointLight
            position={[2.19, 1.58, 6.81]}
            color="#ff832e"
            intensity={21}
            distance={7.5}
          />
          <pointLight
            position={[-0.84, 3.91, -5.66]}
            color="#ff851a"
            intensity={27}
            distance={10}
          />
          <Motes
            take={t}
            at={[-1, 3.4, -1.4]}
            spread={[12, 6.7, 12]}
            density={2281}
            power={1.7}
            size={0.019}
          />
        </>
      )}
      {(reverse || t.id === 'castle') && (
        <>
          <group position={[-0.078, 0.079, 1.99]} rotation-y={-2.943}>
            <Carrier take={t} power={dark ? 0.062 : 1.9} />
            <Shade r={0.443} />
          </group>
          {dark ? (
            <Pilgrim at={[-1.091, 0.079, 1.99]} facing={-0.24} />
          ) : (
            <>
              <pointLight
                position={[1.484, 2.1, 0.37]}
                color="#ffb348"
                distance={4.84}
                intensity={6.48}
              />
              <pointLight
                position={[-2.37, 2.43, 2.24]}
                color="#ff923e"
                distance={5.89}
                intensity={6.16}
              />
            </>
          )}
        </>
      )}
    </>
  )
}

export function Dawnhold({ take: t }: Cue) {
  return (
    <>
      <Sky
        take={t}
        high="#0a0e2e"
        low="#3e538b"
        glow="#a9c4ff"
        sun={t.id === 'castle' ? [-0.28, 0.134, -1] : [-0.493, 0.311, -1]}
        brightness={t.id === 'castle' ? 1.09 : 0.86}
        stars={3.84}
      />
      <fogExp2 attach="fog" args={['#192954', 0.026]} />
      <Floor type="moss" color="#496568" />
      {t.id === 'wall' ? (
        <Notice take={t} />
      ) : t.id === 'child' || t.id === 'jar' ? (
        <Disguise take={t} />
      ) : (
        <Square take={t} />
      )}
      <Motes
        take={t}
        at={[0, 1.69, 0]}
        spread={[3.41, 1.82, 7.126]}
        density={229}
        power={0.983}
        size={0.009}
      />
    </>
  )
}
