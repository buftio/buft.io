import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { projectPosition, projects, waterLevel } from '@/lib/projects'
import { rippleMotion, type Ripples } from './ripples'
import type { LakeSky } from './sunset'

function padBeds() {
  const points: number[] = []
  // Leave the camera-facing side of each blossom open for its reflection.
  projects.forEach((_, i) => {
    const [x, , z] = projectPosition(i)
    for (let j = 0; j < 6; j++) {
      const phase = i * 51.82 + j * 3.1
      const a = Math.atan2(x, z) + 1.13 + j * 0.78 + 0.16 * Math.cos(phase)
      const r = 0.59 + 0.35 * Math.sin(phase * 1.7)
      const size = 0.18 + 0.14 * Math.cos(j * 2.3 + i)
      points.push(
        x + r * Math.sin(a),
        z + r * Math.cos(a),
        Math.max(size, 0.096),
        phase,
      )
    }
  })
  return new Float32Array(points)
}

const vertex = `
  ${rippleMotion}
  attribute vec4 pad;
  uniform float time;
  uniform float dawn;
  varying vec2 p;
  varying float id;
  varying float angle;
  void main(){
    id = pad.w;
    angle = id + .09*sin(time*.55+id);
    p = position.xy*2.2;
    vec2 offset = mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
    vec2 center = pad.xy + .021*vec2(sin(id+time*.64),cos(id+time*.49));
    if(dawn<.77) {
      float open=smoothstep(.37,.68,dawn+.075*sin(id));
      offset*=open;
      center+=vec2(sin(id),cos(id))*(1.-open)*1.63;
    }
    float level=.011+.004*sin(id+time*1.6);
    if(rippleCount>0) {
      vec3 swell=rippleAt(center);
      center-=.043*swell.yz;
      level=max(.003,level+.052*swell.x+.034*dot(offset,swell.yz));
    }
    gl_Position=projectionMatrix*modelViewMatrix*vec4(center.x+offset.x*pad.z,
      level,center.y+offset.y*pad.z,1.);
  } `

const fragment = `
  varying vec2 p;
  varying float id;
  varying float angle;
  uniform float moon;
  void main() {
    vec2 d = vec2(p.x,p.y*1.06);
    float a = atan(d.y,d.x);
    float r = length(d)+.028*sin(a*7.+id)+.014*sin(a*15.);
    float lip = smoothstep(.89,1.,r);
    if (r>1.04 || (d.x>.0 && abs(d.y)<.16*d.x*d.x)) discard;
    float nerve = smoothstep(.92,1.,cos(12.*a+.46*r));
    float notch = smoothstep(.97,1.,cos(28.*a-.7*r));
    vec3 moss = mix(vec3(.137,.224,.201),vec3(.42,.36,.165),.5+.5*sin(id));
    float sheen = .62+.38*sin(a+angle);
    vec3 color = moss*(.65+.38*r+.18*nerve+.09*notch);
    color += vec3(.74,.36,.124)*lip*sheen*sheen;
    color = mix(color, color*vec3(.43,.69,1.11),moon);
    float drop = length(d-vec2(.39,-.23));
    color += vec3(.82,.66,.33)*(1.-smoothstep(.019,.118,drop))*step(0.,sin(id));
    gl_FragColor=vec4(color,1.);
  }`

export function Shallows({ sky, ripples }: { sky: LakeSky; ripples: Ripples }) {
  const pads = useMemo(() => padBeds(), [])
  const uniforms = useMemo(
    () => ({ ...sky, ...ripples.uniforms() }),
    [sky, ripples],
  )
  const ref = useRef<THREE.ShaderMaterial>(null)
  useFrame(() => {
    const u = ref.current!.uniforms
    u.dawn.value = sky.dawn.value
    u.time.value = sky.time.value
    u.moon.value = sky.moon.value
    ripples.sync(u)
  })
  return (
    <instancedMesh
      args={[undefined, undefined, pads.length / 4]}
      position-y={waterLevel}
      frustumCulled={false}
    >
      <planeGeometry>
        <instancedBufferAttribute attach="attributes-pad" args={[pads, 4]} />
      </planeGeometry>
      <shaderMaterial
        ref={ref}
        uniforms={uniforms}
        side={THREE.DoubleSide}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </instancedMesh>
  )
}
