import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { random } from '@/three/clay/shaded/model'
import { Penumbra } from '../../director/penumbra'
import { ease, tau, type StageProps } from '../craft'
import { ignition, returning } from './lights'

const sparkVert = `
  attribute vec4 flight;
  uniform float clock, height;
  varying float opacity;
  void main(){
    float age=clock-flight.w;
    vec3 p=position + flight.xyz * age;
    p.y-=age*age*.21;
    p.x+=.11*age*age+.113*sin(2.3*age+flight.x*5.);
    vec4 v=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    float d=max(.1,-v.z);
    gl_PointSize=clamp(height*(.094+.036*sin(390.*flight.z))/d,1.8,32.);
    opacity=step(0.,age)*(1.-smoothstep(.43,2.84,age))*(.63+.37*sin(age*6.+p.z*19.))*smoothstep(-.28,.21,p.y);
  }`
const sparkFrag = `
  varying float opacity;
  void main(){
    vec2 uv=gl_PointCoord-.5;
    float r=dot(uv,uv);
    vec3 c=vec3(1.,.35,.018)*exp(-r*17.)+vec3(1.,.83,.37)*exp(-r*86.)*2.;
    gl_FragColor=vec4(c,opacity);
  }`

function Kindling({ run }: StageProps) {
  const material = useRef<T.ShaderMaterial>(null)
  const { doors } = run.view.save
  const { position, flight } = useMemo(() => {
    const rnd = random(4856)
    const starts: number[] = [],
      velocities: number[] = []
    returning.forEach(([x, z], i) => {
      if (!doors[i]) return
      for (let j = 0; j < 247; j++) {
        const a = tau * rnd()
        const speed = Math.sqrt(rnd()) * 1.21
        const delay = j < 91 ? rnd() * 0.27 : rnd() * (34.65 - ignition(i))
        starts.push(
          x + 0.27 * Math.cos(a),
          0.04 + rnd() * 0.2,
          z + 0.17 * Math.sin(a),
        )
        velocities.push(
          Math.cos(a) * speed,
          0.69 + rnd() * 1.94,
          Math.sin(a) * speed,
          ignition(i) + delay,
        )
      }
    })
    return {
      position: new Float32Array(starts),
      flight: new Float32Array(velocities),
    }
  }, [doors])
  useFrame(({ size }) => {
    if (!material.current) return
    material.current.uniforms.clock.value = run.since
    material.current.uniforms.height.value = size.height
  })
  return (
    <points frustumCulled={false} renderOrder={10}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[position, 3]} />
        <bufferAttribute attach="attributes-flight" args={[flight, 4]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={{ clock: { value: 0 }, height: { value: 900 } }}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        vertexShader={sparkVert}
        fragmentShader={sparkFrag}
      />
    </points>
  )
}

export function Rise({ run }: StageProps) {
  const reduced = run.view.settings.reduced
  const landscape = useThree(({ size }) => size.width >= size.height)
  return (
    <>
      <fogExp2 attach="fog" args={['#1e2e51', 0.031]} />
      {landscape && (
        <group position={[0, 2.2, -7.75]} scale={0.62} rotation-y={Math.PI}>
          <Penumbra
            take={{
              get s() {
                return reduced ? 2.65 : 0.91 + 1.74 * ease(run.since, 26, 33.2)
              },
            }}
          />
        </group>
      )}
      {!reduced && <Kindling run={run} />}
    </>
  )
}
