import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { LakeSky } from './sunset'
import { waterLevel } from '@/lib/projects'
import { windMap, waterMotion } from './water'

export const breeze = `
  float gust(vec3 p, float t) {
    float front = mod(t,23.) - 8. + p.z*.59 - p.x*.28;
    return 1.-smoothstep(.08,1.18,abs(front));
  }
`

function sedge() {
  const indices: number[] = []
  const vertices: number[] = [],
    colors: number[] = []
  const foot = new THREE.Color('#341725')
  const ochre = new THREE.Color('#ffb453')
  const red = new THREE.Color('#ca4922')
  let seed = 502
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let tuft = 0; tuft < 86; tuft++) {
    const angle = tuft * 2.3999
    const r = 1.19 + random() * 0.53
    const seat = tuft >= 45
    const z = seat ? -0.36 - random() * 0.96 : Math.cos(angle) * r - 0.36
    const x = seat
      ? 0.19 + Math.sin(angle) * (0.075 - 0.55 * z)
      : Math.sin(angle) * r - 0.11
    const h = 0.12 + random() ** 2 * 0.42
    for (let blade = 0; blade < (seat ? 11 : 24); blade++) {
      const a = random() * Math.PI * 2,
        reach = random() * (seat ? 0.066 : 0.29)
      const dx = Math.sin(a),
        dz = Math.cos(a)
      const u = x + dx * reach,
        v = z + dz * reach
      const root = seat ? 2.42 + 0.17 * v + 0.05 * u : 0
      const pressure = seat
        ? 1 - THREE.MathUtils.smoothstep(Math.abs(u - 0.19), 0.12, 0.56)
        : 0
      const height = seat
        ? 0.075 + (0.079 + random() * 0.147) * (1 - pressure)
        : h * (0.16 + random())
      const bend = seat ? 0.065 + pressure * 0.122 : random() * 0.19
      const midX = u + dx * bend * 0.24,
        midZ = v + dz * bend * 0.24
      const w = seat ? 0.011 : 0.009 + random() * 0.013
      const end = seat
        ? ochre.clone().lerp(foot, 0.26 + random() * 0.64)
        : random() > 0.77
          ? ochre
          : red
      const mid = foot.clone().lerp(end, 0.08 + random() * 0.12)
      const i = vertices.length / 3
      indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2, i + 2, i + 3, i + 4)
      vertices.push(
        u - dz * w,
        root,
        v + dx * w,
        u + dz * w,
        root,
        v - dx * w,
        midX - dz * w * 0.6,
        root + height * 0.61,
        midZ + dx * w * 0.6,
        midX + dz * w * 0.6,
        root + height * 0.61,
        midZ - dx * w * 0.6,
        u + dx * bend,
        root + height,
        v + dz * bend,
      )
      for (const c of [foot, foot, mid, mid, end]) colors.push(c.r, c.g, c.b)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(vertices, 3),
  )
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

const vertex = `
  uniform float time;
  uniform float arrival;
  varying vec3 tint;
  #ifdef MIRROR
    ${waterMotion}
    varying float opacity;
    varying vec2 surface;
  #endif
  ${breeze}
  void main() {
    vec3 p=position;
    float h=p.y>1. ? max(0.,p.y-2.42-.17*p.z-.05*p.x) : p.y;
    float start = p.y>1. ? .42 : .20;
    float sprout = smoothstep(start,start+.23,arrival-.1*fract(float(gl_VertexID/5)*.618));
    p.y -= h*(1.-sprout);
    h *= sprout;
    float wind=gust(p,time);
    p.x+=h*h*(.21*sin(p.z*3.+p.x*2.+time*1.6)+.59*wind);
    p.z-=h*h*.32*wind;
    p.y-=h*h*.12*wind;
    if (sprout==0.) {gl_Position=vec4(2.,2.,2.,1.);return;}
    tint=color;
    #ifdef MIRROR
      if (p.y>1.) {
        gl_Position=vec4(2.,2.,2.,1.);
        return;
      }
      // Project each inverted blade back onto the plane of the lake.
      float height = cameraPosition.y - modelMatrix[3].y;
      p.xz=mix(p.xz,cameraPosition.xz,p.y/(height+p.y));
      vec2 windSlope=windSlopeAt(p.xz,time);
      p.xz+=p.y*windSlope*.31;
      surface=p.xz;
      opacity=(1.-smoothstep(.04,.47,p.y))*.55;
      p.y=0.;
    #endif
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`

export function Reeds({ sky }: { sky: LakeSky }) {
  const geometry = useMemo(() => sedge(), [])
  const ref = useRef<THREE.ShaderMaterial>(null)
  const mirror = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      time: sky.time,
      arrival: sky.arrival,
      windMap: { value: windMap },
    }),
    [sky],
  )
  useFrame(() => {
    ref.current!.uniforms.arrival.value =
      mirror.current!.uniforms.arrival.value = sky.arrival.value
    ref.current!.uniforms.time.value = mirror.current!.uniforms.time.value =
      sky.time.value
  })
  return (
    <group position-y={waterLevel + 0.005}>
      <mesh geometry={geometry}>
        <shaderMaterial
          vertexColors
          side={THREE.DoubleSide}
          ref={ref}
          uniforms={uniforms}
          vertexShader={vertex}
          fragmentShader={`varying vec3 tint;
          void main(){
            gl_FragColor=vec4(tint,1.);
            #include <colorspace_fragment>
          }`}
        />
      </mesh>
      <mesh geometry={geometry} renderOrder={-1}>
        <shaderMaterial
          ref={mirror}
          transparent
          forceSinglePass
          depthWrite={false}
          vertexColors
          side={THREE.DoubleSide}
          uniforms={uniforms}
          defines={{ MIRROR: 1 }}
          vertexShader={vertex}
          fragmentShader={`
            varying vec3 tint;
            varying float opacity;
            varying vec2 surface;
            uniform float time;
            ${waterMotion}
            void main(){
              float broken = 1.-smoothstep(.04,.55,windAt(surface,time).y);
              gl_FragColor=vec4(tint,opacity*broken);
              #include <colorspace_fragment>
            }`}
        />
      </mesh>
    </group>
  )
}
