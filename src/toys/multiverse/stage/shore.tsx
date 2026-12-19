'use client'

import { useMemo, useRef } from 'react'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { rockModel } from '@/lib/models'
import { Origami } from '@/cameos/boat/skiff'
import { hullGeometry, pipGeometry } from '@/cameos/lamplighters/models'
import { whaleGeometry } from '@/cameos/whale/folk'
import {
  random,
  type Model,
  type XYZ,
  gold,
  ink,
  half,
} from '@/three/clay/shaded/model'
import { has, owns } from '../story/types'
import {
  Drift,
  Dust,
  ease,
  Figurine,
  Fire,
  Halo,
  SetPiece,
  Shade,
  tau,
  up,
  useModel,
  type StageProps,
} from './craft'
import { Lantern, Traveller, Wick } from './cast'
import { Home } from './home'
import { Jar } from './wall'
import { Tally } from './tally'
import { patina } from './ground'
import { Flowers, LakeWater } from './lake-water'

function hearth(m: Model) {
  const rnd = random(85)
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14,
      r = 0.51 + 0.12 * rnd()
    m.oval(
      ['#5f4454', '#674f4e', '#503741'][i % 3],
      [r * Math.cos(a), 0.083, r * Math.sin(a)],
      [0.16 + rnd() * 0.14, 0.12 + 0.08 * rnd(), 0.15],
      [0.1, -a, 0.13],
    )
  }
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4
    m.rod(
      i % 2 ? '#49202b' : '#ad4221',
      [0.53 * Math.sin(a), 0.08, 0.53 * Math.cos(a)],
      [-0.17 * Math.sin(a), 0.61 * rnd() + 0.14, -0.12 * Math.cos(a)],
      0.08,
    )
    m.oval(
      '#fc6b10',
      [0.24 * Math.sin(a), 0.13, 0.24 * Math.cos(a)],
      [0.082, 0.075, 0.14],
      undefined,
      2,
    )
  }
}
function WatchFire({ run }: StageProps) {
  const ref = useRef<T.PointLight>(null)
  const low =
    run.view.save.chapter === 10 &&
    (run.view.mode === 'play' || run.view.save.ending === 'wall')
  useFrame(() => {
    const t = run.view.settings.reduced ? 0 : run.t
    if (ref.current)
      ref.current.intensity =
        (low ? 3 : 14) + Math.sin(t * 9) * 0.87 + Math.sin(t * 14) * 0.51
  })
  return (
    <>
      <SetPiece build={hearth} />
      <Fire at={[0, 0.1, 0]} size={low ? 0.49 : 1.12} run={run} />
      <pointLight
        ref={ref}
        position={[0, 0.82, 0]}
        distance={7}
        color="#ff7826"
      />
      <Shade r={1.28} />
      <Dust run={run} count={52} span={1.42} high={2.14} />
    </>
  )
}
function reed(
  m: Model,
  rnd: () => number,
  x: number,
  z: number,
  height: number,
) {
  for (let i = 0; i < 8; i++) {
    const a = rnd() * tau,
      h = height * (0.43 + 0.72 * rnd()),
      dx = Math.cos(a),
      dz = Math.sin(a)
    const from: XYZ = [x + dx * 0.096, -0.23, z + dz * 0.096]
    const to: XYZ = [x + dx * h * 0.43, h - 0.17, z + dz * h * 0.39]
    const leaf = new T.ConeGeometry(0.066, 1, 4)
    m.put(
      leaf,
      ['#514043', '#a5572d', '#745032', '#525338'][i % 4],
      [(from[0] + to[0]) * 0.5, h * 0.5 - 0.18, (from[2] + to[2]) * 0.5],
      [0.84, h * 1.2, 0.4],
      [dz * 0.4, 0.04, -dx * 0.45],
    )
    if (i === 2) {
      m.rod('#835131', from, to, 0.017)
      m.oval('#c78340', to, [0.04, 0.158, 0.04], [dz * 0.42, 0, -dx * 0.4])
    }
  }
}
function island(m: Model) {
  const rnd = random(1674)

  for (let i = 0; i < 76; i++) {
    const a = (i * tau) / 76,
      x = 6.32 * Math.cos(a),
      z = 4.94 * Math.sin(a)
    m.box(
      ['#625268', '#7d6e76', '#726067', '#837477'][i % 4],
      [x, -0.38 + rnd() * 0.07, z],
      [0.78, 0.67 + rnd() * 0.2, 0.88],
      [rnd() * 0.26, -a, rnd() * 0.21],
    )
    if (i % 3 !== 0) reed(m, rnd, x * 1.07, z * 1.08, 0.36 + rnd() * 0.77)
    if (i % 3 === 0)
      m.oval('#5d5845', [x * 0.98, 0.035, z * 0.98], [0.4, 0.11, 0.37])
  }
  for (let i = 0; i < 225; i++) {
    const a = rnd() * tau,
      r = (0.4 + 0.63 * rnd()) ** 0.81,
      x = 6.2 * r * Math.cos(a),
      z = 4.88 * r * Math.sin(a)
    if (rnd() < 0.46)
      m.oval(
        ['#d68737', '#d8b04b', '#ab432c', '#814030'][i % 4],
        [x, 0.021, z],
        [0.052, 0.012, 0.113],
        [0.08, a * 3, 0.19],
      )
    else
      m.oval(
        ['#948094', '#574450', '#ac8e7a'][i % 3],
        [x, 0.006, z],
        [0.105 * rnd(), 0.019, 0.087],
        [0.02, a, 0.02],
      )
  }
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9
    const x = 2.64 * Math.cos(a),
      z = 2.64 * Math.sin(a)
    m.ring('#b58859', [x, 0.008, z], 0.117, up)
    for (const s of [-1, 1])
      m.oval(
        '#b5865e',
        [
          x + Math.cos(a + s * 0.26) * 0.24,
          0.009,
          z + Math.sin(a + s * 0.26) * 0.24,
        ],
        [0.19, 0.009, 0.031],
        [0, -a - s * 0.43, 0],
      )
  }
  for (let i = 0; i < 53; i++) {
    const a = (i * tau) / 53,
      b = a + (tau / 53) * 0.91
    m.rod(
      '#b29678',
      [Math.cos(a) * 2.64, 0.002, Math.sin(a) * 2.64],
      [Math.cos(b) * 2.64, 0.002, Math.sin(b) * 2.64],
      0.012,
    )
  }
  for (const s of [-1, 1]) {
    const x = -3.6 + s * 0.139
    m.oval('#ad6338', [x, 0.064, 2.58], [0.12, 0.056, 0.245], [0, 0.097 * s, 0])
    m.rod('#42262d', [x - 0.098, 0.059, 2.51], [x, 0.159, 2.6], 0.024)
    m.rod('#42262d', [x + 0.098, 0.059, 2.51], [x, 0.159, 2.6], 0.024)
  }
}
function bough(m: Model) {
  const bark = '#553236'
  const branches: XYZ[][] = [
    [
      [0, 0, 0],
      [0.32, 1.13, -0.07],
      [0, 2.03, 0.15],
      [0.12, 3.25, 0],
      [0.7, 4.18, 0.03],
      [1.6, 4.56, -0.1],
    ],
    [
      [0.14, 2.5, 0],
      [-0.74, 3.15, 0.26],
      [-1.64, 3.23, 0.24],
      [-2.66, 3.52, 0.5],
    ],
    [
      [0.22, 1.52, 0.08],
      [1.21, 2.61, 0.54],
      [1.78, 3.35, 0.87],
      [2.72, 3.41, 0.39],
    ],
    [
      [0.14, 3.3, 0.05],
      [-0.62, 4, -0.48],
      [-0.98, 4.63, -1.18],
    ],
    [
      [0.74, 4.04, 0.05],
      [1.96, 4.09, -0.53],
      [2.26, 4.49, -1.23],
    ],
  ]
  const rnd = random(46)
  for (const [i, pts] of branches.entries()) {
    for (let j = 1; j < pts.length; j++) {
      const r = (i === 0 ? 0.295 : 0.148) * (1 - j / (pts.length + 0.3))
      m.rod(bark, pts[j - 1], pts[j], r)
      m.oval(bark, pts[j], [r * 1.06, r * 1.1, r * 1.06])
      if (j < pts.length - 2) continue
      const [x, y, z] = pts[j]
      for (let k = 0; k < 11; k++) {
        const dx = rnd() * 1.42 - 0.71,
          dz = rnd() * 1.32 - 0.66
        m.rod(bark, [x, y, z], [x + dx, y + 0.29, z + dz], 0.022)
        for (let l = 0; l < 5; l++)
          m.oval(
            ['#a82518', '#cd4420', '#de6b1e', '#a63213', '#e89729'][l],
            [
              x + dx + (rnd() - 0.5) * 0.62,
              y + 0.19 + 0.52 * rnd(),
              z + dz + rnd() * 0.49,
            ],
            [0.22, 0.061, 0.16],
            [rnd() * 0.54, dx, rnd() * 0.86 - 0.5],
          )
      }
    }
  }
  m.rod('#43252c', [-1.56, 3.165, 0.24], [-1.56, 2.08, 0.24], 0.014)
  for (let i = 0; i < 7; i++)
    m.rod(
      bark,
      [0.12, 0.6, 0],
      [Math.sin(i) * 1.04, 0.034, Math.cos(i) * 1.04],
      0.116,
    )
}
function grove(m: Model) {
  const rnd = random(697)
  for (let i = 0; i < 68; i++) {
    const a = i * 2.4,
      r = 15 + 18 * rnd()
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r
    if (Math.abs(x) < 8 && z < 0) continue
    const h = 2.2 + rnd() * 6
    m.oval('#4d3848', [x, -0.6, z], [2.5, 1 + rnd() * 0.86, 2.5])
    m.drum('#362332', [x, h * 0.42, z], 0.12, h)
    for (let j = 0; j < 4; j++)
      m.drum(
        ['#352a3a', '#483041', '#473441', '#543846'][i % 4],
        [x, h * (0.51 + j * 0.164), z],
        h * (0.268 - j * 0.042),
        h * 0.45,
        undefined,
        0.02,
        0,
        9,
      )
    if (i % 5 === 0) m.bulb([x - 0.39, 1.43, z + 0.77], 0.085, 1.04)
  }
}
const granite = patina('stone')
function Rock({ play = false }: { play?: boolean }) {
  const source = useModel(rockModel)
  const geometry = useMemo(() => {
    let g = new T.BufferGeometry()
    source.scene.traverse((o) => {
      if (o instanceof T.Mesh) g = o.geometry
    })
    return g
  }, [source])
  return (
    <mesh
      geometry={geometry}
      scale={play ? [1.7, 1.83, 1.26] : [1.42, 1.47, 1.16]}
      rotation-y={-0.73}
      position-y={play ? 0.44 : 0.075}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={play ? '#978393' : '#766880'}
        roughness={0.87}
        onBeforeCompile={granite}
      />
    </mesh>
  )
}
function reeds(m: Model) {
  const rnd = random(897)
  for (let i = 0; i < 31; i++) {
    const a = (tau * i) / 31,
      x = 1.37 * Math.cos(a),
      z = 1.17 * Math.sin(a)
    m.oval(
      i % 2 ? '#534151' : '#6e5051',
      [x, -0.37, z],
      [0.34, 0.16 + rnd() * 0.25, 0.37],
    )
    if (i % 3 === 0) reed(m, rnd, x * 1.1, z * 1.14, 0.22 + rnd() * 0.32)
  }
}
function Pilgrim({ run }: StageProps) {
  const walker = useRef<T.Group>(null),
    shadow = useRef<T.Group>(null)
  const whale = useMemo(() => whaleGeometry(), [])
  useFrame(() => {
    const k = ease(run.since, 64, 76)
    if (walker.current)
      walker.current.position.x = run.view.settings.reduced ? 0 : -2.1 + 4.2 * k
    if (shadow.current)
      shadow.current.position.x = run.view.settings.reduced ? 0 : 3.5 - 7 * k
  })
  return (
    <>
      <group
        ref={walker}
        position={[0, -0.45, 0]}
        rotation-y={1.06}
        scale={1.64}
      >
        <Traveller run={run} other stride={5.4} />
      </group>
      <group
        ref={shadow}
        position={[0, -0.438, 1.5]}
        rotation={[-1.43, 0, 0.17]}
        scale={2.9}
      >
        <mesh geometry={whale} renderOrder={4}>
          <meshBasicMaterial
            color="#a2d7f2"
            transparent
            depthWrite={false}
            opacity={0.41}
            side={T.DoubleSide}
            vertexColors
          />
        </mesh>
      </group>
    </>
  )
}
function ledge(m: Model) {
  const rnd = random(551)
  m.box(
    '#736274',
    [-0.59, 0.04, 0.22],
    [1.53, 0.81, 1.36],
    [0.014, 0.19, 0.026],
    0.12,
    2,
  )
  m.box(
    '#796878',
    [0.06, 0.735, -0.075],
    [1.55, 0.48, 1.19],
    [0.05, -0.11, -0.04],
    0.14,
    2,
  )
  m.box(
    '#5c4857',
    [0.09, 0.424, -0.185],
    [1.78, 0.59, 1.22],
    [0, -0.1, 0.08],
    0.19,
    2,
  )
  for (let i = 0; i < 50; i++) {
    const x = rnd() * 1.57 - 1.31,
      z = rnd() * 0.29 + 0.62
    m.oval(
      i % 3 ? '#8f7342' : '#584531',
      [x, 0.4 + rnd() * 0.068, z],
      [0.031 + rnd() * 0.07, 0.042, 0.061],
    )
  }
}
function Camp({ run }: StageProps) {
  const { shot, mode } = run.view
  const title = mode === 'title'
  return (
    <>
      <Rock />
      <SetPiece build={reeds} />
      <SetPiece build={ledge} />
      <group position={[0.12, 0.999, 0.21]}>
        <Shade r={0.85} d={0.56} />
      </group>
      {(title || shot !== 5) && (
        <group position={[0.12, 0.298, 0.76]} rotation-y={-1.16} scale={1.43}>
          <Traveller run={run} seated />
        </group>
      )}
      <group position={[-0.91, 0.47, 0.57]} scale={0.57}>
        <WatchFire run={run} />
      </group>
      {!title && <Tally first={mode === 'end'} />}
      {shot === 5 && !title && (
        <group position={[0.593, 0.654, 0.987]} scale={1.23}>
          <Traveller run={run} />
        </group>
      )}
      {title && (
        <group position={[1.28, -0.385, 1.64]} rotation-y={-0.47} scale={1.18}>
          <Drift run={run}>
            <Origami />
          </Drift>
        </group>
      )}
    </>
  )
}
function Stone({ run }: StageProps) {
  const s = run.view.save
  return (
    <>
      <mesh position-y={-0.354} scale={[6.36, 1, 4.95]} receiveShadow>
        <cylinderGeometry args={[1, 1.05, 0.7, 74]} />
        <meshStandardMaterial color="#867790" onBeforeCompile={granite} />
      </mesh>
      <SetPiece build={island} />
      <group position={[-0.9, 0, -2.85]}>
        <Shade r={2.06} />
        <Rock play />
        <group position={[0, 0.71, 1.17]} rotation={[0, 0.04, 0]}>
          <SetPiece build={carving} />
        </group>
      </group>
      <group position={[-0.85, 0, 0.05]}>
        <WatchFire run={run} />
      </group>
      <group position={[5, 0, -1.42]}>
        <SetPiece build={bough} />
        <Shade r={1.76} />
        {!owns(s, 'Paper lantern') && (
          <group position={[-1.56, 2.14, 0.24]} scale={1.41}>
            <Lantern on={false} />
          </group>
        )}
      </group>
      <group position={[-5.52, 0, -2.16]} scale={0.74} rotation-y={2.92}>
        <SetPiece build={bough} />
      </group>
      {s.chapter === 10 && <Home run={run} />}
      {s.ending === 'wall' && <Jar run={run} />}
      {s.chapter === 0 && has(s, 'wick') && (
        <group position={[6.85, -0.4, 1.16]} scale={1.26} rotation-y={-0.88}>
          <Drift run={run}>
            <Figurine build={hullGeometry} />
            <Halo at={[-0.28, 1.31, 0]} />
            {!has(s, 'joined') ? (
              <group position={[-0.15, 0.38, 0.18]} scale={0.33}>
                <Wick run={run} />
                <Figurine build={pipGeometry} position={[1.05, 0, 0]} />
              </group>
            ) : (
              <group position={[0, 0.462, 0]} scale={0.8}>
                <Origami />
              </group>
            )}
          </Drift>
        </group>
      )}
      {s.chapter === 0 && !s.flame && (
        <group position={[1.25, -0.446, -10.7]} scale={1.49}>
          <Traveller run={run} other />
        </group>
      )}
    </>
  )
}
function carving(m: Model) {
  m.box(ink, [0, 0, 0], [1.45, 0.52, 0.09])
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.147
    for (const s of [-1, 0, 1])
      m.oval(
        gold,
        [x + s * 0.033, 0.03 - Math.abs(s) * 0.033, 0.051],
        [0.018, 0.08, 0.009],
        [0, 0, -s * 0.47],
        undefined,
      )
  }
  m.rod(gold, [-0.62, -0.098, 0.051], [0.62, -0.098, 0.051], 0.01)
  m.ring(gold, [0, 0, 0.057], 0.227, [0, 0, half])
}
export function Shore({ run, low }: StageProps & { low: boolean }) {
  const { mode, shot, save } = run.view
  const intro = mode === 'intro' || (mode === 'end' && save.ending === 'watch')
  const wide =
    mode === 'play' || mode === 'travel' || (mode === 'end' && !intro)
  return (
    <>
      <LakeWater run={run} low={low} />
      <Flowers run={run} wide={wide} />
      {(!intro || shot !== 0) && (
        <>
          {wide && <SetPiece build={grove} />}
          <Dust run={run} count={low ? 150 : 380} />
          {wide ? (
            <Stone run={run} />
          ) : shot === 6 && intro ? (
            <Pilgrim run={run} />
          ) : (
            <Camp run={run} />
          )}
        </>
      )}
    </>
  )
}
