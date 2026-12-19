'use client'

import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { windMap, waterMotion } from './water'
import { Lanterns } from './lanterns'
import { atmosphere, frameSky, type LakeSky } from './sunset'
import { breeze } from './reeds'
import { rippleMotion, type Ripples } from './ripples'
import { advanceSky, skyMotion, skyPosition } from './daylight'
import { displayClock } from '../components/three/ambient-frames'
import { projects, waterLevel } from '@/lib/projects'

const skyVertex = `
  varying vec2 coord;
  varying vec3 sightline;
  uniform mat4 unproject;
  void main() {
    coord = uv;
    gl_Position = vec4(position.xy,1.,1.);
    sightline = (unproject * gl_Position).xyz;
  }`

const landscape = `
  ${rippleMotion}
  ${waterMotion}
  varying vec2 coord;
  varying vec3 sightline;
  uniform sampler2D painting;
  uniform vec4 crop;
  uniform float time;
  uniform float shore;
  uniform float moon;
  ${skyMotion}
  ${atmosphere}
  void main() {
    vec2 uv = coord*crop.xy+crop.zw;
    uv.y -= min(shore, uv.y * .36);
    float lake = smoothstep(.0,.15,.457-uv.y);
    bool water = lake > 0. && sightline.y < 0.;
    vec2 skyUV = uv;
    float shine = 0.;
    vec2 p = vec2(0.);
    vec2 tilt = vec2(0.);
    vec2 wind = vec2(0.);
    float wave = 0.;
    if (water) {
      p = cameraPosition.xz + sightline.xz * ((${waterLevel} - cameraPosition.y) / sightline.y);
      wave = waveAt(p,time);
      wind = windAt(p,time);
      uv += lake * (vec2(.0007*wave,.0005*sin(p.y*8. + time + wave)) + wind*vec2(.0014,.0022));
      if (rippleCount > 0) {
        vec3 field = rippleAt(p);
        tilt = (viewMatrix * vec4(field.y,0.,field.z,0.)).xz;
        shine = (.52*field.x + .32*tilt.y) * (1. + .19*wave);
        uv += lake * vec2(.003,.008) * tilt;
      }
    }
    vec3 color = texture2D(painting, uv).rgb;
    if (water) {
      float incidence = -normalize(sightline).y;
      float nearWater = smoothstep(.12,.53,incidence);
      // Reflect the painting around its tree line, broken by the local slope.
      float elevation = .457-skyUV.y;
      vec2 mirror = vec2(skyUV.x,.457+elevation);
      mirror += vec2(.013,.051) * (wind+tilt+vec2(.12,.23)*wave);
      vec3 skyColor = textureLod(painting,mirror,2.45).rgb;
      vec3 deep = vec3(.087,.043,.119);
      color = mix(color, skyColor, lake*(.30+.13*nearWater));
      color = mix(color, deep, lake*(.045+.32*nearWater));
    }
    if (discHeight != 0.) color = movingSky(uv,color);
    if (moon>0.) {
      float value=dot(color,vec3(.36,.52,.12));
      vec3 dusk=mix(vec3(.024,.032,.106), vec3(.22,.45,.86),value*value);
      dusk+=vec3(.18,.24,.31)*value*value*value;
      dusk+=vec3(.64,.51,.32)*smoothstep(.68,.89,value);
      float lights=smoothstep(.51,.79,value)*smoothstep(.76,.82,uv.x)*(1.-smoothstep(.58,.63,uv.y));
      color=mix(color,mix(dusk,color,lights),moon);
    }
    color = veil(color,uv);
    if (water) {
      vec3 surface = vec3(p.x,${waterLevel},p.y);
      color=mix(color,reflectedLight(color,uv,surface,wave,tilt,wind),lake);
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

export function clearPainting() {
  useLoader.clear(PaintingLoader, '/valley.avif')
}

const sunColor = new THREE.Color('#ffe9c3')
const moonColor = new THREE.Color('#86acff')
const warmRim = new THREE.Color('#ffaf78')
const coolRim = new THREE.Color('#82c8ff')

export function Valley({
  sky,
  reduced,
  night,
  ripples,
}: {
  sky: LakeSky
  ripples: Ripples
  reduced: boolean
  night: boolean
}) {
  const invalidate = useThree((state) => state.invalidate)
  const progress = useRef(Number(night))
  const drift = useRef(0)
  const keyLight = useRef<THREE.DirectionalLight>(null)
  const rim = useRef<THREE.DirectionalLight>(null)
  const painting = useLoader(PaintingLoader, '/valley.avif')
  const shader = useRef<THREE.ShaderMaterial>(null)
  const tapped = useRef(false)
  const swell = useMemo(
    () => displayClock(invalidate, () => ripples.count > 0),
    [invalidate, ripples],
  )
  useEffect(() => swell.stop, [swell])
  const initial = useMemo(
    () => ({
      painting: { value: painting },
      windMap: { value: windMap },
      unproject: { value: new THREE.Matrix4() },
      ...sky,
      ...ripples.uniforms(),
    }),
    [painting, ripples, sky],
  )
  useFrame(({ size, pointer, camera }, delta) => {
    const dt = Math.min(delta, 0.05)
    const uniforms = shader.current!.uniforms
    uniforms.shore.value = sky.shore.value
    camera.updateMatrixWorld()
    uniforms.unproject.value
      .extractRotation(camera.matrixWorld)
      .multiply(camera.projectionMatrixInverse)
    const target = Number(night)
    if (progress.current !== target || uniforms.moon.value !== target) {
      const next = reduced ? target : advanceSky(progress.current, night, delta)
      progress.current = next
      const { dusk, height, light } = skyPosition(next)
      sky.moon.value = uniforms.moon.value = dusk
      sky.discHeight.value = uniforms.discHeight.value = height
      sky.daylight.value = uniforms.daylight.value = light
      keyLight.current!.color.lerpColors(sunColor, moonColor, dusk)
      keyLight.current!.intensity = (2.2 - 1.2 * dusk) * (0.64 + 0.36 * light)
      rim.current!.color.lerpColors(warmRim, coolRim, dusk)
      rim.current!.intensity = 2.4 + 1.1 * light
      if (next !== target) invalidate()
    }
    if (!reduced) {
      uniforms.time.value += dt
      ripples.advance(dt)
      if (!ripples.count) tapped.current = false
      else if (tapped.current) invalidate()
      else swell.start()
    } else ripples.count = 0
    sky.time.value = uniforms.time.value
    ripples.sync(uniforms)
    drift.current = THREE.MathUtils.damp(
      drift.current,
      reduced ? 0 : pointer.x * 0.018 + (camera.position.x + 6.5) * 0.004,
      3,
      dt,
    )
    frameSky(sky, size.width / size.height, drift.current)
    uniforms.crop.value.copy(sky.crop.value)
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
      <Lanterns frame={sky} />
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
          ripples.tap(point.x, point.z)
          tapped.current = true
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
  lights,
  blooms,
  ripples,
}: {
  ripples: Ripples
  reduced: boolean
  stone?: boolean
  lights?: { value: Float32Array }
  blooms?: { value: Float32Array }
}) {
  const ref = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      stone: { value: stone },
      windMap: { value: windMap },
      ...(lights && blooms ? { lantern: lights, blooms } : {}),
      ...ripples.uniforms(),
    }),
    [stone, ripples, lights, blooms],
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
        varying vec3 gleam;
        #ifdef USE_INSTANCING
          uniform vec3 lantern[${projects.length}];
          uniform vec4 blooms[${projects.length}];
        #endif
        void main(){
          gleam=vec3(1.,.32,.064);
          coord = uv-.5;
          vec4 world = vec4(position,1.);
          #ifdef USE_INSTANCING
            gleam=mix(gleam,lantern[gl_InstanceID],blooms[gl_InstanceID].z);
            world.xyz *= blooms[gl_InstanceID].x;
            world = instanceMatrix*world;
          #endif
          world = modelMatrix*world;
          surface = world.xz;
          gl_Position = projectionMatrix*viewMatrix*world;
        }`}
      fragmentShader={`
        ${rippleMotion}
        ${waterMotion}
        varying vec2 coord;
        varying vec2 surface;
        varying vec3 gleam;
        uniform float time;
        uniform bool stone;
        void main(){
          float r=length(coord);
          if (r > .491) discard;
          vec3 field = rippleCount > 0 ? rippleAt(surface) : vec3(0.);
          float wave = waveAt(surface,time) + 2.4 * field.x;
          vec2 wind = windAt(surface,time);
          float d = r+.007*wave+.014*wind.y;
          vec2 direction = normalize(cameraPosition.xz - surface);
          vec2 radial = vec2(coord.x,-coord.y);
          float along = dot(direction,radial);
          float facing = abs(along)/max(r,.001);
          float light = 1.-smoothstep(.08,.48,d);
          float phase = (d-time*.018)*78.;
          float ripple = (stone ? .36 : .62) * pow(.5+.5*sin(phase),15.) * smoothstep(.12,.28,d);
          ripple *= smoothstep(.1,.77,facing) * clamp(.48 + .22*wave + .34*wind.x,0.,1.);
          float glow = stone ? 0. : .78*(1.-smoothstep(.01,.22,r));
          vec3 tint = mix(vec3(.062,.018,.044),gleam,glow);
          float alpha = light*(.94+ripple*.3);
          if (!stone && along>0.) {
            float crosswise = dot(direction,vec2(radial.y,-radial.x));
            float trail = 1.-smoothstep(.009,.091,abs(crosswise+.019*wave+.075*wind.x));
            trail *= smoothstep(0.,.065,along);
            trail *= (1.-smoothstep(.21,.48,r))*smoothstep(-.78,.84,wind.y+.47*sin(phase+wave));
            tint += 1.62*gleam*trail;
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
  ${rippleMotion}
  varying vec2 local;
  varying float sunward;
  uniform float time;
  void main(){
    float i = float(gl_InstanceID);
    float a = i*2.39996;
    float r = 3.+mod(i*7.79,6.);
    float age=mod(i*4.51 + time*(.28+mod(i,5.)*.038),10.5);
    float waterContact=7.5 - (${waterLevel}) - .014;
    float y=min(age,waterContact);
    vec3 center = vec3(sin(a)*r+sin(a+y*1.5)*.65,7.5-y,cos(a)*r+sin(y+a));
    local=position.xy;
    sunward=.5+.5*sin(a+y*2.3);
    float wind=gust(center,time);
    float landed=smoothstep(waterContact-.326,waterContact,y);
    center.xz+=wind*vec2(.54,-.29)*(1.-.93*landed);
    center.xz+=(age-y)*vec2(.23,-.084);
    if (landed>0. && rippleCount>0) {
      vec3 swell=rippleAt(center.xz);
      center.xz-=swell.yz*.061*landed;
      center.y+=max(-.011,swell.x*.053)*landed;
    }
    vec3 angles = a+vec3(time*.83,sin(y*2.),time*.52+wind);
    vec3 c = cos(angles), s = sin(angles);
    vec3 p=position*(.038+.018*mod(i,4.))*(1.-smoothstep(10.,10.5,age));
    vec3 floating=vec3(mat2(cos(a+age),sin(a+age),-sin(a+age),cos(a+age))*p.xy,0.).xzy;
    p.xy = mat2(c.z,s.z,-s.z,c.z)*p.xy;
    p.xz = mat2(c.y,-s.y,s.y,c.y)*p.xz;
    p.yz = mat2(c.x,s.x,-s.x,c.x)*p.yz;
    gl_Position = projectionMatrix*modelViewMatrix*vec4(center+mix(p,floating,landed),1.);
  }
`

export function Leaves({
  reduced,
  ripples,
}: {
  reduced: boolean
  ripples: Ripples
}) {
  const shader = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ time: { value: 0 }, ...ripples.uniforms() }),
    [ripples],
  )
  const shape = useMemo(() => leafShape(), [])
  useFrame((_, dt) => {
    const u = shader.current!.uniforms
    ripples.sync(u)
    if (!reduced) u.time.value += Math.min(0.05, dt)
  })
  return (
    <instancedMesh frustumCulled={false} args={[undefined, undefined, 58]}>
      <shapeGeometry args={[shape, 5]} />
      <shaderMaterial
        ref={shader}
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={leafVertex}
        fragmentShader={`
          varying vec2 local;
          varying float sunward;
          void main(){
            vec3 ochre=mix(vec3(.48,.105,.045),vec3(1.,.68,.25),sunward);
            float vein = abs(local.x-.036*local.y);
            float hue = 1.+.22*local.y+.21*local.x+.19*(1.-smoothstep(.0,.037,vein));
            gl_FragColor=vec4(ochre*hue,1.);
          }`}
      />
    </instancedMesh>
  )
}
