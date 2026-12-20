import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { hullGeometry } from '@/cameos/lamplighters/models'
import { Flowers, LakeWater } from '../stage/lake-water'
import { Rock, hearth, ledge, reeds } from '../stage/shore'
import { Drift, Figurine, SetPiece } from '../stage/craft'
import { Guests } from '../stage/meeting'
import { Traveller } from '../stage/cast'
import { Penumbra } from './penumbra'
import { Waterline } from './waterline'
import { Motes, Plume } from './effects'
import { ease, move, arc, mix, see, type Cue, type Take, type V } from './take'

const fireBed = [
  [0, -6.9],
  [-6, -2.74],
  [5.38, 3.2],
  [6.36, -2.63],
  [-4.55, 2.84],
  [-3.21, -4.36],
  [3.4, -3.84],
  [-1.81, 4.05],
  [1.76, 3.98],
]
const closeRing = [
  [-2.129, 3.624],
  [-3.507, 1.176],
  [-3.456, -1.662],
  [-2.188, -4.208],
  [0.019, -5.68],
  [2.688, -4.1],
  [3.714, -1.713],
  [3.433, 1.269],
  [0.791, 4.31],
]
const candles = Array.from({ length: 9 }, (_, i) => [
  (i - 4) * 2.13,
  3.82 - 0.255 * (i - 4) ** 2,
])
const crossing = [[-1.09, -0.85], [1.18, -0.69], ...fireBed.slice(2)]
function power(t: Take, i: number, reflection: boolean) {
  const { s, id } = t
  const time = s + (reflection ? 0.57 : 0)
  if (id === 'step') return 0
  if (id === 'lotus') return i ? 1 : 1 - ease(time, 0.88, 1.06)
  if (id === 'rise') {
    const flash = 0.35 + i * 0.125
    const u = s - flash
    return ease(u, -0.028, 0.048) * (1 + 0.53 * Math.exp(-Math.max(0, u) * 7))
  }
  if (id === 'fall')
    return i === 8 ? 1 : 1 - ease(time, 0.68 + 0.096 * i, 0.77 + 0.096 * i)
  if (id === 'loss') {
    if (i === 0) return 0
    return i > 2
      ? 1
      : 1 - ease(time, i === 1 ? 0.79 : 1.44, i === 1 ? 0.9 : 1.58)
  }
  if (id === 'four') {
    if (i < 3) return 0
    return i > 4
      ? 1
      : 1 - ease(time, i === 3 ? 0.69 : 0.85, i === 3 ? 0.76 : 0.94)
  }
  if (id === 'one') {
    if (i < 5) return 0
    return i > 7
      ? 1
      : 1 - ease(time, 0.62 + 0.13 * (i - 5), 0.71 + 0.13 * (i - 5))
  }
  return i < 3 ? 0 : 1
}

export function lakeCamera(t: Take) {
  const { id, dolly: k, s, run } = t
  run.since = 40
  t.grade({
    exposure: 0.47,
    glow: 0.87,
    sat: 1.18,
    warmth: -0.19,
    vignette: 0.78,
  })
  if (id === 'lotus') {
    t.look(
      move(
        see([-0.34, 0.66, -2.48], [0.0, -0.37, -6.9], 35, 16, 4.27),
        see([0.21, 0.45, -2.93], [0, -0.37, -6.9], 34, 13, 3.99),
        k,
      ),
    )
    return
  }
  if (id === 'loss') {
    t.look(
      move(
        see([-1.37, -0.26, 9.28], [-0.19, 0.59, 0.71], 35, 6, 9.5),
        see([1.36, 3.36, 12.75], [0, 0.5, 0], 35, 4),
        k,
      ),
    )
    return
  }
  if (id === 'fall') {
    t.look(
      move(
        see([-1.59, 8.112, 12.2], [0.12, -0.161, 0.722], 37.18, 4, 0, 0.084),
        see([0.815, 10.04, 11.46], [0, -0.273, 0.393], 37.68, 5, 0, -0.039),
        k,
      ),
    )
    return
  }
  if (id === 'four' || id === 'one') {
    const distant = id === 'one'
    t.look(
      distant
        ? move(
            see([-2.04, 9.25, 15.9], [0.2, -0.29, 0], 35, 4, 0.0, 0.056),
            see([-1.58, 10.57, 17.28], [0.17, -0.26, 0], 35, 4, 0, 0.028),
            k,
          )
        : move(
            see([4.61, 5.22, 13.8], [-0.09, -0.03, 0], 37.5, 6, 0, -0.089),
            see([3.18, 6.71, 14.91], [0.13, -0.19, 0], 36.8, 5, 0, -0.018),
            k,
          ),
    )
    return
  }
  if (id === 'rise') {
    const go = 1 - (1 - k) ** 1.62
    const focus = arc(
      [-7.92, -0.32, 0.09],
      [0.06, 0.94, 1.78],
      1 - (1 - k) ** 3.2,
    )
    const from: V = [
      mix(-5.9, 0.02, 1 - (1 - k) ** 3.14),
      mix(0.06, 3.5, go),
      mix(4.95, 15.53, go),
    ]
    t.look(see(from, focus, 37.5 + 3.5 * go, 12 - 9 * go, 0, -0.038 * (1 - go)))
    t.grade({
      exposure: 0.19 + 0.32 * ease(s, 0.23, 1.63),
      warmth: -0.22 + 0.63 * ease(s, 0.44, 1.94),
      glow: 2.12,
      gain: 0.24 + 0.76 * ease(s, 0, 0.57),
    })
    run.since = 40 - 2.27 * ease(s, 0.96, 2.59)
    return
  }
  if (id === 'step') {
    run.t = 3.78 + 1.47 * ease(s, 0, 1.32)
    t.look(
      move(
        see([0.039, 0.032, 1.45], [-0.16, -0.265, 0], 34, 11, 1.47, -0.083),
        see([0.187, 0.058, 1.56], [0.051, -0.328, 0], 32, 12, 1.52, 0.007),
        k,
      ),
    )
    t.grade({ warmth: -0.62, exposure: 0.39, glow: 0.86 })
    return
  }
  if (id === 'wick') {
    run.beatTime = s < 3 ? 1.41 + s * 0.97 : 4.46 + (s - 3) * 2.7
    t.look(
      move(
        see([0.315, 0.874, 1.864], [0.092, 0.637, 0.1], 28, 35, 1.574, 0.021),
        see([-0.169, 0.787, 1.83], [-0.024, 0.67, 0.17], 26, 32, 1.536, -0.033),
        k,
        ease(s, 0.49, 1.23),
      ),
    )
    t.grade({
      exposure: 0.94 - 0.72 * ease(s, 0.56, 0.7) + 0.72 * ease(s, 2.97, 3.054),
      glow: 1.12,
      vignette: 0.89,
      warmth: -0.12,
      flare: [0.51, 0.495, 1.6 * ease(s, 2.998, 3.09)],
    })
    return
  }
  if (id === 'cloak') {
    const up = ease(s, 0.3, 2.03)
    const past = ease(s, 2.16, 3.28)
    const aim: V = [
      0.636 - 0.787 * up - 0.53 * past,
      0.81 + 0.796 * up - 0.227 * past,
      0.413 - 0.28 * up + 1.28 * past,
    ]
    const from = arc(
      [1.34, 0.866, 1.36],
      [-0.867, 1.25, 1.83],
      ease(s, 0, 2.16),
    )
    t.look(see(from, aim, 31 + up * 2.78, 27, 0, 0.052 - 0.138 * up))
    t.grade({
      exposure: 0.74,
      glow: 0.53,
      gain: 1 - 0.94 * ease(s, 2.82, 2.981),
    })
    run.hero.walking = s > 1.29
    run.hero.stride = (s - 1.29) * 4.44
  }
}

function Cloak({ take: t }: Cue) {
  const actor = useRef<T.Group>(null)
  const head = new T.Vector3()
  useFrame(() => {
    const k = ease(t.s, 0.23, 2.035)
    const go = ease(t.s, 1.3, 3.62)
    const actor3d = actor.current!
    actor3d.position.set(0.096 - 1.01 * go, -0.027, -0.14 + 1.9 * go)
    actor3d.traverse((o) => {
      if (o instanceof T.PointLight) o.intensity = 1.45
    })
    actor.current!.rotation.y = 0.46 - 1.03 * k
  })
  useFrame(({ camera }) => {
    actor.current!.getObjectByName('Head')!.getWorldPosition(head)
    const z = -head.applyMatrix4(camera.matrixWorldInverse).z
    t.look({
      ...t.lens,
      focus: mix(
        t.lens.focus,
        Math.max(0.135, z - 0.094),
        ease(t.s, 0.73, 1.61),
      ),
      iris: 19 - 13 * ease(t.s, 1.92, 2.86),
    })
  }, 4)
  return (
    <>
      <group ref={actor}>
        <Traveller run={t.run} />
      </group>
      <pointLight
        position={[-0.26, 2.44, -0.72]}
        color="#669cff"
        distance={3.9}
        intensity={6.21}
      />
      <Motes
        take={t}
        at={[-0.61, 1, 0]}
        spread={[0.83, 1.1, 0.68]}
        size={0.0046}
        density={122}
        power={1.3}
      />
    </>
  )
}
function Candle({ take: t }: Cue) {
  const shadow = useRef<T.PointLight>(null)
  useFrame(() => {
    const k = ease(t.s, 0.56, 0.72) - ease(t.s, 2.91, 3)
    shadow.current!.intensity = 0.3 - 0.266 * k
  })
  return (
    <group position={[0, 0.011, 0]}>
      <Drift run={t.run} strength={0.022}>
        <Figurine build={hullGeometry} />
        <Guests run={t.run} />
        <pointLight
          ref={shadow}
          color="#ff8516"
          position={[0, 0.76, 0.498]}
          distance={0.92}
        />
        <Plume take={t} at={[0.013, 0.665, 0.265]} size={0.57} start={0.55} />
      </Drift>
    </group>
  )
}
export function Lake({ take: t }: Cue) {
  const { id, run } = t
  const layout =
    id === 'step'
      ? crossing
      : id === 'rise'
        ? candles
        : id === 'fall'
          ? closeRing
          : fireBed
  const fire = (i: number, r: boolean) => power(t, i, r)
  return (
    <>
      {id === 'rise' &&
        candles.map(([x, z], i) => (
          <Motes
            key={i}
            take={t}
            at={[x, 0.08, z]}
            spread={[0.32, 0.05, 0.22]}
            flow={[0.35, 1.9, 0]}
            speed={1.51}
            size={0.056}
            density={81}
            tint="#ff961d"
            power={5.8}
            start={0.35 + i * 0.125}
            span={2.51}
            gravity={0.51}
          />
        ))}
      {id === 'rise' && (
        <>
          <Penumbra take={t} />
          <Motes
            take={t}
            at={[0.06, 0.452, 1.81]}
            spread={[8.671, 0.618, 1.32]}
            span={3.358}
            size={0.03}
            flow={[-0.797, 1.09, 0.27]}
            speed={0.788}
            tint="#ffbc4f"
            power={4.621}
            start={1.13}
            wind={-0.11}
            gravity={0.13}
            density={509}
            seed={838}
          />
        </>
      )}
      <LakeWater run={run} low={false} resolution={2} />
      <group position-y={-0.055}>
        <Flowers run={run} wide layout={layout} brightness={fire} />
      </group>
      {id === 'lotus' && (
        <Plume take={t} at={[0.02, -0.02, -6.9]} size={1.71} start={0.994} />
      )}
      {id === 'step' ? (
        <Waterline take={t} />
      ) : id === 'cloak' ? (
        <Cloak take={t} />
      ) : id === 'wick' ? (
        <Candle take={t} />
      ) : id !== 'lotus' ? (
        <>
          <Rock />
          <SetPiece build={ledge} />
          <SetPiece build={reeds} />
          <SetPiece
            build={hearth}
            position={[-0.91, 0.47, 0.57]}
            scale={0.57}
          />
          <group position={[0.12, 0.298, 0.76]} rotation-y={-1.16} scale={1.43}>
            <Traveller run={run} seated />
          </group>
          <pointLight
            position={[-1.13, 1.18, 2.109]}
            color={id === 'rise' || id === 'loss' ? '#ffa141' : '#85baff'}
            intensity={18.38}
            distance={4.299}
          />
          <pointLight
            position={[0.93, 2.311, -0.674]}
            color="#4b9cff"
            intensity={24.15}
            distance={5.678}
          />
        </>
      ) : null}
      {id !== 'step' && (
        <Motes
          take={t}
          spread={[12, 3.86, 8]}
          density={460}
          size={0.018}
          flow={[0.13, 0.163, 0.08]}
          span={8}
          speed={0.14}
          wind={0.009}
          power={0.45}
          tint="#ffe8b1"
        />
      )}
    </>
  )
}
