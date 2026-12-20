'use client'

import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Model, type XYZ, type Finish, random } from '@/three/clay/shaded/model'
import { lighting } from '@/three/clay/shaded/light'
import { BaseShadow } from '@/three/props/base-shadow'
import { Practicals } from '@/three/props/practicals'
import { still } from '@/three/clay/sculpture'
import type { GroupProps } from '@/three/clay/primitives'
import type { Run } from '../run'

export type StageProps = { run: Run }
export const tau = Math.PI * 2
export const up: XYZ = [Math.PI / 2, 0, 0]
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
export function warmModel(url: string) {
  useLoader.preload(loader, url)
}
export function useModel(url: string) {
  return useLoader(loader, url)
}
export const damp = (a: number, b: number, k: number, dt: number) =>
  T.MathUtils.damp(a, b, k, Math.min(0.07, dt))
export function mix(a: number, b: number, n: number) {
  return a + (b - a) * n
}
export function ease(n: number, a = 0, b = 1) {
  return T.MathUtils.smoothstep(n, a, b)
}

const finish = lighting()
const clay = new T.MeshStandardMaterial({
  roughness: 0.85,
  metalness: 0.065,
  side: T.DoubleSide,
})
clay.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'attribute vec4 pigment; varying vec4 glaze;\n' +
    shader.vertexShader.replace(
      '#include <color_vertex>',
      `
    #include <color_vertex>
    glaze = vec4(pow(pigment.rgb,vec3(2.16)),pigment.w);
  `,
    )
  shader.fragmentShader =
    'varying vec4 glaze;\n' +
    shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      diffuseColor.rgb *= glaze.rgb;
      totalEmissiveRadiance+=glaze.rgb*step(1.5,glaze.w)*2.2;
    `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor-.45*glaze.w,.24,.98);
    `,
      )
}
export const finishClay: Finish = { clay, lights: finish.lights }
function sculpt(build: (m: Model) => void) {
  const m = new Model(finishClay)
  build(m)
  const group = m.group()
  group.traverse((o) => {
    if (o instanceof T.Mesh && o.material === clay)
      o.castShadow = o.receiveShadow = true
  })
  return group
}
export function release(group: T.Object3D) {
  group.traverse((o) => {
    if (o instanceof T.Mesh) o.geometry.dispose()
  })
}
export function SetPiece({
  build,
  children,
  ...rest
}: GroupProps & { build: (m: Model) => void }) {
  const model = useMemo(() => sculpt(build), [build])
  useEffect(() => () => release(model), [model])
  return (
    <group {...rest}>
      <primitive object={model} />
      {children}
    </group>
  )
}
export function Figurine({
  build,
  children,
  ...rest
}: GroupProps & { build: () => T.BufferGeometry }) {
  const shape = still(build)
  return (
    <group {...rest}>
      <mesh geometry={shape} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.77} />
      </mesh>
      {children}
    </group>
  )
}
export function Halo({
  at,
  size = 1.8,
  color = '#ffa039',
  strength = 0.9,
}: {
  at: XYZ
  size?: number
  color?: string
  strength?: number
}) {
  const [x, y, z] = at
  const glows = useMemo(
    () => [
      {
        position: [x, y, z] as XYZ,
        color,
        strength,
        radius: size,
        bias: size * 0.19,
      },
    ],
    [x, y, z, size, color, strength],
  )
  return <Practicals lights={glows} />
}
export function Shade({
  x = 0,
  z = 0,
  r = 1,
  d = r,
  y = 0.026,
}: {
  x?: number
  z?: number
  r?: number
  d?: number
  y?: number
}) {
  return (
    <group position={[x, 0, z]}>
      <BaseShadow width={r * 2} depth={d * 2} height={y} />
    </group>
  )
}
export function Drift({
  children,
  run,
  strength = 0.065,
  speed = 1.1,
}: StageProps & { children: ReactNode; strength?: number; speed?: number }) {
  const ref = useRef<T.Group>(null)
  useFrame(() => {
    if (!ref.current || run.view.settings.reduced) return
    ref.current.position.y = Math.sin(run.t * speed) * strength
    ref.current.rotation.z = Math.cos(run.t * speed * 0.67) * strength * 0.64
  })
  return <group ref={ref}>{children}</group>
}
export function Dust({
  run,
  color = '#ffcf76',
  count = 340,
  span = 34,
  high = 9,
}: StageProps & {
  color?: string
  count?: number
  span?: number
  high?: number
}) {
  const values = useMemo(() => {
    const rnd = random(1879)
    return Float32Array.from({ length: count * 3 }, (_, i) =>
      i % 3 === 1 ? rnd() * high : (rnd() - 0.5) * span,
    )
  }, [count, span, high])
  const mat = useRef<T.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      t: { value: 0 },
      dye: { value: new T.Color(color).convertLinearToSRGB() },
      high: { value: high },
    }),
    [color, high],
  )
  useFrame(() => {
    if (mat.current && !run.view.settings.reduced)
      mat.current.uniforms.t.value = run.t
  })
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[values, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`uniform float t, high; varying float a, soft;
        void main(){vec3 p=position;
          p.y=mod(p.y+t*(.11+.034*cos(p.x)),high)-.12;
          p.x+=.6*sin(.71*p.z+t*.42);p.z+=.46*cos(p.x+t*.3);
          vec4 v=modelViewMatrix*vec4(p,1.);
          float d=max(.1,-v.z);soft=1.-smoothstep(1.,6.,d);
          a=(.45+.4*sin(t*1.7+position.x*3.3+position.z))*smoothstep(0.,.8,p.y)*(1.-smoothstep(high*.77,high,p.y));
          gl_Position=projectionMatrix*v;
          gl_PointSize=clamp(130./d,2.,68.);}`}
        fragmentShader={`uniform vec3 dye; varying float a, soft;
        void main(){float r=length(gl_PointCoord-.5);
          float halo=(1.-smoothstep(.0,.5,r))*.3;
          float core=(1.-smoothstep(.045,.13+soft*.21,r))*(1.-soft*.76);
          gl_FragColor=vec4(dye,a*(core+halo));}`}
      />
    </points>
  )
}
export function Fire({
  run,
  size = 1,
  at = [0, 0, 0],
}: StageProps & { size?: number; at?: XYZ }) {
  const ref = useRef<T.ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ t: { value: 0 } }), [])
  useFrame(() => {
    if (ref.current && !run.view.settings.reduced)
      ref.current.uniforms.t.value = run.t
  })
  return (
    <group position={at} scale={size}>
      <mesh renderOrder={7} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={ref}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={T.AdditiveBlending}
          vertexShader={`varying vec2 p; void main(){
         p=position.xy;
         vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);
         v.xy+=(p+vec2(0.,.59))*length(modelMatrix[0].xyz);
         gl_Position=projectionMatrix*v;}`}
          fragmentShader={`varying vec2 p; uniform float t;
        void main(){
          float y=p.y+.54;
          float drift=.12*y*sin(t*4.2-y*6.)+.04*sin(t*7.1-12.*y);
          vec3 c=vec3(0.);
          for(int i=0;i<5;i++){
            float u=float(i)-2.;
            float x=p.x+u*.108+drift*(1.+.1*u)+.045*sin(14.*y+u*2.1+t*4.);
            float height=1.18-.34*abs(u)+.15*sin(t*5.6+u);
            float width=max(0.,height-y)*.24;
            float a=(1.-smoothstep(width*.34,width+.05,abs(x)))*(1.-smoothstep(height-.41,height,y))*smoothstep(-.16,.23,y);
            c+=mix(vec3(1.,.78,.27),vec3(1.,.14,.018),clamp(y*1.5,0.,1.))*a;
          }
          c+=vec3(.925,.245,.022)*exp(-5.*dot(p,p));
          gl_FragColor=vec4(c,smoothstep(-.31,.06,y));}`}
        />
      </mesh>
      <Halo at={[0, 0.51, 0]} size={2.2} strength={0.56} />
    </group>
  )
}
