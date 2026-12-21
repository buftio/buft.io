'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type * as THREE from 'three'
import { windMap, waterMotion } from './water'
import { rippleMotion, type Ripples } from './ripples'
import { bloomsUniform, projectLightUniform } from './lotus/state'

export type Echo = {
  trace: (
    camera: THREE.Camera,
    size: { width: number; height: number },
    missing: Float32Array,
  ) => void
}

export function ReflectionMaterial({
  echo,
  reduced,
  stone = false,
  arrival,
  lights,
  blooms,
  ripples,
}: {
  echo?: Echo
  ripples: Ripples
  reduced: boolean
  stone?: boolean
  arrival?: { value: number }
  lights?: { value: Float32Array }
  blooms?: { value: Float32Array }
}) {
  const ref = useRef<THREE.ShaderMaterial>(null)
  const material = useMemo(
    () => ({
      uniforms: {
        time: { value: 0 },
        arrival: arrival ?? { value: 1 },
        stone: { value: stone },
        windMap: { value: windMap },
        ...(lights && blooms
          ? {
              projectLight: lights,
              blooms,
              missing: { value: new Float32Array(2) },
            }
          : {}),
        ...ripples.uniforms(),
      },
    }),
    [stone, ripples, lights, blooms, arrival],
  )
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    if (lights) invalidate()
  }, [echo, lights, invalidate])
  useFrame(({ camera, size }, dt) => {
    if (!ref.current) return
    const u = ref.current.uniforms
    if (lights) {
      if (echo) echo.trace(camera, size, u.missing.value)
      else u.missing.value[1] = 0
    }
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
      args={[material]}
      vertexShader={`
        varying vec2 coord;
        varying vec2 surface;
        varying vec3 gleam;
        #ifdef USE_INSTANCING
          uniform vec2 missing;
          ${projectLightUniform}
          ${bloomsUniform}
        #endif
        void main(){
          gleam=vec3(1.,.32,.064);
          coord = uv-.5;
          vec4 world = vec4(position,1.);
          #ifdef USE_INSTANCING
            vec4 lamp=projectLight[gl_InstanceID];
            gleam=mix(gleam,lamp.rgb,max(lamp.a,blooms[gl_InstanceID].z));
            if(gl_InstanceID==int(missing.x))gleam=mix(gleam,vec3(.004,.014,.052),missing.y);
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
        uniform float arrival;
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
          if(stone)alpha*=smoothstep(.02,.38,arrival);
          gl_FragColor=vec4(mix(tint,vec3(1.,.67,.34),ripple),alpha);
        }`}
    />
  )
}
