import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type * as T from 'three'
import {
  type Model,
  type XYZ,
  gold,
  ink,
  ivory,
  pine,
  red,
  wood,
} from '@/three/clay/shaded/model'
import { lantern } from '@/travel/river/buildings'
import { cable } from '../ground'
import { crate } from '../shops'
import { type StageProps, tau, up } from '../craft'

function trestle(m: Model) {
  const height = (x: number) => 0.24 - (x + 4.23) * 0.062
  for (const side of [-1, 1]) {
    const z = -5.92 + side * 0.586
    m.rod(
      wood,
      [-12.46, height(-12.46) - 0.17, z],
      [-3.24, height(-3.24) - 0.17, z],
      0.146,
    )
    m.rod(ink, [-12.46, height(-12.46), z], [-3.24, height(-3.24), z], 0.074)
    for (let x = -12; x < -3.5; x += 1.38) {
      const y = height(x) - 0.21
      m.rod('#643041', [x, -0.95, z], [x, y, z], 0.136)
      m.rod('#985239', [x, -0.33, z], [x + 0.73, y, z], 0.078)
      m.ring(gold, [x, y - 0.14, z], 0.141, up)
    }
  }
  for (let i = 0; i < 22; i++) {
    const x = -12.33 + 0.42 * i
    m.box(
      '#874136',
      [x, height(x) - 0.101, -5.92],
      [0.235, 0.143, 1.73],
      [0, 0, -0.062],
    )
    for (const s of [-1, 1])
      m.drum(
        gold,
        [x, height(x), -5.92 + s * 0.724],
        0.045,
        0.072,
        undefined,
        0.62,
        0.045,
        6,
      )
  }
  for (let i = 0; i < 23; i++)
    m.box(
      '#eebe72',
      [-11.06 + i * 0.335, 0.007, -4.64],
      [0.14, 0.012, 0.29],
      [0, -0.48, 0],
      0,
      0,
    )
  for (const x of [-10.71, -5.23]) {
    m.drum(ink, [x, 0.54, -4.84], 0.087, 1.08)
    m.drum(gold, [x, 1.12, -4.84], 0.138, 0.14)
    lantern(m, [x, 1.43, -4.84], 0.83)
  }
}

function rope(m: Model, a: XYZ, b: XYZ, sag: number) {
  let last = a
  for (let i = 1; i <= 9; i++) {
    const s = i / 9
    const next: XYZ = [
      a[0] + (b[0] - a[0]) * s,
      a[1] + (b[1] - a[1]) * s - 4 * s * (1 - s) * sag,
      a[2] + (b[2] - a[2]) * s,
    ]
    m.rod('#c79062', last, next, 0.039)
    last = next
  }
}

function rigging(m: Model) {
  for (const s of [-1, 1]) {
    for (let i = -5; i < 5; i++) {
      const x = 2.23 * i
      if (s > 0 || i >= 0)
        rope(m, [x, 0.42, s * 6.645], [x + 2.23, 0.42, s * 6.645], 0.28)
      if (s < 0 || i % 2) continue
      const at: XYZ = [x, -0.16, 6.79]
      m.ring(pine, at, 0.364, undefined, true)
      for (const side of [-1, 1]) {
        m.box(ivory, [x + side * 0.364, -0.16, 6.79], [0.173, 0.141, 0.165])
        m.rod('#d19b63', [x, 0.351, 6.66], [x + side * 0.2, 0.154, 6.79], 0.033)
      }
    }
    for (let j = 0; j < 6; j++)
      rope(
        m,
        [s * 11.54, 0.42, -5.6 + j * 1.9],
        [s * 11.54, 0.42, -3.7 + j * 1.9],
        0.27,
      )
  }
  for (const [x, z] of [
    [-10.4, 5.63],
    [-5.91, 5.96],
    [7.11, 5.88],
    [7.71, -4.91],
    [-9.98, -1.61],
  ]) {
    for (let i = 0; i < 4; i++)
      m.ring(
        '#ce9253',
        [x + i * 0.047, 0.059 + 0.043 * i, z],
        0.36 - 0.026 * i,
        up,
      )
  }
  for (const x of [-11.15, -6.69, -2.23]) lantern(m, [x, 0.919, 6.645], 0.84)
  m.rod(ink, [-11.23, -0.41, -6.77], [-11.23, 5.2, -6.77], 0.083)
  cable(m, [-11.23, 5.17, -6.77], [-0.88, 5.19, -3.93], 13, 1.33)
  m.bulb([-11.23, 5.29, -6.77], 0.132, 1.2)
}

export function dress(m: Model) {
  trestle(m)
  rigging(m)
  crate(m, [-10.28, 0, -3.83], 0.72)
  for (let i = 0; i < 7; i++) {
    const x = -10.31 + i * 0.52,
      z = -3.9 + Math.sin(i * 3.9) * 0.49
    const y = i === 0 ? 0.87 : 0.163
    m.oval(i % 2 ? '#ffac33' : '#ff7122', [x, y, z], [0.168, 0.155, 0.168])
    m.oval(
      '#89ae46',
      [x + 0.051, y + 0.158, z],
      [0.096, 0.016, 0.046],
      [0, 0.6 * i, 0.32],
    )
  }
  for (const [x, z] of [
    [-9.62, 4.48],
    [10.51, -4],
    [9.87, -4.48],
    [10.66, 1.12],
  ]) {
    m.drum(wood, [x, 0.49, z], 0.395, 0.98)
    for (const y of [0.09, 0.31, 0.82, 0.979]) m.ring(ink, [x, y, z], 0.394, up)
    m.drum('#c18156', [x, 0.986, z], 0.34, 0.023)
  }
  for (const [x, z] of [
    [-10.14, 0.89],
    [9.73, 4.99],
  ]) {
    m.ring(red, [x, 1.064, z], 0.47, [0.24, 0, 0], true)
    for (let j = 0; j < 4; j++) {
      const a = (j * tau) / 4
      m.box(
        ivory,
        [
          x + 0.47 * Math.cos(a),
          1.064 + 0.45 * Math.sin(a),
          z + 0.111 * Math.sin(a),
        ],
        [0.24, 0.202, 0.216],
        [0.24, 0, a],
      )
    }
  }
  for (const [x, z] of [
    [-8.1, 4.95],
    [0.65, 4.71],
    [8.41, -0.16],
  ]) {
    for (const s of [-1, 1])
      m.box(
        '#dfa761',
        [x + s * 0.146, 0.008, z],
        [0.094, 0.013, 0.43],
        [0, -s * 0.81, 0],
        0,
        0,
      )
  }
}

const sheen = `
  varying vec3 world;
  uniform float t,night;
  float hash(vec2 v) {
    vec3 h=fract(v.xyx*vec3(.1031,.103,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  float noise(vec2 p){
    vec2 a=floor(p),b=fract(p);
    b=b*b*(3.-2.*b);
    return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);
  }
  void main(){
    vec2 p=world.xz;
    float plank=fract(p.y/.397+.5);
    float grain=noise(p*vec2(2.,40.));
    float wet=smoothstep(.38,.69,noise(p*vec2(.67,1.72))+.24*grain-.12);
    vec3 view=normalize(world-cameraPosition);
    float ripple=sin(t*1.41+p.y*45.+4.*grain);
    vec2 reflected=p+view.xz*(2.4/max(.2,-view.y))+.51*(grain-.5)+ripple*.064;
    float moon=exp(-abs(reflected.x+1.)*.87);
    float gleam=.51+.41*grain+.093*ripple;
    vec2 lamp=vec2(mod(p.x,4.46)-2.23,abs(p.y)-6.645);
    float gold=exp(-.92*dot(lamp,lamp));
    float lampTrail=exp(-abs(mod(reflected.x,4.46)-2.23)*4.6)*smoothstep(2.,6.,abs(reflected.y));
    vec3 light=vec3(1.,.39,.085)*(gold*.86+wet*gleam*lampTrail*.9);
    light+=mix(vec3(.61,.35,.31),vec3(.16,.58,1.21),night)*gleam*wet*(.23+.55*moon);
    float line=smoothstep(.02,.075,min(plank,1.-plank));
    gl_FragColor=vec4(light,.035+line*(.13+.43*wet+.4*gold));
  }`

export function WetBoards({ run }: StageProps) {
  const mat = useRef<T.ShaderMaterial>(null)
  useFrame(() => {
    mat.current!.uniforms.t.value = run.view.settings.reduced ? 0 : run.t
    mat.current!.uniforms.night.value = Number(!run.view.save.flame)
  })
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.003}>
      <planeGeometry args={[23, 13.08]} />
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        uniforms={{ t: { value: 0 }, night: { value: 0 } }}
        vertexShader="varying vec3 world;void main(){vec4 pos=modelMatrix*vec4(position,1.);world=pos.xyz;gl_Position=projectionMatrix*viewMatrix*pos;}"
        fragmentShader={sheen}
      />
    </mesh>
  )
}
