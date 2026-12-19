import { useMemo, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { train } from '@/cameos/harbor/rail'
import { freighter } from '@/cameos/harbor/freighter'
import { Practicals } from '@/three/props/practicals'
import { lighthouse } from '@/travel/river/landmarks'
import { silkmoth } from '@/travel/river/moth'
import { tug } from '@/travel/river/boat'
import { lantern, banner } from '@/travel/river/buildings'
import {
  type Model,
  gold,
  half,
  ink,
  ivory,
  mint,
  pine,
  red,
  wood,
  random,
} from '@/three/clay/shaded/model'
import { has, number } from '../story/types'
import {
  Dust,
  Halo,
  SetPiece,
  Shade,
  ease,
  finishClay,
  release,
  up,
  type StageProps,
} from './craft'
import { cable } from './ground'
import { registry, crate, local, skyTown } from './shops'
import { Ginger } from './cast'
import { LakeWater } from './lake-water'

function pier(m: Model) {
  const rnd = random(102)
  for (let j = -16; j <= 16; j++) {
    const z = j * 0.397
    let x = -11.5
    while (x < 11.49) {
      const w = Math.min(3.2 + rnd() * 4.6, 11.51 - x)
      m.box(
        ['#855454', '#805254', '#a05a44', '#8f5951', '#ad6a53'][
          Math.floor(rnd() * 5)
        ],
        [x + w / 2, -0.156, z],
        [w - 0.012, 0.31, 0.392],
        undefined,
        0.12,
      )
      for (const side of [-1, 1])
        m.drum(
          '#553732',
          [x + w / 2 + side * (w * 0.5 - 0.185), 0.003, z],
          0.032,
          0.021,
          undefined,
          0.41,
          0.032,
          7,
        )
      x += w
    }
  }
  for (const s of [-1, 1]) {
    m.box(ink, [0, -0.33, 6.58 * s], [23.15, 0.48, 0.22])
    for (let j = -5; j <= 5; j++) {
      const x = j * 2.23,
        z = 6.645 * s
      m.drum('#63353a', [x, -0.3, z], 0.209, 1.7)
      for (const y of [0.12, 0.28, 0.35])
        m.ring('#e39e60', [x, y, z], 0.207, up)
      if (j % 2 === 1) lantern(m, [x, 0.919, z], 0.84)
    }
    for (let j = 0; j < 7; j++) {
      m.drum(wood, [s * 11.54, 0.071, -5.6 + j * 1.9], 0.14, 0.98)
      m.ring(gold, [s * 11.54, 0.41, -5.6 + j * 1.9], 0.131, up)
    }
  }
  m.box('#d7763d', [5.38, 0.94, 3.56], [1.07, 1.88, 0.81])
  m.box(ink, [5.38, 1.9, 3.56], [1.31, 0.197, 0.95])
  m.box(ink, [5.38, 1.05, 3.974], [0.928, 1.13, 0.041])
  for (const d of [-1, 1])
    m.rod(
      d === 1 ? mint : red,
      [5.38 + d * 0.26, 0.56, 4.06],
      [5.38 - d * 0.26, 1.38, 4.06],
      0.048,
    )
  m.drum(ivory, [5.38, 2.3, 3.56], 0.41, 0.16, up)
  m.ring(ink, [5.38, 2.3, 3.644], 0.401)
  m.rod(ink, [5.38, 2.3, 3.649], [5.54, 2.46, 3.649], 0.033)
  m.rod(ink, [5.38, 2.3, 3.649], [5.36, 2.64, 3.649], 0.022)
  const x = 9.04,
    z = -2.05
  m.box(ink, [x, 0.26, z], [2.3, 0.54, 1.84])
  m.drum(gold, [x, 0.76, z], 0.85, 0.52)
  m.box(pine, [x, 1.446, z], [1.63, 1.07, 1.64])
  m.box('#ffbf67', [x, 1.59, z], [1.69, 0.55, 1.69], undefined, 2)
  for (const d of [-1, 1]) {
    m.rod('#e87133', [x + d * 0.71, 1.91, z], [x, 5.7, z], 0.137)
    m.rod('#e87133', [x, 5.51, z], [x, 4.22, z + d * 5.31], 0.13)
  }
  m.rod(ink, [x, 4.18, z + 5.3], [x, 4.18, z - 5.3], 0.157)
  for (let i = -5; i < 5; i++)
    m.rod(
      '#e26c32',
      [x, 4.21, z + i],
      [x, 4.21 + 0.26 * (5 - Math.abs(i + 1)), z + i + 1],
      0.055,
    )
  m.rod(ink, [x, 4.17, z - 5], [x, 1.48, z - 5], 0.042)
  m.ring(gold, [x, 1.31, z - 5], 0.231)
  m.bulb([x, 5.75, z], 0.11, 1.73, '#ff7a32')
  banner(m, [6.57, 0, -5.17], 2.46, red)
  local(m, [5.67, 0, -5.64], 1.1, pine)
  for (let j = 0; j < 3; j++) {
    crate(m, [9.75, 0, 3.3 + j * 1.01], 1)
    crate(m, [-10.33, 0, 1.34 + j * 1.01], 1)
  }
  crate(m, [8.43, 0, 1.16], 1.09)
  m.box(ivory, [8.43, 1.114, 1.16], [0.813, 0.071, 0.523], [0, 0.22, 0])
  m.drum(red, [8.43, 1.172, 1.16], 0.125, 0.08)
  m.drum(red, [-10.05, 0.47, -0.87], 0.46, 0.93, undefined, 0.15, 0.27)
  m.ring(ivory, [-10.05, 0.47, -0.87], 0.371, up, true)
  m.bulb([-10.05, 1.01, -0.87], 0.115, 0.98)
  m.box(wood, [1.63, 1.48, -3.18], [4.237, 2.96, 0.402])
  for (let j = 0; j < 4; j++)
    m.box('#e6c19a', [1.63, 0.415 + j * 0.674, -2.94], [4.08, 0.655, 0.16])
  cable(m, [9, 5.5, -2.1], [-0.85, 5.19, -3.89], 11, 1.22)
}
function beacon(m: Model) {
  lighthouse(m, true)
}
function Freight({ run }: StageProps) {
  const rail = useMemo(() => train(true), [])
  const ship = useMemo(() => freighter(0), [])
  const coach = useRef<T.Group>(null),
    boat = useRef<T.Group>(null)
  useFrame(() => {
    if (!boat.current || !coach.current) return
    const t = run.view.settings.reduced ? 0 : run.t
    boat.current.position.y = 0.72 + 0.086 * Math.sin(t * 1.64)
    boat.current.rotation.x = -0.04 + Math.sin(t) * 0.052
    coach.current.rotation.x =
      number(run.view.save, 'repaired') > 1 ? -0.085 : 0.37
  })
  return (
    <>
      <group
        ref={coach}
        position={[-4.23, -0.16, -5.76]}
        rotation-z={0.117}
        scale={3.5}
      >
        <mesh castShadow>
          <bufferGeometry {...rail.shell} />
          <meshBasicMaterial vertexColors />
        </mesh>
        <Practicals lights={rail.lights} />
      </group>
      <group
        ref={boat}
        position={[5.19, 0.72, -9.84]}
        rotation-y={-1.2}
        scale={5.25}
      >
        <group position-z={-2.01}>
          <mesh castShadow>
            <bufferGeometry {...ship.hull} />
            <meshBasicMaterial vertexColors />
          </mesh>
          <Practicals lights={ship.lights} />
        </group>
      </group>
    </>
  )
}
function Interference({ run }: StageProps) {
  const moth = useMemo(() => silkmoth(finishClay), [])
  const u = useMemo(() => ({ both: { value: 1 }, level: { value: 0 } }), [])
  const sweep = useRef<T.Group>(null),
    wall = useRef<T.ShaderMaterial>(null)
  useEffect(() => () => release(moth.root), [moth])
  useFrame(() => {
    const { save, settings, beat } = run.view
    const t = settings.reduced ? 0 : run.t
    moth.fold(0.16 + 0.176 * (1 + Math.cos(t * 7)))
    if (sweep.current)
      sweep.current.rotation.y = has(save, 'turn')
        ? beat === 'beacon' && !settings.reduced
          ? -2.62 + run.beatTime * 1.11
          : t * 0.72
        : 0.41
    if (wall.current) {
      const u = wall.current.uniforms
      u.level.value = number(save, 'repaired') === 3 ? 1 : 0.18
      u.both.value =
        beat === 'stripe' && !settings.reduced
          ? 1 - ease(run.beatTime, 1.3, 2.09)
          : save.flame
            ? 1
            : 0
    }
  })
  return (
    <>
      <group position={[1.63, 1.57, -2.74]} scale={0.6}>
        <primitive object={moth.root} />
      </group>
      <mesh position={[1.63, 1.52, -2.845]}>
        <planeGeometry args={[4.05, 2.64]} />
        <shaderMaterial
          uniforms={u}
          ref={wall}
          transparent
          depthWrite={false}
          vertexShader={`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`varying vec2 p;uniform float both,level; void main(){
          float k=1.+both*both+2.*both*cos(31.416*p.x);
          vec3 c=vec3(.06,.03,.13)+vec3(.942,.697,.32)*sqrt(max(k,0.)*.72);
          gl_FragColor=vec4(c,level*(.78+.14*smoothstep(0.,.1,fract(4.*p.y))));
        }`}
        />
      </mesh>
      <group ref={sweep} position={[-0.88, 4.69, -3.93]}>
        <Halo at={[0, 0, 0]} size={3.6} color="#ffc755" />
        <mesh position-z={6.2} rotation-x={-half}>
          <coneGeometry args={[1.37, 12.1, 32, 1, true]} />
          <meshBasicMaterial
            transparent
            opacity={0.13}
            blending={T.AdditiveBlending}
            depthWrite={false}
            color="#ffe79a"
          />
        </mesh>
      </group>
    </>
  )
}

export function Port({ run, low }: StageProps & { low: boolean }) {
  return (
    <>
      <LakeWater run={run} low={low} />
      <SetPiece build={pier} />
      <SetPiece
        build={registry}
        position={[-8.07, -0.59, 2.32]}
        rotation-y={0.67}
      />
      <SetPiece build={skyTown} position={[1.4, -0.94, -13.8]} scale={1.18} />
      <SetPiece build={beacon} position={[-1.45, -0.72, -3.45]} scale={1.24} />
      <SetPiece
        build={tug}
        position={[-14, -0.61, -4]}
        rotation-y={0.42}
        scale={1.55}
      />
      <Shade x={-8.05} z={2.49} r={3.1} d={2.36} />
      <Shade x={-0.94} z={-3.63} r={2.36} d={1.75} />
      <Shade x={5.38} z={3.56} r={1.07} />
      <Freight run={run} />
      <Interference run={run} />
      {!has(run.view.save, 'cat') && (
        <group position={[-2.56, 0, -2.82]} scale={0.76}>
          <Ginger run={run} />
        </group>
      )}
      <Dust run={run} color="#f9d59c" />
    </>
  )
}
