'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

export function Embers({ reduced = false }: { reduced?: boolean }) {
  const ref = useRef<THREE.ShaderMaterial>(null)
  const positions = useMemo(() => {
    const values = new Float32Array(420 * 3)
    for (let i = 0; i < 420; i++) {
      const s = Math.sin(i * 127.1 + 311.7) * 43758.5453
      const r = (s - Math.floor(s)) * 8
      const a = i * 2.39996
      values.set([Math.cos(a) * r, (i * 0.137) % 10, Math.sin(a) * r], i * 3)
    }
    return values
  }, [])
  useFrame((_, delta) => {
    if (ref.current && !reduced)
      ref.current.uniforms.uTime.value += Math.min(delta, 0.05)
  })
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={ref}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{ uTime: { value: 0 } }}
        vertexShader={`uniform float uTime; varying float vLife; void main(){
        vec3 p=position; p.y=mod(p.y+uTime*0.35,10.0)-2.0;
        p.x+=sin(p.y*0.7+position.z)*0.45;
        vLife=1.0-smoothstep(2.0,8.0,p.y);
        vec4 mv=modelViewMatrix*vec4(p,1.0);
        gl_PointSize=clamp(38.0/-mv.z,1.0,4.0);
        gl_Position=projectionMatrix*mv;
      }`}
        fragmentShader={`varying float vLife; void main(){
        float a=1.0-smoothstep(0.05,0.5,length(gl_PointCoord-0.5));
        gl_FragColor=vec4(1.0,0.34,0.035,a*vLife*0.85);
      }`}
      />
    </points>
  )
}

export function FireLights() {
  return (
    <>
      <pointLight
        position={[0, -0.3, 2]}
        color="#ff6b22"
        intensity={12}
        distance={12}
        decay={2}
      />
      <pointLight
        position={[-2, 0, -1]}
        color="#ff2408"
        intensity={7}
        distance={9}
        decay={2}
      />
    </>
  )
}
