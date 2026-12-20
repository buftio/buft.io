import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { Figurine, joints } from '@/cameos/weavers/figurine'
import { Rug } from '@/carpet/rug'
import { Mill, Shop, Warehouse } from '@/cameos/weavers/buildings'
import { lantern } from '@/travel/river/buildings'
import { winding } from '@/travel/river/cargo'
import {
  type Model,
  gold,
  wood,
  ivory,
  random,
} from '@/three/clay/shaded/model'
import { net } from '../story/mill'
import { SetPiece, Shade, tau, up } from '../stage/craft'
import { Floor, cable } from '../stage/ground'
import { WardPig } from './blanket'
import { Motes } from './effects'
import { silverware } from './tea'
import { ease, move, see, type Cue, type Take } from './take'

export const court = ['rafters', 'feast']
export function revelCamera(t: Take) {
  const { s, dolly: p } = t
  t.dark = true
  if (t.id === 'rafters') {
    t.grade({ warmth: 0.152, glow: 1.16, sat: 1.196, exposure: 1.213 })
    t.look(
      move(
        see(
          [-1.93, 8.264, 2.589],
          [-0.56, 0.531, -0.21],
          t.notes.square ? 55 : 46,
          10,
          7.157,
          -0.327,
        ),
        see(
          [1.439, 5.48, 3.29],
          [0.313, 1.352, 0.01],
          t.notes.square ? 53 : 44,
          14,
          4.77,
          0.082,
        ),
        p * 0.512 + 0.488 * ease(s, -0.36, 0.849),
      ),
    )
    return
  }
  t.grade({ exposure: 0.845, glow: 0.781, sat: 1.094, warmth: 0.144 })
  const lens = move(
    see([-0.661, 1.154, 1.813], [-0.279, 0.928, 0.752], 29, 32, 0.976, 0.071),
    see([0.387, 1.484, 1.137], [0.208, 1.415, -0.212], 29, 26, 1.102, -0.03),
    p * 0.23 + 0.77 * ease(s, -0.14, 0.89),
    ease(s, 0.212, 0.687),
  )
  if (t.notes.square) {
    lens.fov = 36
    lens.to[0] +=
      -0.157 + 0.336 * ease(s, 0.083, 0.425) - 0.268 * ease(s, 0.437, 0.901)
    lens.to[1] += 0.107 * Math.sin(Math.PI * p)
  }
  t.look(lens)
}
function hall(m: Model) {
  for (let i = -3; i <= 3; i++) {
    const z = i * 2.495
    cable(m, [-7.4, 5.682, z], [7.4, 5.682, z - 3.168], 23, 1.571)
    for (const q of [-1, 1]) {
      const x = 7.4 * q
      m.rod('#783941', [x, 0, z], [x, 5.83, z], 0.119)
      m.drum(gold, [x, 3.4, z], 0.138, 0.23)
      m.box('#842730', [x / 1.03, 5.392, z], [0.312, 0.3, 2.51])
      lantern(m, [x / 1.146, 3.6, z], 1.452)
    }
  }
  for (let i = 0; i < 11; i++) {
    const x = -5.7 + i * 1.14,
      z = -3.2 - 0.27 * Math.sin(i * 1.4)
    if (Math.abs(x) > 2.4) winding(m, [x, 0.512, z], 0.94, 0.3 * Math.sin(i))
  }
  for (const q of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      lantern(m, [3.951 * q, 0.66, i * 1.36 + 0.06], 1.48)
    }
  }
}
function sweets(m: Model) {
  cable(m, [-4, 2.37, -2.35], [4, 2.896, -2.35], 21, 0.792)
  cable(m, [-4, 2.776, -2.68], [4, 2.131, -2.68], 17, 1.503)
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.781
    lantern(m, [x, 0.694 + 0.054 * (i % 2), -1.689], 0.98)
  }
  const ink = '#592535'
  m.drum(wood, [0, 0.782, 1.199], 1.227, 0.163, undefined, 0.2, 1.126, 64)
  m.drum('#762838', [0, 0.862, 1.199], 1.186, 0.031, undefined, 0.2, 1.17, 64)
  m.ring(gold, [0, 0.883, 1.199], 1.091, up)
  for (let j = 0; j < 41; j++) {
    const theta = (tau * j) / 41
    m.oval(
      ivory,
      [1.044 * Math.cos(theta), 0.879, 1.199 + 1.044 * Math.sin(theta)],
      [0.013, 0.009, 0.013],
    )
  }
  const x = -0.368,
    z = 0.669
  m.drum('#1a697c', [x, 0.894, z], 0.299, 0.042, undefined, 0.46, 0.356, 64)
  m.drum(ivory, [x, 0.92, z], 0.359, 0.023, undefined, 0.32, 0.34, 64)
  m.put(
    new T.TorusGeometry(0.343, 0.009, 12, 96),
    gold,
    [x, 0.94, z],
    undefined,
    up,
  )
  m.ring('#963853', [x, 0.924, z], 0.285, up)
  const rnd = random(223)
  for (let k = 0; k < 12; k++) {
    const a = rnd() * tau,
      r = 0.194 * rnd()
    m.oval(
      k % 2 ? gold : '#ac4128',
      [x + Math.cos(a) * r, 0.945, z + Math.sin(a) * r],
      [0.026, 0.014, 0.018],
    )
  }
  for (let j = 0; j < 2; j++) {
    const u = x - j * 0.072
    m.put(
      new T.SphereGeometry(1, 24, 16),
      j ? '#9d122a' : '#e94439',
      [u, 1.002, z - 0.094 * j],
      [0.071, 0.083, 0.073],
      undefined,
      0.543,
    )
    m.oval(
      '#ffb89c',
      [u + 0.021, 1.042, z - 0.094 * j + 0.059],
      [0.011, 0.008, 0.008],
    )
    m.oval(
      '#5b7e41',
      [x + 0.029, 1.167, z - 0.041],
      [0.054, 0.009, 0.024],
      [0, -0.38, -0.23],
    )
    m.rod(
      '#326638',
      [u, 1.069, z - 0.091 * j],
      [x + 0.082, 1.16, z - 0.055],
      0.006,
    )
  }
  m.drum(ink, [0.117, 0.463, -0.31], 0.491, 0.921)
  m.drum(gold, [0.117, 0.792, -0.31], 0.506, 0.061)
  m.drum('#59878b', [0.117, 0.938, -0.31], 0.547, 0.083)
  for (let k = 0; k < 4; k++) {
    const x = 0.62 + 0.071 * k
    m.drum(
      k % 2 ? '#8b2224' : '#fa9a3a',
      [x, 1 + k * 0.083, 0.55],
      0.246,
      0.097,
    )
    m.ring(ivory, [x, 1.02 + k * 0.083, 0.55], 0.246, up)
  }
}
const poses = [
  [-1.266, 0.639, -0.691, 1.667],
  [0.212, -0.873, 0.832, 1.582],
  [1.462, 0.674, -0.772, 1.601],
  [-1.686, -1.51, 0.594, 1.431],
  [2.269, -1.368, 0.258, 1.233],
  [-0.131, 1.797, 1.389, 1.181],
  [-3.023, 1.961, 0.743, 1.438],
  [3.247, 2.221, -0.841, 1.349],
]
const colors = ['#b6363d', '#eb9741', '#32848a', '#8d264b', '#4a9589']
function Party({ take: t }: Cue) {
  const crew = useRef<T.Group>(null)
  useFrame(() => {
    crew.current!.children.forEach((o, i) => {
      const turn = ease(t.s, 0.011 + 0.03 * i, 0.541 + 0.026 * i)
      const angle = poses[i][2]
      o.rotation.y =
        angle * (1 - turn) +
        Math.atan2(
          t.lens.from[0] - o.position.x,
          t.lens.from[2] - o.position.z,
        ) *
          turn
      const upper = o.getObjectByName(joints.upper)!
      upper.rotation.x = -0.13 * turn
      upper.rotation.z = 0.082 * Math.sin(t.s * 5 + i)
      const head = upper.children.at(-1)!
      head.rotation.x = 0.09 - 0.987 * turn
      head.rotation.z = 0.126 * Math.cos(6 * t.s + 0.75 * i)
      const hand = o.getObjectByName(joints.armR)
      if (hand)
        hand.rotation.z =
          1.31 + turn * (1.39 + 0.672 * Math.sin(13 * t.s + 4 * i))
    })
  })
  return (
    <group ref={crew}>
      {poses.map(([x, z, , size], i) => (
        <group key={i} position={[x, 0.099, z]}>
          <Figurine
            pose={i % 3 ? 'wave' : 'dance'}
            variant={i}
            weaver
            color={colors[i % 5]}
            scale={size}
          />
          <Shade r={0.49} />
        </group>
      ))}
    </group>
  )
}
function Place({ take: t }: Cue) {
  const fork = useRef<T.Group>(null)
  useFrame(() => {
    const j = Math.max(0, t.s - 0.212)
    fork.current!.rotation.x = 0.098 * Math.exp(-18 * j) * Math.sin(71 * j)
  })
  return (
    <>
      <SetPiece build={sweets} />
      {[-1, 1].map((q) => (
        <Figurine
          key={q}
          pose="wave"
          scale={1.615}
          position={[q * 1.32, 0.076, -1.983]}
          variant={q + 1}
          weaver
          color={q > 0 ? '#b4433f' : '#309297'}
          rotation-y={-0.522 * q}
        />
      ))}
      <group position={[-0.049, 0.953, 0.699]} rotation-y={-0.586}>
        <group ref={fork}>
          <SetPiece build={silverware} scale={0.731} />
        </group>
      </group>
      <group
        position={[0.072, 0.962, -0.362]}
        rotation-y={-1.094}
        scale={0.769}
      >
        <WardPig take={t} />
        <Shade r={0.43} />
      </group>
      <pointLight
        color="#ff9129"
        intensity={3.74}
        position={[-0.627, 1.661, -0.887]}
        distance={2.939}
      />
      <pointLight
        color="#ffd497"
        intensity={1.081}
        position={[0.811, 1.81, 0.351]}
        distance={2.36}
      />
      <Motes
        take={t}
        at={[0, 1.387, -0.115]}
        spread={[1.3, 0.72, 1.716]}
        size={0.003}
        density={146}
        power={2.072}
      />
    </>
  )
}
export function Revel({ take: t }: Cue) {
  return (
    <>
      <color attach="background" args={['#381538']} />
      <fogExp2 attach="fog" args={['#7d293a', 0.049]} />
      <Floor type="wood" color="#b75a49" />
      <SetPiece build={hall} />
      <Mill position={[-0.28, 0, -5.64]} scale={1.847} />
      <Shop position={[-5.629, 0, -4.113]} scale={1.522} rotation-y={0.434} />
      <Warehouse position={[4.67, 0, -4.92]} scale={1.67} rotation-y={-0.421} />
      {Array.from({ length: 15 }, (_, i) => (
        <group
          key={i}
          rotation-y={0.057 * Math.cos(4.776 * i)}
          position={[
            ((i % 5) - 2) * 1.717,
            0.039,
            (Math.floor(i / 5) - 1) * 2.387,
          ]}
        >
          <Rug
            design={{
              ...net,
              palette: (['night', 'ruby', 'forest', 'apricot'] as const)[i % 4],
            }}
            width={1.596}
            length={2.158}
          />
        </group>
      ))}
      <pointLight
        position={[-2.36, 3.817, -3.146]}
        intensity={41.14}
        distance={8.37}
        color="#ff7533"
      />
      <pointLight
        position={[1.26, 3.861, 1.751]}
        intensity={31.04}
        distance={6.95}
        color="#ffd194"
      />
      <pointLight
        position={[-4.349, 2.29, 1.381]}
        intensity={19.86}
        distance={4.21}
        color="#ff3a56"
      />
      <Motes
        take={t}
        at={[0, 1.796, 0]}
        spread={[5.3, 3.12, 3.5]}
        density={810}
        size={0.019}
        power={3.18}
        speed={0.41}
        wind={0.5}
      />
      {t.id === 'feast' ? <Place take={t} /> : <Party take={t} />}
    </>
  )
}
