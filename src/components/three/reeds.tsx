import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function sedge() {
  const vertices: number[] = [],
    colors: number[] = []
  const foot = new THREE.Color('#341725')
  const ochre = new THREE.Color('#ffb453')
  const red = new THREE.Color('#ca4922')
  let seed = 502
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let tuft = 0; tuft < 45; tuft++) {
    const angle = tuft * 2.3999
    const r = 1.19 + random() * 0.53
    const x = Math.sin(angle) * r - 0.11,
      z = Math.cos(angle) * r - 0.36
    const h = 0.12 + random() ** 2 * 0.42
    for (let blade = 0; blade < 24; blade++) {
      const a = random() * Math.PI * 2,
        reach = random() * 0.29
      const dx = Math.sin(a),
        dz = Math.cos(a)
      const u = x + dx * reach,
        v = z + dz * reach
      const height = h * (0.16 + random())
      const bend = random() * 0.19
      const midX = u + dx * bend * 0.24,
        midZ = v + dz * bend * 0.24
      const w = 0.009 + random() * 0.013
      const end = random() > 0.77 ? ochre : red
      const mid = foot.clone().lerp(end, 0.08 + random() * 0.12)
      vertices.push(
        u - dz * w,
        0,
        v + dx * w,
        u + dz * w,
        0,
        v - dx * w,
        midX - dz * w * 0.6,
        height * 0.61,
        midZ + dx * w * 0.6,
        u + dz * w,
        0,
        v - dx * w,
        midX + dz * w * 0.6,
        height * 0.61,
        midZ - dx * w * 0.6,
        midX - dz * w * 0.6,
        height * 0.61,
        midZ + dx * w * 0.6,
        midX - dz * w * 0.6,
        height * 0.61,
        midZ + dx * w * 0.6,
        midX + dz * w * 0.6,
        height * 0.61,
        midZ - dx * w * 0.6,
        u + dx * bend,
        height,
        v + dz * bend,
      )
      for (const c of [foot, foot, mid, foot, mid, mid, mid, mid, end])
        colors.push(c.r, c.g, c.b)
    }
  }
  return [new Float32Array(vertices), new Float32Array(colors)]
}

export function Reeds({ reduced }: { reduced: boolean }) {
  const [positions, colors] = useMemo(() => sedge(), [])
  const ref = useRef<THREE.ShaderMaterial>(null)
  useFrame((_, dt) => {
    if (!reduced && ref.current)
      ref.current.uniforms.time.value += Math.min(dt, 0.05)
  })
  return (
    <mesh position-y={-1.535}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <shaderMaterial
        vertexColors
        side={THREE.DoubleSide}
        ref={ref}
        uniforms={{ time: { value: 0 } }}
        vertexShader={`uniform float time; varying vec3 tint;
      void main() {
        vec3 p=position;
        p.x+=p.y*p.y*.21*sin(p.z*3.+p.x*2.+time*1.6);
        tint=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`}
        fragmentShader={`varying vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,1.);
        #include <colorspace_fragment>
      }`}
      />
    </mesh>
  )
}
