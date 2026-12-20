'use client'
import { useMemo, useRef, useEffect, useLayoutEffect } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { windMap, waterMotion } from '@/lake/water'
import { landscapeLayers, ridges } from '@/lake/ridges'
import { petalCount, petalGeometry } from '@/three/props/lotus-geometry'
import { etchPetal } from '@/lake/lotus/petal-shader'
import { FlameMaterial } from '@/lake/fire'
import { FireTrails } from './fire-trails'
import { has } from '../story/types'
import { ease, tau, type StageProps } from './craft'
import type { Run } from '../run'

const lakeLevel = -0.46
const day = `
  uniform sampler2D painting;
  uniform float dawn,discScale,moon,time;
  ${landscapeLayers}
  vec3 valley(vec3 sight){
    vec2 p=vec2(.6574+.612*sight.x,.467+1.21*sight.y);
    p.x=1.-abs(1.-p.x);
    vec3 color=texture2D(painting,p).rgb;
    if(dawn<.52)color=rise(p,color);
    float l=dot(color,vec3(.32,.55,.13));
    vec3 blue=mix(vec3(.024,.036,.098),vec3(.31,.55,.94),l*l);
    blue+=vec3(.56,.55,.38)*smoothstep(.69,.89,l);
    color=mix(color,blue,moon);
    return color;
  }
`
const skyVert = `varying vec3 direction;
  void main(){
    vec2 q=position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
    direction=vec3(q,-1.)*mat3(viewMatrix);
    gl_Position=vec4(position.xy,1.,1.);
  }`
const skyFrag = `varying vec3 direction;
  ${day}
  void main(){
    vec3 d=normalize(direction);
    vec3 c=valley(d);
    if(dawn<.15)c*=smoothstep(-.02,.14,dawn);
    gl_FragColor=vec4(c,1.);
  }`
const surfaceVert = `
  uniform mat4 textureMatrix;
  varying vec3 world;
  varying vec4 surface;
  void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    surface=textureMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
const surfaceFrag = `
  ${day}
  ${waterMotion}
  uniform sampler2D tDiffuse;
  uniform float mirror, tide, portal,portalHome;
  varying vec3 world;
  varying vec4 surface;
  void main(){
    vec2 p=world.xz;
    vec3 ray=normalize(world-cameraPosition);
    float d=length(world-cameraPosition);
    vec3 look=vec3(ray.x,-ray.y,ray.z);
    float wave=waveAt(p,time);
    vec2 ripple=windSlopeAt(p*1.1,time);
    vec2 small=texture2D(windMap, p*.03+vec2(.006*time,.001*time)).xy-.5;
    vec2 n=(ripple*.019+small*.036+vec2(.004,.01)*wave);
    vec2 uv=surface.xy/surface.w+n*vec2(.66,1.);
    vec3 reflection=texture2D(tDiffuse,clamp(uv,.001,.999)).rgb;
    vec3 sky=valley(normalize(look+vec3(n.x,n.y*3.,0.)));
    vec3 c=mix(sky,reflection,mirror*.83);
    vec2 area=vec2(.656+.47*look.x,.457-.85*look.y);
    vec3 water=texture2D(painting,clamp(area+n,.002,.998)).rgb;
    water=mix(water,vec3(.055,.126,.26)*(.6+water.g),moon);
    c=mix(c,water,.18+.19*look.y);
    vec3 deep=mix(vec3(.105,.045,.116),vec3(.02,.034,.112),moon);
    c=mix(c,deep,.16+.32*look.y);
    float path=exp(-abs(look.x+.72*n.x)*11.);
    float flake=smoothstep(.03,.074,abs(n.y+.008*wave));
    vec3 sunset=mix(vec3(1.,.56,.16),vec3(.39,.65,1.),moon);
    c+=sunset*path*(.06+.85*flake)*smoothstep(.015,.12,look.y);
    c+=vec3(.37,.39,.57)*smoothstep(.071,.086,length(n))*.51;
    if(portal>0.) {
      vec2 center=(world.xz-(portalHome>.5?vec2(3.42,5.46):vec2(0.,2.4)))*(portalHome>.5?vec2(.31,.37):vec2(.138,.18));
      float r=length(center);
      vec2 u=vec2(.65,.52)+center*vec2(.27,-.47)+n*.46;
      vec3 place=texture2D(painting,clamp(u,.001,.999)).rgb;
      for(int i=0;i<9;i++){
        float k=float(i);
        vec2 q=(center-vec2((k-4.)*.154,.253+.11*cos(k*2.57)));
        place+=vec3(1.,.54,.12)*(.31/(.7+dot(q,q)*132.)+1.1*exp(-dot(q,q)*3600.));
      }
      c=mix(c,place,portal*(1.-smoothstep(.54,1.,r))*.96);
    }
    c*=smoothstep(-.02,.16,dawn)*tide;
    gl_FragColor=vec4(c,1.);
  }`

export function LakeWater({
  run,
  low,
  resolution = 1,
  twilight = 0.045,
}: StageProps & { low: boolean; resolution?: number; twilight?: number }) {
  const painting = useLoader(T.TextureLoader, '/valley.webp')
  const uniforms = useMemo(
    () => ({
      painting: { value: painting },
      ridges: { value: ridges },
      windMap: { value: windMap },
      dawn: { value: 1 },
      discScale: { value: 1 },
      moon: { value: 0 },
      time: { value: 0 },
      tide: { value: 1 },
      portal: { value: 0 },
      portalHome: { value: 0 },
      mirror: { value: low ? 0 : 1 },
    }),
    [painting, low],
  )
  const lake = useMemo(() => {
    const shape = new T.PlaneGeometry(270, 270)
    const mesh = new Reflector(shape, {
      textureWidth: low ? 4 : 864 * resolution,
      textureHeight: low ? 4 : 512 * resolution,
      multisample: 0,
    })
    const mat = mesh.material as T.ShaderMaterial
    Object.assign(mat.uniforms, uniforms)
    mat.vertexShader = surfaceVert
    mat.fragmentShader = surfaceFrag
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = lakeLevel
    if (low) mesh.onBeforeRender = () => {}
    return mesh
  }, [low, resolution, uniforms])
  const sky = useRef<T.ShaderMaterial>(null)
  const surface = useRef<Reflector>(null)
  useEffect(
    () => () => {
      lake.dispose()
      lake.geometry.dispose()
    },
    [lake],
  )
  useFrame(() => {
    if (!surface.current) return
    const u = (surface.current.material as T.ShaderMaterial).uniforms
    const { mode, save, settings } = run.view
    const intro =
      mode === 'intro' || (mode === 'end' && save.ending === 'watch')
    const night = mode === 'play' && !save.flame && has(save, 'wick')
    const s = run.since
    u.time.value = settings.reduced ? 0 : run.t
    u.moon.value = intro
      ? ease(s, 36, 38)
      : mode === 'end'
        ? save.ending === 'turns'
          ? 1 - ease(s, 31, 39)
          : 0.97
        : save.chapter === 10
          ? 0.93
          : night
            ? 0.9
            : twilight
    u.dawn.value = intro ? ease(s, 6.2, 16.3) : 1
    u.discScale.value = intro ? ease(s, 6.7, 10) : 1
    u.tide.value = save.chapter === 10 && mode === 'play' ? 0.38 : 1
    u.portalHome.value = save.ending === 'turns' ? 1 : 0
    u.portal.value = intro
      ? ease(s, 52, 58) * (1 - ease(s, 65, 67))
      : save.ending === 'turns'
        ? 0.91 * ease(s, 19, 21) * (1 - ease(s, 23, 25))
        : 0
    const material = sky.current
    if (material)
      for (const key of ['dawn', 'discScale', 'time', 'moon'])
        material.uniforms[key].value = u[key].value
  })
  return (
    <>
      <mesh frustumCulled={false} renderOrder={-100}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={sky}
          depthWrite={false}
          depthTest={false}
          uniforms={uniforms}
          vertexShader={skyVert}
          fragmentShader={skyFrag}
        />
      </mesh>
      <primitive object={lake} ref={surface} />
    </>
  )
}

const starts = [
  [-6.9, -6],
  [-4.4, -8],
  [-2.13, -6.5],
  [0.2, -8.84],
  [2.38, -6.61],
  [5.12, -8.5],
  [7.12, -5.1],
  [-7.36, -2],
  [7.61, -1.35],
]
const mooring = [
  [-7.34, -5.7],
  [-5.01, -8.6],
  [-2.43, -8.05],
  [0.35, -9.3],
  [3.36, -8.19],
  [6.61, -7.49],
  [8.68, -4.95],
  [-7.3, -1.61],
  [9.37, -1.44],
]
const returning = [
  [-8.12, -6.04],
  [-5.69, -7.07],
  [-3.87, -6.34],
  [-1.78, -8.37],
  [0, -7.38],
  [1.78, -8.37],
  [3.87, -6.34],
  [5.69, -7.07],
  [8.12, -6.04],
]
const title = [
  [-4.89, -1.6],
  [-2.1, 0.74],
  [-1.97, -2.62],
  [-1.27, 2.54],
  [1.57, -2.01],
  [2.24, 0.05],
  [2.78, 2.69],
  [4.96, -2.39],
  [-4.2, 2.45],
]
function fireLevel(run: Run, i: number, reflected: boolean) {
  const { mode, save } = run.view
  const s = run.since
  if (mode === 'intro' || (mode === 'end' && save.ending === 'watch')) {
    return (
      ease(s, 9 + i * 0.48, 10.3 + i * 0.48) *
      (1 -
        ease(
          s,
          39 + i * 1.36 - (reflected ? 0.57 : 0),
          39.52 + i * 1.36 - (reflected ? 0.57 : 0),
        ))
    )
  }
  if (mode === 'end')
    return save.ending === 'wall'
      ? 0.44
      : save.doors[i]
        ? ease(
            s,
            24.81 + i * 0.91 + (reflected ? 0.41 : 0),
            25.72 + i * 0.91 + (reflected ? 0.41 : 0),
          )
        : 0
  if (mode === 'play' && save.chapter === 10) return 0
  if (mode === 'play' && i === 0 && has(save, 'shore')) return 0
  return 1
}
type Bloom = (index: number, mirror: boolean) => number
export function Flowers({
  run,
  wide,
  layout,
  brightness,
}: StageProps & { wide: boolean; layout?: number[][]; brightness?: Bloom }) {
  const petals = useRef<T.InstancedMesh>(null)
  const flames = useRef<T.InstancedMesh>(null)
  const [motion, blooms, lantern] = useMemo(
    () => [
      { value: new Float32Array(27) },
      { value: new Float32Array(36) },
      { value: new Float32Array(27) },
    ],
    [],
  )
  const geometry = useMemo(() => petalGeometry(), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  const centers =
    layout ??
    (run.view.save.ending === 'turns'
      ? returning
      : wide
        ? run.view.save.chapter === 10
          ? mooring
          : starts
        : title)
  useLayoutEffect(() => {
    const pivot = new T.Object3D()
    for (const [i, [x, z]] of centers.entries()) {
      pivot.position.set(x, lakeLevel + 0.06, z)
      pivot.rotation.set(0, 0, 0)
      pivot.scale.setScalar(1)
      pivot.updateMatrix()
      flames.current!.setMatrixAt(i, pivot.matrix)
      for (let p = 0; p < petalCount; p++) {
        pivot.rotation.set(
          0,
          p < 9 ? (p * tau) / 9 : ((p - 9) * tau) / 7 + 0.3,
          0,
        )
        pivot.scale.setScalar(p < 9 ? 1 : 0.74)
        pivot.updateMatrix()
        petals.current!.setMatrixAt(i * petalCount + p, pivot.matrix)
      }
    }
    petals.current!.instanceMatrix.needsUpdate = true
    flames.current!.instanceMatrix.needsUpdate = true
  }, [centers])
  const set = (reflected: boolean) =>
    lightFlowers(run, reflected, wide, motion, blooms, brightness)
  useFrame(() => set(false))
  return (
    <>
      <FireTrails
        run={run}
        level={lakeLevel}
        wide={wide}
        centers={centers}
        brightness={(i) => brightness?.(i, true) ?? fireLevel(run, i, true)}
      />
      <instancedMesh
        ref={petals}
        args={[geometry, undefined, 9 * petalCount]}
        frustumCulled={false}
        onBeforeRender={(_, __, camera) => set(camera.position.y < lakeLevel)}
      >
        <meshStandardMaterial
          vertexColors
          roughness={0.45}
          metalness={0.12}
          side={T.DoubleSide}
          emissive="#e54a12"
          emissiveIntensity={0.24}
          onBeforeCompile={(shader) =>
            etchPetal(shader, motion, blooms, { value: 1 })
          }
        />
      </instancedMesh>
      <instancedMesh
        ref={flames}
        args={[undefined, undefined, 9]}
        frustumCulled={false}
        renderOrder={3}
        onBeforeRender={(_, __, camera) => set(camera.position.y < lakeLevel)}
      >
        <planeGeometry />
        <FlameMaterial
          reduced={run.view.settings.reduced}
          lantern={lantern}
          blooms={blooms}
          motion={motion}
        />
      </instancedMesh>
    </>
  )
}

function lightFlowers(
  run: Run,
  reflected: boolean,
  wide: boolean,
  motion: { value: Float32Array },
  blooms: { value: Float32Array },
  brightness?: Bloom,
) {
  const t = run.view.settings.reduced ? 0 : run.t
  for (let i = 0; i < 9; i++) {
    const power = brightness?.(i, reflected) ?? fireLevel(run, i, reflected)
    const size = (wide ? 0.88 : 0.54) * (0.89 + 0.14 * Math.cos(i * 12.2))
    blooms.value[4 * i] = size * (0.57 + 0.39 * power)
    blooms.value[4 * i + 1] = power * 0.85
    blooms.value[4 * i + 2] = 1 - power
    blooms.value[4 * i + 3] = 0.57
    motion.value[i * 3] = Math.sin(i * 3 + t * 0.95) * 0.072
    motion.value[i * 3 + 1] = 0.042 * Math.sin(t * 1.15 + i * 3.7)
    motion.value[i * 3 + 2] = Math.cos(i + t * 0.73) * 0.059
  }
}
