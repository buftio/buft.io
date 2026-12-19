'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { MathUtils, type Group, type ShaderMaterial } from 'three'
import {
  honey,
  ivory,
  Miniature,
  StillLife,
} from '../../../three/clay/sculpture'
import { Pin, type PathPin } from '../../../components/paths/pin'
import { useMemory } from '../../../components/paths/memory'
import { Practicals, type Glow } from '../../../three/props/practicals'
import type { ModelProps } from './kit'
import {
  bay,
  caboose,
  eastBank,
  enginePosition,
  oranges,
  track,
  westBank,
} from './railway'

const iron = '#27344e'
const enamel = '#237f82'
const towerX = -3.18
const towerZ = -6.84
const reach = 1.14
const pier = track - reach
const bayAngle = -Math.acos((bay.z - pier) / reach)
const hoistX = bay.x - reach * Math.sin(bayAngle)

function lantern() {
  const m = new Miniature()
  m.disc(iron, [0, 0.065, 0], 0.48, 0.13, 0.509)
  for (let i = 0; i < 5; i++) {
    const r = 0.402 - 0.038 * i
    m.disc(
      i % 2 ? '#e75440' : ivory,
      [0, 0.27 + i * 0.28, 0],
      r - 0.038,
      0.28,
      r,
    )
  }
  for (let i = 0; i < 3; i++) {
    const a = 1.38 - i * 0.59
    const r = 0.349 - 0.04 * i
    m.oval(
      iron,
      [Math.sin(a) * r, 0.575 + i * 0.299, Math.cos(a) * r],
      [0.057, 0.092, 0.05],
    )
  }
  m.block(iron, [0, 0.263, 0.372], [0.17, 0.286, 0.064], 0.031)
  m.oval(honey, [0, 0.337, 0.409], [0.071, 0.079, 0.03])
  m.disc(iron, [0, 1.563, 0], 0.391, 0.116, 0.235)
  m.disc(honey, [0, 1.636, 0], 0.404, 0.049)
  m.rim(iron, [0, 1.828, 0], 0.379, 0.015)
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    const x = Math.cos(a),
      z = Math.sin(a)
    m.disc(iron, [x * 0.379, 1.738, z * 0.379], 0.014, 0.19)
    if (i % 2 === 0) m.disc(iron, [x * 0.244, 1.843, z * 0.244], 0.023, 0.406)
  }
  m.disc(iron, [0, 2.036, 0], 0.35, 0.067)
  m.disc('#ec4c35', [0, 2.186, 0], 0.076, 0.242, 0.361)
  m.oval(honey, [0, 2.331, 0], [0.067, 0.083, 0.067])
  return m.finish()
}

function jetty() {
  const m = new Miniature()
  for (const x of [westBank - 0.024, eastBank + 0.024]) {
    m.block('#405161', [x, -0.275, -9.22], [0.12, 0.51, 9.5])
    m.block('#c58251', [x, 0.02, -9.22], [0.19, 0.059, 9.5])
  }
  m.block(iron, [towerX, -0.185, towerZ], [1.46, 0.32, 1.43], 0.034)
  for (let i = -3; i <= 3; i++)
    m.block(
      i % 2 ? '#e5af71' : '#f7ca94',
      [towerX + i * 0.204, 0.016, towerZ],
      [0.194, 0.092, 1.45],
    )
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const x = towerX + 0.619 * s,
        z = towerZ + 0.612 * t
      m.disc(iron, [x, -0.109, z], 0.084, 0.586)
      m.disc(honey, [x, 0.145, z], 0.099, 0.046)
      m.oval(ivory, [x, 0.201, z], [0.061, 0.076, 0.061])
    }
  }
  m.block('#c48f57', [hoistX, -0.094, pier - 0.19], [0.925, 0.42, 1.46], 0.035)
  m.disc(iron, [hoistX, 0.227, pier], 0.236, 0.23, 0.302)
  m.disc('#f5a632', [hoistX, 0.999, pier], 0.11, 1.35, 0.16)
  for (let i = 0; i < 4; i++)
    m.disc(iron, [hoistX, 0.433 + 0.162 * i, pier], 0.161, 0.081)
  m.disc(enamel, [hoistX, 1.727, pier], 0.276, 0.25)
  m.disc(honey, [hoistX, 1.867, pier], 0.247, 0.09)
  for (let i = 0; i < 5; i++) {
    const z = -8.48 - i * 0.955
    m.disc(iron, [westBank + 0.36, -0.116, z], 0.077, 0.57)
    m.oval(honey, [westBank + 0.36, 0.205, z], [0.076, 0.085, 0.076])
  }
  return m.finish()
}

function arm() {
  const m = new Miniature()
  m.disc(iron, [0, 1.966, 0], 0.143, 0.276)
  m.block(honey, [0, 2.111, 0.371], [0.209, 0.159, 1.818], 0.022)
  m.block(enamel, [0, 2.062, -0.386], [0.43, 0.39, 0.55], 0.057)
  m.oval('#ff7540', [0, 2.27, -0.391], [0.079, 0.084, 0.08])
  for (const s of [-1, 1]) {
    m.stroke(iron, 0.019, [
      [s * 0.105, 2.186, -0.23],
      [s * 0.105, 2.366, 0.195],
      [s * 0.105, 2.194, 1.191],
    ])
    m.oval(iron, [s * 0.11, 2.137, reach], [0.027, 0.086, 0.087])
  }
  return m.finish()
}

function crate() {
  const m = new Miniature()
  m.block('#ce6841', [0, 0.085, 0], [0.928, 0.168, 0.561], 0.031)
  for (const side of [-1, 1]) {
    m.block(honey, [side * 0.441, 0.172, 0], [0.042, 0.071, 0.59])
    m.block(honey, [0, 0.178, side * 0.276], [0.935, 0.071, 0.051])
    m.block(ivory, [0, 0.084, side * 0.285], [0.206, 0.068, 0.017])
  }
  for (let i = 0; i < 6; i++)
    m.oval(
      oranges[i % 3],
      [((i % 3) - 1) * 0.286, 0.233, i < 3 ? 0.138 : -0.138],
      [0.148, 0.144, 0.148],
    )
  return m.finish()
}

function Cargo({ game, reduced }: ModelProps) {
  const boom = useRef<Group>(null)
  const line = useRef<Group>(null)
  const load = useRef<Group>(null)
  const freight = useRef<Group>(null)
  useFrame(() => {
    const car = enginePosition(reduced ? 0 : game.current.time) + caboose
    const d = car - hoistX
    const smooth = MathUtils.smootherstep
    const follow = Math.asin(MathUtils.clamp(d / reach, -0.31, 0.29))
    const away = smooth(d, 0.33, 1.78) - smooth(d, 3.8, 5.32)
    const standby = MathUtils.lerp(
      follow,
      Math.asin(-0.31),
      smooth(d, 1.79, 3.7),
    )
    const yaw = MathUtils.lerp(standby, bayAngle, away)
    const lower = 1 - smooth(Math.abs(d), 0, 0.78)
    const fetch = smooth(d, 1.66, 2.57) - smooth(d, 2.88, 3.85)
    const h = 1.578 - 0.809 * lower - 1.318 * fetch
    const x = hoistX + reach * Math.sin(yaw)
    const z = pier + reach * Math.cos(yaw)
    boom.current!.rotation.y = yaw
    line.current!.position.set(x, 2.05, z)
    line.current!.scale.y = 2.05 - h - 0.25
    if (d >= 0 && d <= 2.68) {
      const roll = smooth(d, 0, 1.52)
      load.current!.position.set(bay.x, 0.26, bay.z - 0.84 * (1 - roll))
    } else load.current!.position.set(x, h, z)
    freight.current!.visible = d >= 0
    freight.current!.position.set(car, 0.769, track)
  })
  return (
    <>
      <group name="orange-crane" position={[hoistX, 0, pier]} ref={boom}>
        <StillLife build={arm} />
      </group>
      <group ref={line}>
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[0.021, 0.021, 1, 8]} />
          <meshStandardMaterial color={iron} />
        </mesh>
      </group>
      <group ref={load}>
        <StillLife build={crate} />
      </group>
      <group ref={freight}>
        <StillLife build={crate} />
      </group>
    </>
  )
}

const lamps: Glow[] = [-1, 1].map((s) => ({
  position: [towerX + 0.619 * s, 0.24, towerZ + 0.612],
  color: '#ffb359',
  radius: 0.48,
  bias: 0.11,
  strength: 0.8,
}))
const beacon: Glow[] = [
  ...lamps,
  {
    position: [towerX, 1.913, towerZ],
    radius: 1.62,
    bias: 0.39,
    color: '#ffad56',
    strength: 1.33,
  },
]

function Channel({ game, reduced, lit }: ModelProps & { lit: boolean }) {
  const shader = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ age: { value: 0 }, warm: { value: 0 }, day: { value: 0 } }),
    [],
  )
  useFrame((_, dt) => {
    const u = shader.current!.uniforms
    u.age.value = reduced ? 0 : game.current.time
    const sun = game.current.registered ? 1 : 0
    u.day.value = reduced
      ? sun
      : MathUtils.damp(u.day.value, sun, 3, Math.min(dt, 0.05))
    u.warm.value = lit ? 1 : 0
  })
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position={[(westBank + eastBank) / 2, -0.105, -9.25]}
    >
      <planeGeometry args={[eastBank - westBank, 9.5]} />
      <shaderMaterial
        ref={shader}
        uniforms={uniforms}
        vertexShader={`varying vec2 at;
          void main(){
            at=uv;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`}
        fragmentShader={`varying vec2 at;
          uniform float age,day,warm;
          void main(){
            vec2 p=at*vec2(3.65,9.5);
            float swell=sin(p.x*3.+p.y*1.7+age*.65)+.67*cos(p.x*6.7-p.y*4.1-age*.58);
            float ripple=sin(p.y*22. + 2.*swell + age*.71);
            float chop=sin(p.y*47. + 2.*sin(p.x*5.-age*.82)+age);
            float w=sin(p.x*18.+p.y*3.+swell+age)*.5+.5;
            float sparkle=smoothstep(.55,1.87,chop+ripple)*w;
            float foam=exp(-min(at.x,1.-at.x)*35.);
            float stripe=abs(at.x-.597+.058*ripple);
            float gold=exp(-stripe*8.)*exp(-abs(p.y-3.8)*.38)*warm;
            vec3 sea=mix(vec3(.026,.147,.258),vec3(.091,.384,.469),day);
            sea+=vec3(.15,.61,.75)*(.48*sparkle+.15*foam+.037*swell);
            sea+=vec3(1.,.65,.25)*gold*(.26+sparkle*1.3);
            gl_FragColor=vec4(sea,1.);
          }`}
      />
    </mesh>
  )
}
export function Port({
  link,
  game,
  reduced,
  playing,
}: ModelProps & { link: PathPin; playing: boolean }) {
  const lit = useMemory('beacon')
  const tall = useThree(({ size }) => size.width / size.height < 0.8)
  return (
    <>
      <Channel game={game} reduced={reduced} lit={lit} />
      <StillLife build={jetty} />
      <Cargo game={game} reduced={reduced} />
      <Practicals lights={lit ? beacon : lamps} />
      <group name="quay-lighthouse" position={[towerX, 0.062, towerZ]}>
        <StillLife build={lantern} />
        <mesh position={[0, 1.855, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.397, 18]} />
          <meshBasicMaterial
            color={lit ? '#ffffd2' : '#ffc158'}
            toneMapped={false}
          />
        </mesh>
      </group>
      <Pin
        link={link}
        position={
          playing
            ? [tall ? -3.57 : -2.85, tall ? 0.67 : 1.06, -6.53]
            : [-4.21, 1.21, -6.65]
        }
      />
    </>
  )
}
