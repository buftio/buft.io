import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Figurine as Weaver, joints } from '@/cameos/weavers/figurine'
import { costumeGeometry } from '@/cameos/academy/folk'
import { TeaTray } from '@/cameos/weavers/party-props'
import { shortcake } from '@/cameos/shortcake/shortcake'
import { PartyFloor } from '@/carpet/party-floor'
import { partyLayout } from '@/carpet/party-layout'
import {
  type Model,
  gold,
  ivory,
  wood,
  red,
  mint,
  ink,
} from '@/three/clay/shaded/model'
import { has } from '../story/types'
import { Traveller } from './cast'
import {
  ease,
  Figurine,
  SetPiece,
  Shade,
  tau,
  up,
  type StageProps,
} from './craft'

const lanterns = ['#ba3a40', '#497b6f', '#df894b', '#695392']
const terrace = partyLayout([], true)

function spread(m: Model) {
  m.drum('#583441', [0, 0.37, 0], 0.76, 0.74, undefined, 0.2, 0.518)
  m.drum(wood, [0, 0.73, 0], 1.978, 0.19)
  m.drum('#813845', [0, 0.823, 0], 1.97, 0.061)
  for (const r of [0.68, 1.916]) m.ring(gold, [0, 0.819, 0], r, up)
  for (let i = 0; i < 64; i++) {
    const angle = (tau * i) / 64
    m.box(
      i % 4 ? ivory : mint,
      [0.82 * Math.sin(angle), 0.856, 0.82 * Math.cos(angle)],
      [0.048, 0.009, 0.048],
      [0, angle + 0.785, 0],
    )
  }
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8
    const x = Math.sin(a) * 1.418,
      z = Math.cos(a) * 1.418
    m.drum(ivory, [x, 0.878, z], 0.319, 0.051)
    m.ring(gold, [x, 0.922, z], 0.322, up)
    m.ring(i % 2 ? '#a7383f' : '#237178', [x, 0.904, z], 0.268, up)
    for (const d of [-1, 1]) {
      const dx = x + d * 0.059 * Math.cos(a) + 0.181 * Math.sin(a)
      const dz = z - d * 0.059 * Math.sin(a) + 0.181 * Math.cos(a)
      m.oval(
        d < 0 ? '#a31e39' : '#e4362c',
        [dx, 0.962, dz],
        [0.058, 0.062, 0.058],
      )
      m.rod(
        '#425c38',
        [dx, 1.012, dz],
        [x + 0.234 * Math.sin(a), 1.118, z + 0.234 * Math.cos(a)],
        0.008,
      )
    }
    m.rod(
      ivory,
      [x + 0.362 * Math.cos(a), 0.893, z - 0.362 * Math.sin(a)],
      [
        x + 0.392 * Math.cos(a) + 0.32 * Math.sin(a),
        0.894,
        z - 0.392 * Math.sin(a) + 0.32 * Math.cos(a),
      ],
      0.016,
    )
    m.oval(
      '#c0dadd',
      [x + 0.362 * Math.cos(a), 0.894, z - 0.362 * Math.sin(a)],
      [0.051, 0.021, 0.089],
      [0, a, 0],
    )
    m.oval(
      lanterns[i % 4],
      [Math.sin(a) * 2.41, 0.154, Math.cos(a) * 2.41],
      [0.526, 0.181, 0.526],
    )
  }
}
function slice(m: Model) {
  for (const [i, hue] of ['#f6b65d', '#ae1634', '#fac687', ivory].entries()) {
    const g = new T.CylinderGeometry(
      0.593,
      0.593,
      0.109,
      8,
      1,
      false,
      -0.38,
      0.76,
    )
    m.put(g, hue, [0, 0.061 + i * 0.109, 0])
  }
  for (const s of [-1, 1])
    m.oval(ivory, [s * 0.085, 0.451, 0.482], [0.072, 0.072, 0.071])
  m.oval(red, [0, 0.52, 0.31], [0.084, 0.117, 0.092])
  m.oval(mint, [0.044, 0.634, 0.316], [0.111, 0.025, 0.054], [0.25, 0.21, 0.11])
}
function knife(m: Model) {
  m.box(ink, [0, 0, -0.507], [0.061, 0.091, 0.409])
  m.ring(gold, [0, 0, -0.31], 0.056)
  m.box('#dbe5eb', [0, 0, 0.011], [0.035, 0.176, 0.67])
  m.oval(ivory, [0, -0.016, 0.336], [0.017, 0.071, 0.098])
}
function Cut({ run }: StageProps) {
  const whole = useRef<T.Group>(null)
  const knives = useRef<T.Group>(null)
  const slices = useRef<T.Group>(null)
  useFrame(() => {
    if (!whole.current || !knives.current || !slices.current) return
    const p =
      run.view.beat === 'cake' && !run.view.settings.reduced
        ? run.beatTime
        : has(run.view.save, 'party')
          ? 9
          : 0
    const cut = ease(p, 0.39, 2.32),
      up = ease(p, 2.36, 3.44)
    whole.current.visible = p < 2.48
    knives.current.visible = p > 0 && p < 3.44
    knives.current.position.y = 0.72 - cut * 0.56 + 0.53 * up
    knives.current.rotation.x = 0.37 * (1 - cut)
    knives.current.rotation.y = 0.119 + 0.25 * cut
    slices.current.visible = p >= 2.48
    slices.current.children.forEach((o, i) => {
      const k = ease(p, 2.54 + i * 0.075, 4.51 + i * 0.075)
      const a = (tau * i) / 8,
        d = 1.044 * k
      o.position.set(
        Math.sin(a) * d,
        0.057 * k + 0.167 * Math.sin(k * Math.PI),
        Math.cos(a) * d,
      )
      o.rotation.y = a + 0.102 * Math.sin(k * Math.PI)
    })
  })
  return (
    <group position-y={0.862}>
      <group ref={whole}>
        <Figurine build={shortcake} scale={1.796} />
      </group>
      <group ref={knives}>
        <SetPiece
          build={knife}
          position={[-0.157, 0, 0.036]}
          rotation-y={0.71}
        />
        <SetPiece
          build={knife}
          position={[0.167, 0, 0.018]}
          rotation-y={-0.71}
        />
      </group>
      <group ref={slices}>
        {Array.from({ length: 8 }, (_, i) => (
          <group key={i}>
            <SetPiece build={slice} />
          </group>
        ))}
      </group>
    </group>
  )
}
export function Feast({ run }: StageProps) {
  const beat = run.view.beat === 'cake'
  const guests = useRef<T.Group>(null)
  const chimes = useRef(0)
  useFrame(() => {
    const reduced = run.view.settings.reduced
    const time = reduced ? 0 : run.t
    const t = beat && !reduced ? run.beatTime : 0
    const filled = Math.min(8, Math.floor((t - 4.51) / 0.075) + 1)
    if (filled > chimes.current) {
      chimes.current = filled
      run.music.tone(
        [392, 440, 523, 587, 659, 784, 880, 1046][filled - 1],
        0.058,
        0.48,
      )
    }
    guests.current!.children.forEach((seat, i) => {
      const torso = seat.getObjectByName(joints.upper)!
      const head = torso.children.at(-1)!
      const reach = ease(t, 1.48, 2.58) - ease(t, 3.73, 4.86)
      const pulse = 2.35 * time + 1.81 * i
      torso.rotation.x = 0.032 * Math.sin(pulse) + 0.157 * reach
      head.rotation.x =
        0.08 +
        0.091 * Math.sin(pulse) -
        0.46 * ease(t, 4.17 + i * 0.13, 5.33 + i * 0.13)
      head.rotation.z = 0.107 * Math.sin(1.4 * pulse)
    })
  })
  return (
    <group position={[5.31, 0.021, 1.51]}>
      <group position-y={0.034}>
        <PartyFloor layout={terrace} />
      </group>
      <SetPiece build={spread} />
      <Shade r={2.23} d={2.08} />
      <Cut run={run} />
      <TeaTray position={[2.97, 0, 0.446]} scale={1.43} />
      <group ref={guests}>
        {[1, 2, 6, 7].map((i) => (
          <group
            key={i}
            position={[
              Math.sin((tau * i) / 8) * 2.469,
              0.238,
              Math.cos((tau * i) / 8) * 2.469,
            ]}
            rotation-y={Math.PI + (tau * i) / 8}
          >
            <Weaver
              color={lanterns[i % 4]}
              variant={i}
              pose="sit"
              scale={1.59}
            />
          </group>
        ))}
      </group>
      {run.view.save.doors[7] && (
        <group position={[-1.692, 0.152, -1.584]} rotation-y={0.642}>
          <Shade r={0.59} />
          <Figurine build={costumeGeometry} scale={1.14} />
        </group>
      )}
      {beat && (
        <>
          <group position={[-0.62, 0.13, -1.83]} rotation-y={0.4} scale={1.08}>
            <Traveller run={run} />
          </group>
          <group position={[0.62, 0.13, -1.83]} rotation-y={-0.4} scale={1.08}>
            <Traveller run={run} other />
          </group>
        </>
      )}
      <pointLight
        color="#ffd282"
        position={[0.51, 3.99, 1.14]}
        intensity={9.24}
        distance={6.6}
      />
    </group>
  )
}
