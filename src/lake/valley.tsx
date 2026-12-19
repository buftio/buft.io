'use client'

import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { windMap, waterMotion } from './water'
import { Lanterns } from './lanterns'
import { atmosphere, frameSky, type LakeSky } from './sunset'
import { rippleMotion, type Ripples } from './ripples'
import { advanceSky, skyMotion, skyPosition } from './daylight'
import { displayClock } from '../three/canvas/frames'
import { frameOrder } from './order'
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

const landscape = `
  ${rippleMotion}
  ${waterMotion}
  varying vec2 coord;
  varying vec3 sightline;
  uniform sampler2D painting;
  uniform vec4 crop;
  uniform float time;
  uniform float shore;
  uniform float dawn;
  uniform float island;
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
    if (dawn < 1.) {
      vec2 offset = (skyUV-vec2(.6574,.6825+discHeight))*vec2(2.,1.);
      float radius = length(offset);
      float fire = max(color.r,color.b);
      float threshold = min(.64,radius)*.46 + (1.-fire)*.35;
      float reveal = smoothstep(threshold-.06,threshold+.34,dawn);
      vec3 amber = mix(vec3(1.,.46,.13),vec3(.35,.62,1.),moon);
      vec3 dark = vec3(.065,.043,.104) + amber*.34*exp(-radius*6.);
      float flare = (1.-smoothstep(.4,.95,dawn))*exp(-radius*4.);
      float disc = (1.-smoothstep(.124,.13,radius))*smoothstep(.46,.9,fire);
      dark += mix(vec3(1.,.77,.34),vec3(.39,.64,1.),moon)*disc;
      color = mix(dark,color,reveal) + amber*flare*.48;
    }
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
  home,
  island,
  onDraw,
  ripples,
}: {
  sky: LakeSky
  ripples: Ripples
  reduced: boolean
  night: boolean
  home: boolean
  island: boolean
  onDraw?: () => void
}) {
  const invalidate = useThree((state) => state.invalidate)
  const progress = useRef(Number(night))
  const light = useRef({ last: 0, duration: 0 })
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
      island: { value: 0 },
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
    // Water can draw before the models. Spend only the remaining part of
    // the reveal when the island arrives, even if both draw on frame one.
    if (reduced || !home) sky.dawn.value = 1
    else if (!onDraw && sky.dawn.value < 1) {
      const now = performance.now()
      const clock = light.current
      // On a fast first draw, keep the whole sweep to a short beat.
      clock.duration ||= THREE.MathUtils.clamp(now * 0.65, 300, 830)
      const step = (now - (clock.last || now)) / clock.duration
      const target = island ? 1 : 0.66
      sky.dawn.value = Math.min(target, sky.dawn.value + step)
      clock.last = sky.dawn.value === target ? 0 : now
      if (clock.last) invalidate()
    }
    uniforms.dawn.value = sky.dawn.value
    uniforms.island.value = Number(island)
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
  }, frameOrder.valley)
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
      <mesh frustumCulled={false} renderOrder={-20} onAfterRender={onDraw}>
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
