'use client'

import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { breeze } from './reeds'
import { rippleMotion, type Ripples } from './ripples'
import { advanceSky, skyMotion, skyPosition } from './daylight'
import { waterLevel } from '@/lib/projects'

const skyVertex = `
  varying vec2 coord;
  varying vec3 sightline;
  uniform mat4 unproject;
  void main() {
    coord = uv;
    gl_Position = vec4(position.xy,1.,1.);
    sightline = (unproject * gl_Position).xyz;
  }`

const waterMotion = `
  ${rippleMotion}
  float waveAt(vec2 p, float time) {
    return sin(dot(p,vec2(6.,-12.)) + time*1.5 + sin(p.x*4.))
         + .5*sin(dot(p,vec2(14.,7.)) - time);
  }
`

const landscape = `
  ${waterMotion}
  varying vec2 coord;
  varying vec3 sightline;
  uniform sampler2D painting;
  uniform vec2 offset;
  uniform float aspect;
  uniform float time;
  uniform float phone;
  uniform float moon;
  ${skyMotion}
  void main() {
    float width = clamp(aspect * .5, .17, .992);
    float height = min(1., 2. / aspect);
    vec2 uv = (coord - vec2(mix(.66,.54,phone), .69)) * vec2(width,height) + vec2(.657,.69);
    uv += offset * min(.42, 1. - width);
    uv.y -= phone * min(.114, uv.y * .25);
    float lake = smoothstep(.0,.15,.457-uv.y);
    float shine = 0.;
    if (lake > 0. && sightline.y < 0.) {
      vec2 p = cameraPosition.xz + sightline.xz * ((${waterLevel} - cameraPosition.y) / sightline.y);
      float wave = waveAt(p,time);
      uv += lake * vec2(.0019*wave,.0012*sin(p.y*8. + time + wave));
      if (rippleCount > 0) {
        vec3 field = rippleAt(p);
        vec2 tilt = (viewMatrix * vec4(field.y,0.,field.z,0.)).xz;
        shine = (.52*field.x + .32*tilt.y) * (1. + .19*wave);
        uv += lake * vec2(.003,.008) * tilt;
      }
    }
    vec3 color = texture2D(painting, uv).rgb;
    if (discHeight != 0.) color = movingSky(uv,color);
    if (moon>0.) {
      float value=dot(color,vec3(.36,.52,.12));
      vec3 dusk=mix(vec3(.024,.032,.106), vec3(.22,.45,.86),value*value);
      dusk+=vec3(.18,.24,.31)*value*value*value;
      dusk+=vec3(.64,.51,.32)*smoothstep(.68,.89,value);
      float lights=smoothstep(.51,.79,value)*smoothstep(.76,.82,uv.x)*(1.-smoothstep(.58,.63,uv.y));
      color=mix(color,mix(dusk,color,lights),moon);
    }
    vec2 hut = (uv-vec2(.719,.482))*vec2(2.,1.);
    if(abs(hut.x)<.04 && abs(hut.y)<.11){
      float evening=mod(time,43.);
      float lamp=smoothstep(9.,10.4,evening)*(1.-smoothstep(28.,30.,evening));
      vec2 pane = abs(vec2(abs(hut.x)-.0023,hut.y));
      float glass=1.-smoothstep(.0014,.0023,max(pane.x,pane.y*.86));
      float halo=exp(-length(hut)*147.);
      float shimmer=.53+.38*sin(uv.y*487.+time*1.85+sin(uv.y*193.));
      float path=exp(-abs(hut.x)*156.)*smoothstep(-.105,-.024,hut.y)*step(hut.y,-.029);
      color+=vec3(1.,.46,.13)*lamp*(.97*glass+.32*halo+path*shimmer*.48);
    }
    vec3 glint = mix(vec3(.53,.36,.18),vec3(.26,.39,.59),moon);
    color += lake * (glint * max(shine,0.) + color * .65 * min(shine,0.));
    gl_FragColor = vec4(color,1.);
  }`

class PaintingLoader extends THREE.TextureLoader {
  override load(
    ...[url, done, progress, fail]: Parameters<THREE.TextureLoader['load']>
  ) {
    return super.load(url, done, progress, () =>
      super.load('/valley.webp', done, progress, fail),
    )
  }
}

if (typeof window !== 'undefined')
  useLoader.preload(PaintingLoader, '/valley.avif')

const sunColor = new THREE.Color('#ffe9c3')
const moonColor = new THREE.Color('#86acff')
const warmRim = new THREE.Color('#ffaf78')
const coolRim = new THREE.Color('#82c8ff')

export function Valley({
  reduced,
  night,
  ripples,
}: {
  ripples: Ripples
  reduced: boolean
  night: boolean
}) {
  const invalidate = useThree((state) => state.invalidate)
  const progress = useRef(Number(night))
  const keyLight = useRef<THREE.DirectionalLight>(null)
  const rim = useRef<THREE.DirectionalLight>(null)
  const painting = useLoader(PaintingLoader, '/valley.avif')
  const shader = useRef<THREE.ShaderMaterial>(null)
  const initial = useMemo(
    () => ({
      painting: { value: painting },
      offset: { value: new THREE.Vector2() },
      unproject: { value: new THREE.Matrix4() },
      aspect: { value: 1 },
      moon: { value: 0 },
      discHeight: { value: 0 },
      daylight: { value: 1 },
      phone: { value: 0 },
      time: { value: 0 },
      ...ripples.uniforms(),
    }),
    [painting, ripples],
  )
  useFrame(({ size, pointer, camera }, delta) => {
    const dt = Math.min(delta, 0.05)
    const uniforms = shader.current!.uniforms
    camera.updateMatrixWorld()
    uniforms.unproject.value
      .extractRotation(camera.matrixWorld)
      .multiply(camera.projectionMatrixInverse)
    const target = Number(night)
    if (progress.current !== target || uniforms.moon.value !== target) {
      const next = reduced ? target : advanceSky(progress.current, night, delta)
      progress.current = next
      const { dusk, height, light } = skyPosition(next)
      uniforms.moon.value = dusk
      uniforms.discHeight.value = height
      uniforms.daylight.value = light
      keyLight.current!.color.lerpColors(sunColor, moonColor, dusk)
      keyLight.current!.intensity = (2.2 - 1.2 * dusk) * (0.64 + 0.36 * light)
      rim.current!.color.lerpColors(warmRim, coolRim, dusk)
      rim.current!.intensity = 2.4 + 1.1 * light
      if (next !== target) invalidate()
    }
    uniforms.aspect.value = size.width / size.height
    uniforms.phone.value = Number(
      (size.width < 700 || size.width / size.height <= 0.94) &&
        size.height > 500,
    )
    if (!reduced) {
      uniforms.time.value += dt
      ripples.advance(dt)
      if (ripples.count) invalidate()
    } else ripples.count = 0
    ripples.sync(uniforms)
    const v = uniforms.offset.value
    v.x = THREE.MathUtils.damp(
      v.x,
      reduced ? 0 : pointer.x * 0.018 + (camera.position.x + 6.5) * 0.004,
      3,
      dt,
    )
  }, -0.5)
  return (
    <>
      <directionalLight
        ref={keyLight}
        position={[-3, 6, 5]}
        intensity={2.2}
        color="#ffe9c3"
      />
      <directionalLight
        ref={rim}
        position={[4, 4, -5]}
        intensity={3.5}
        color="#ffaf78"
      />
      <mesh frustumCulled={false} renderOrder={-20}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          depthTest={false}
          depthWrite={false}
          ref={shader}
          uniforms={initial}
          vertexShader={skyVertex}
          fragmentShader={landscape}
        />
      </mesh>
      <mesh
        rotation-x={-Math.PI / 2}
        position-y={waterLevel}
        renderOrder={-10}
        onClick={({ point, delta }) => {
          if (reduced || delta > 6) return
          ripples.add(point.x, point.z)
          invalidate()
        }}
      >
        <planeGeometry args={[64, 64]} />
        <meshBasicMaterial colorWrite={false} />
      </mesh>
    </>
  )
}

export function ReflectionMaterial({
  reduced,
  stone = false,
  ripples,
}: {
  ripples: Ripples
  reduced: boolean
  stone?: boolean
}) {
  const ref = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      stone: { value: stone },
      ...ripples.uniforms(),
    }),
    [stone, ripples],
  )
  useFrame((_, dt) => {
    if (!ref.current) return
    const u = ref.current.uniforms
    ripples.sync(u)
    if (!reduced) u.time.value += Math.min(dt, 0.05)
  })
  return (
    <shaderMaterial
      ref={ref}
      transparent
      polygonOffset
      polygonOffsetFactor={-1}
      polygonOffsetUnits={-1}
      depthWrite={false}
      uniforms={uniforms}
      vertexShader={`
        varying vec2 coord;
        varying vec2 surface;
        void main(){
          coord = uv-.5;
          vec4 world = vec4(position,1.);
          #ifdef USE_INSTANCING
            world = instanceMatrix*world;
          #endif
          world = modelMatrix*world;
          surface = world.xz;
          gl_Position = projectionMatrix*viewMatrix*world;
        }`}
      fragmentShader={`
        ${waterMotion}
        varying vec2 coord;
        varying vec2 surface;
        uniform float time;
        uniform bool stone;
        void main(){
          float r=length(coord);
          if (r > .491) discard;
          vec3 field = rippleCount > 0 ? rippleAt(surface) : vec3(0.);
          float wave = waveAt(surface,time) + 2.4 * field.x;
          float d = r+.007*wave;
          vec2 direction = normalize(cameraPosition.xz - surface);
          vec2 radial = vec2(coord.x,-coord.y);
          float along = dot(direction,radial);
          float facing = abs(along)/max(r,.001);
          float light = 1.-smoothstep(.08,.48,d);
          float phase = (d-time*.018)*78.;
          float ripple = (stone ? .36 : .62) * pow(.5+.5*sin(phase),15.) * smoothstep(.12,.28,d);
          ripple *= smoothstep(.1,.77,facing) * (.72 + .21*wave);
          float glow = stone ? 0. : .78*(1.-smoothstep(.01,.22,r));
          vec3 tint = mix(vec3(.062,.018,.044),vec3(1.,.32,.064),glow);
          float alpha = light*(.94+ripple*.3);
          if (!stone && along>0.) {
            float crosswise = dot(direction,vec2(radial.y,-radial.x));
            float trail = 1.-smoothstep(.012,.135,abs(crosswise+.021*wave));
            trail *= (1.-smoothstep(.19,.47,r))*(.67+.28*sin(phase+wave));
            tint += vec3(1.45,.51,.063)*trail;
            alpha = max(alpha,trail);
          }
          float shine = .52*field.x + .32*dot(direction,field.yz);
          tint += vec3(.53,.36,.18) * max(shine,0.) + tint * .65 * min(shine,0.);
          gl_FragColor=vec4(mix(tint,vec3(1.,.67,.34),ripple),alpha);
        }`}
    />
  )
}

function leafShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.65)
  shape.bezierCurveTo(-0.65, -0.14, -0.34, 0.47, 0.06, 0.96)
  shape.bezierCurveTo(0.37, 0.42, 0.61, -0.19, 0, -0.65)
  return shape
}

const leafVertex = `
  ${breeze}
  uniform float time;
  void main(){
    float i = float(gl_InstanceID);
    float a = i*2.39996;
    float r = 3.+mod(i*7.79,6.);
    float y = mod(i*4.51 + time*(.28+mod(i,5.)*.038),9.);
    vec3 center = vec3(sin(a)*r+sin(a+y*1.5)*.65,7.5-y,cos(a)*r+sin(y+a));
    float wind=gust(center,time);
    center.xz+=wind*vec2(.54,-.29);
    vec3 angles = a+vec3(time*.83,sin(y*2.),time*.52+wind);
    vec3 c = cos(angles), s = sin(angles);
    vec3 p = position*(.038+.018*mod(i,4.))*min(1.,(9.-y)*3.);
    p.xy = mat2(c.z,s.z,-s.z,c.z)*p.xy;
    p.xz = mat2(c.y,-s.y,s.y,c.y)*p.xz;
    p.yz = mat2(c.x,s.x,-s.x,c.x)*p.yz;
    gl_Position = projectionMatrix*modelViewMatrix*vec4(center+p,1.);
  }
`

export function Leaves({ reduced }: { reduced: boolean }) {
  const shader = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ time: { value: 0 } }), [])
  const shape = useMemo(() => leafShape(), [])
  useFrame((_, dt) => {
    if (shader.current && !reduced)
      shader.current.uniforms.time.value += Math.min(0.05, dt)
  })
  return (
    <instancedMesh frustumCulled={false} args={[undefined, undefined, 58]}>
      <shapeGeometry args={[shape, 5]} />
      <shaderMaterial
        ref={shader}
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={leafVertex}
        fragmentShader="void main(){gl_FragColor=vec4(.929,.6,.259,1.);}"
      />
    </instancedMesh>
  )
}
