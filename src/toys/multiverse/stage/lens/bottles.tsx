import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import {
  gold,
  half,
  ink,
  ivory,
  pine,
  type Model,
} from '@/three/clay/shaded/model'
import { glass } from '../../story/lens'
import { has } from '../../story/types'
import {
  damp,
  Dust,
  ease,
  SetPiece,
  Shade,
  tau,
  up,
  type StageProps,
} from '../craft'
import { Bird } from '../ward'
import { Glass } from './glass'

const colors = ['#ffa52f', '#6651fd', '#ff366a']
const wall = [
  [0, 0],
  [0.425, 0],
  [0.532, 0.07],
  [0.576, 0.24],
  [0.59, 0.67],
  [0.558, 0.84],
  [0.484, 0.969],
  [0.28, 1.09],
  [0.212, 1.25],
  [0.213, 1.46],
  [0.26, 1.54],
].map(([x, y]) => new T.Vector2(x, y))
function setting(m: Model) {
  m.drum('#382540', [0, 0.412, 0], 0.747, 0.821, undefined, 0.35, 0.582)
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    m.rod(
      i % 4 ? pine : gold,
      [0.729 * Math.sin(a), 0.13, 0.729 * Math.cos(a)],
      [0.627 * Math.sin(a), 0.692, 0.627 * Math.cos(a)],
      0.032,
    )
  }
  for (const y of [0.066, 0.169, 0.731, 0.837])
    m.drum(
      gold,
      [0, y, 0],
      y < 0.2 ? 0.775 : 0.695,
      y === 0.837 ? 0.098 : 0.038,
    )
  m.drum(pine, [0, 0.901, 0], 0.61, 0.055)
  for (const [y, r] of [
    [1.033, 0.565],
    [1.741, 0.575],
    [2.107, 0.242],
    [2.256, 0.23],
    [2.389, 0.26],
  ])
    m.ring(gold, [0, y, 0], r, up, false, 0.96)
  m.drum('#a8592e', [0, 2.532, 0], 0.171, 0.304, undefined, 0.23, 0.212, 12)
  m.drum('#804028', [0, 2.594, 0], 0.21, 0.045)
  m.drum(gold, [0, 2.398, 0], 0.284, 0.141)
  m.drum(ink, [0, 2.151, 0.233], 0.166, 0.061, [half, 0, 0])
  m.ring(gold, [0, 2.151, 0.269], 0.159)
  m.box('#a46130', [0, 1.385, 0.559], [0.83, 0.621, 0.115])
  m.box(ivory, [0, 1.385, 0.597], [0.777, 0.568, 0.091])
  m.rod(gold, [-0.23, 1.295, 0.657], [0.23, 1.295, 0.657], 0.029)
  for (const x of [-0.23, 0, 0.23])
    m.oval(ink, [x, 1.295, 0.673], [0.091, 0.091, 0.083], undefined, 0.8)
}
function one(m: Model) {
  m.rod(ivory, [-0.061, 0.044, 0], [0.007, 0.091, 0], 0.022)
  m.rod(ivory, [0.007, 0.091, 0], [0.007, -0.089, 0], 0.023)
  m.rod(ivory, [-0.052, -0.089, 0], [0.064, -0.089, 0], 0.022)
}
function two(m: Model) {
  const points = [
    [-0.06, 0.044],
    [-0.025, 0.086],
    [0.031, 0.086],
    [0.066, 0.045],
    [0.044, 0.006],
    [-0.061, -0.089],
    [0.069, -0.089],
  ]
  points
    .slice(1)
    .forEach(([x, y], i) =>
      m.rod(ivory, [points[i][0], points[i][1], 0], [x, y, 0], 0.023),
    )
}
const projection = `
varying vec2 p;
void main(){ p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`
const ripples = `
varying vec2 p;
uniform float t,light;
uniform vec3 color;
void main(){
 vec2 q=p;
 q.x+=.14*q.y;
 float r=length(q);
 float bands=sin(q.x*16.+sin(q.y*14.+t))*.4+sin(q.y*28.-t)*.13;
 float edge=exp(-abs(r-.65+.045*bands)*33.);
 float wave=exp(-abs(bands)*16.);
 float fade=1.-smoothstep(.19,.96,r);
 gl_FragColor=vec4(color,(fade*(.48+wave*.51)+edge*.36)*light);
}`
function Decanter({ run, index }: { index: number } & StageProps) {
  const { x, id, position, printed } = glass[index]
  const color = colors[index]
  const fixed = has(run.view.save, 'label')
  const redX = position === 2 ? 0 : 0.23
  const uniforms = useMemo(
    () => ({
      t: { value: 0 },
      light: { value: 0 },
      color: { value: new T.Color(color).convertLinearToSRGB() },
    }),
    [color],
  )
  const projectionRef = useRef<T.ShaderMaterial>(null)
  const token = useRef<T.Group>(null)
  const sealed = useRef(fixed ? 2 : 0)
  useFrame((_, dt) => {
    const { settings, selected, near } = run.view
    const focus =
      selected?.id === id ||
      (!selected && near === id) ||
      run.hero.toward?.id === id
    if (fixed) sealed.current = settings.reduced ? 2 : sealed.current + dt
    const flash =
      position !== printed
        ? Math.sin(Math.PI * ease(sealed.current, 0, 0.91))
        : 0
    if (!projectionRef.current) return
    const light = projectionRef.current.uniforms
    light.t.value = settings.reduced ? 0 : 0.85 * run.t + index * 4
    const power = (focus ? 0.92 : 0.48) + flash
    light.light.value = settings.reduced
      ? power
      : damp(light.light.value, power, 7, dt)
    if (token.current) token.current.rotation.y = -Math.PI * flash * 0.38
  })
  return (
    <group position={[x, 0, -3.01]}>
      <mesh position-y={0.912} castShadow>
        <latheGeometry args={[wall, 32]} />
        <Glass bottle color={color} />
      </mesh>
      <SetPiece build={setting} />
      <group ref={token} position={[0, 2.151, 0.282]}>
        <SetPiece build={(fixed ? position : printed) === 1 ? one : two} />
      </group>
      <group position={[redX, 1.522, 0.684]} scale={0.445}>
        <mesh>
          <sphereGeometry args={[0.223, 18, 12]} />
          <Glass color="#ff0e39" />
        </mesh>
      </group>
      {index === 1 && run.view.save.doors[5] && (
        <group position={[0, 2.645, 0]} scale={1.12}>
          <Bird run={run} />
        </group>
      )}
      <Shade r={1.05} />
      <group position={[0, 0.92, 0.14]}>
        <Dust run={run} color="#ffda8e" count={38} span={1.39} high={2.07} />
      </group>
      <mesh rotation-x={-half} position={[0, 0.012, 0.64]}>
        <planeGeometry args={[3.26, 5.13]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={T.AdditiveBlending}
          ref={projectionRef}
          uniforms={uniforms}
          vertexShader={projection}
          fragmentShader={ripples}
        />
      </mesh>
    </group>
  )
}
export function Bottles({ run }: StageProps) {
  return (
    <>
      {glass.map((b, index) => (
        <Decanter key={b.id} index={index} run={run} />
      ))}
    </>
  )
}
