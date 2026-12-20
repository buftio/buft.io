import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { apprentice } from '@/travel/river/cargo'
import {
  gold,
  ink,
  ivory,
  pine,
  type Model,
  type XYZ,
} from '@/three/clay/shaded/model'
import { has, number } from '../../story/types'
import { ease, Halo, mix, SetPiece, tau, type StageProps } from '../craft'
import { Traveller } from '../cast'
import { Bead } from './glass'

function visitor(m: Model) {
  apprentice(m, [0, 0, 0], 0.948)
  m.oval('#6f47a9', [-0.424, 0.365, 0.372], [0.13, 0.132, 0.113])
}
function stylus(m: Model) {
  m.oval('#9763dc', [0, 0.114, 0], [0.119, 0.112, 0.119])
  m.rod(gold, [0, 0.016, 0], [0, 0.371, 0], 0.027)
  m.bulb([0, 0.008, 0], 0.032, 0.24, '#ff7994')
  m.oval('#f53a6a', [0, 0.38, 0], [0.041, 0.057, 0.041])
}

function board(m: Model) {
  m.drum(pine, [0, 1.2, -0.693], 0.37, 0.36)
  m.drum(gold, [0, 1.385, -0.693], 0.382, 0.045)
  m.box('#93473e', [0, 1.408, 0.062], [1.28, 0.111, 0.937])
  m.box(gold, [0, 1.465, 0.062], [1.316, 0.04, 0.977])
  m.box('#1f4655', [0, 1.49, 0.062], [1.26, 0.022, 0.94])
  for (let i = 0; i < 5; i++) {
    const a = ((i - 1) * tau) / 5,
      b = (i * tau) / 5
    m.rod(
      '#c38a4c',
      [0.54 * Math.sin(a), 1.502, 0.073 - 0.39 * Math.cos(a)],
      [0.54 * Math.sin(b), 1.502, 0.073 - 0.39 * Math.cos(b)],
      0.009,
    )
    m.drum(
      ivory,
      [0.54 * Math.sin(a), 1.508, 0.073 - 0.39 * Math.cos(a)],
      0.042,
      0.011,
    )
    m.oval(
      pine,
      [0.96 * Math.sin(a), 1.41, -0.84 * Math.cos(a)],
      [0.092, 0.132, 0.092],
      undefined,
      0.84,
    )
  }
  for (let i = 0; i < 36; i++) {
    const a = (i * tau) / 36
    const x = Math.sin(a),
      z = Math.cos(a)
    m.box(
      i % 3 ? ink : gold,
      [1.269 * x, 1.062, 1.269 * z],
      [0.049, 0.024, i % 3 ? 0.092 : 0.21],
      [0, a, 0],
      0,
      0,
    )
  }
}
function warning(m: Model) {
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12,
      b = a + 0.308
    m.rod(
      '#ff336d',
      [0.125 * Math.sin(a), 0, 0.125 * Math.cos(a)],
      [0.125 * Math.sin(b), 0, 0.125 * Math.cos(b)],
      0.013,
      2,
    )
    m.oval(
      '#29112c',
      [0.083 * Math.sin(a), -0.009, 0.069 * Math.cos(a)],
      [0.057, 0.014, 0.052],
    )
  }
  m.oval('#fa254a', [0, 0.039, 0], [0.042, 0.042, 0.042], undefined, 1.18)
}

function Miniature({ run }: StageProps) {
  const visitorRef = useRef<T.Group>(null),
    hand = useRef<T.Group>(null),
    traveller = useRef<T.Group>(null),
    mark = useRef<T.Group>(null)
  const a = ((number(run.view.save, 'breach') - 1) * tau) / 5
  const x = 0.54 * Math.sin(a),
    z = 0.073 - 0.39 * Math.cos(a)
  const met = has(run.view.save, 'loupe')
  useFrame(() => {
    if (
      !visitorRef.current ||
      !hand.current ||
      !traveller.current ||
      !mark.current
    )
      return
    const still = run.view.settings.reduced
    const t = still ? 0 : run.t
    const time =
      run.view.beat === 'glass' && !still ? run.beatTime : met ? 7 : 0
    const walk = ease(time, 0.4, 2.37)
    const reach = ease(time, 1.65, 2.9) - ease(time, 3.47, 4.74)
    const dot = ease(time, 2.79, 3.33)
    visitorRef.current.rotation.set(
      0.041 + 0.146 * reach + 0.025 * Math.sin(2 * t),
      0.23 * Math.sin(a) * walk,
      0.062 * Math.sin(t),
    )
    hand.current.position.set(
      mix(0.397, x, reach),
      mix(1.61 + 0.041 * Math.sin(t * 2), 1.547, reach),
      mix(-0.17, z, reach),
    )
    hand.current.rotation.z = -0.47 + 0.33 * reach
    mark.current.visible = dot > 0
    mark.current.scale.setScalar(dot * (1 + 0.055 * Math.sin(4 * t)))
    traveller.current.position.set(
      mix(-0.22, x * 0.33, walk),
      1.515 + 0.042 * Math.abs(Math.sin(walk * Math.PI * 4)),
      mix(0.162, z * 0.32 + 0.03, walk),
    )
    traveller.current.rotation.y = mix(1.14, -0.42 - 0.56 * Math.sin(a), walk)
  })
  const lamp: XYZ = [0.96 * Math.sin(a), 1.451, -0.84 * Math.cos(a)]
  return (
    <>
      <group ref={visitorRef} position={[0, 1.397, -0.693]}>
        <SetPiece build={visitor} />
      </group>
      <group ref={hand}>
        <SetPiece build={stylus} />
      </group>
      <group ref={traveller} scale={0.234}>
        <Traveller run={run} tiny />
      </group>
      <group ref={mark} position={[x, 1.524, z]}>
        <SetPiece build={warning} />
        <Halo at={[0, 0.076, 0]} size={0.51} strength={0.61} color="#fe3a75" />
      </group>
      {met && (
        <group position={lamp}>
          <mesh>
            <sphereGeometry args={[0.104, 16, 12]} />
            <meshBasicMaterial color="#ff4279" />
          </mesh>
          <Halo at={[0, 0, 0]} size={0.98} color="#ff5899" />
        </group>
      )}
    </>
  )
}

export function Loupe({ run }: StageProps) {
  const fixed = has(run.view.save, 'label')
  const pin = useRef<T.Group>(null),
    table = useRef<T.Group>(null)
  const age = useRef(fixed ? 2 : 0)
  useFrame((_, dt) => {
    if (!pin.current || !table.current) return
    if (fixed) age.current = run.view.settings.reduced ? 2 : age.current + dt
    const u = ease(age.current, 0.15, 1.45)
    pin.current.position.set(
      mix(-8.04, 0, u),
      mix(2.18, 3.936, u) + 1.71 * Math.sin(u * Math.PI),
      mix(-0.89, 0.47, u),
    )
    table.current.scale.setScalar(ease(age.current, 1.12, 1.82))
  })
  return (
    <>
      <SetPiece build={board} />
      <group visible={fixed}>
        <group ref={pin}>
          <Bead red />
          <Halo at={[0, 0, 0]} size={1.32} color="#ff4160" strength={0.82} />
        </group>
        <group ref={table} position-y={1.48}>
          <group position-y={-1.48}>
            <Miniature run={run} />
          </group>
        </group>
        <pointLight
          intensity={0.39}
          distance={2.3}
          color="#ffd692"
          position={[0.3, 2.56, 0.79]}
        />
      </group>
      <mesh position={[0, 2.45, 0.118]} rotation-x={0.22}>
        <circleGeometry args={[1.332, 64]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          side={T.DoubleSide}
          blending={T.AdditiveBlending}
          vertexShader="varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader={`varying vec2 p;
        void main(){
          float r=length(p);
          float edge=pow(r,6.);
          float pane=p.y-.68+.59*p.x+.23*p.x*p.x;
          float highlight=exp(-abs(pane)*51.)+.42*exp(-abs(pane+.1)*80.);
          float rim=exp(-abs(r-.926)*87.);
          gl_FragColor=vec4(.25,.93,.91,edge*(.34+highlight)+.28*rim+.016);
        }`}
        />
      </mesh>
      <Halo at={[0, 2.42, -0.92]} size={3.72} color="#87fff3" strength={0.52} />
    </>
  )
}
