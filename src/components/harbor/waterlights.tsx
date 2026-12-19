import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Glow } from '../../three/props/practicals'

function ribbons(lights: Glow[]) {
  const from = new Float32Array(lights.length * 3)
  const tint = new Float32Array(lights.length * 3)
  const paint = new THREE.Color()
  lights.forEach((light, i) => {
    from.set(light.position, i * 3)
    paint
      .set(light.color)
      .convertLinearToSRGB()
      .multiplyScalar(Math.min(1, light.strength) * 0.87)
      .toArray(tint, i * 3)
  })
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.instanceCount = lights.length
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3),
  )
  geometry.setAttribute('source', new THREE.InstancedBufferAttribute(from, 3))
  geometry.setAttribute('paint', new THREE.InstancedBufferAttribute(tint, 3))
  geometry.setIndex([0, 2, 1, 2, 3, 1])
  return geometry
}

const vertexShader = `
  attribute vec3 source, paint;
  varying vec3 tint;
  varying vec2 wave, st;
  void main(){
    vec2 forward = normalize(vec2(viewMatrix[0].z,viewMatrix[2].z));
    vec2 across = vec2(forward.y, -forward.x);
    float h = source.y + .33;
    float reach = clamp(h/viewMatrix[1].z,.6,4.2);
    float length = .86 + reach * 1.32;
    st = position.xy;
    wave = source.xz + length*st.y*forward + st.x * (.187 + .108*reach)*across;
    tint = paint * (.92-.52*smoothstep(.66,.93,viewMatrix[1].z));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(wave.x,-.325,wave.y,1.);
  }`

const fragmentShader = `
  varying vec3 tint;
  varying vec2 wave, st;
  uniform float time;
  void main(){
    float swell = sin(7.3*wave.x - wave.y*15. - time);
    float curl = sin(wave.x*16. + wave.y*21. + swell + time*1.4);
    float ripple = sin(1.4*wave.x + wave.y*53. + swell*3. + curl*2.3 + time*1.75);
    float axis = st.x + .28*curl + .14*ripple;
    float glint = smoothstep(.37,.99,ripple+.17*curl);
    float falloff = (1.-st.y)*(1.-st.y);
    float rays = (.13+.84*glint)*exp(-8.*axis*axis)+.034;
    gl_FragColor = vec4(tint, rays*falloff*(1.-smoothstep(.70,1.,abs(st.x))));
  }`

export function WaterLights({
  lights,
  reduced,
}: {
  lights: Glow[]
  reduced: boolean
}) {
  const material = useRef<THREE.ShaderMaterial>(null)
  const geometry = useMemo(() => ribbons(lights), [lights])
  const uniforms = useMemo(() => ({ time: { value: 0 } }), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame((_, delta) => {
    if (!reduced && material.current)
      material.current.uniforms.time.value += Math.min(delta, 0.06)
  })
  return (
    <mesh frustumCulled={false} geometry={geometry} renderOrder={1}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}
