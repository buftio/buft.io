import { useMemo } from 'react'
import * as T from 'three'
import { random } from '@/three/clay/shaded/model'

export function DistantFires() {
  const dots = useMemo(() => {
    const randomValue = random(53)
    const points = new Float32Array(3 * 248)
    const sizes = new Float32Array(248)
    for (let i = 0; i < sizes.length; i++) {
      points.set(
        [
          -4.1 + randomValue() * 6.2,
          -1.8 + randomValue() * 3.1,
          -2.7 - randomValue() * 3.6,
        ],
        i * 3,
      )
      sizes[i] = 0.14 + randomValue() ** 2 * 0.86
    }
    return { points, sizes }
  }, [])
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[dots.points, 3]} />
        <bufferAttribute attach="attributes-seed" args={[dots.sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        vertexShader={`attribute float seed;varying vec3 hue;
      void main(){
        hue=mix(vec3(1.3,.37,.038),vec3(.056,.43,1.),step(.5,fract(seed*8.)));
        hue*=.16+.64*seed;
        gl_PointSize=8.+seed*46.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`}
        fragmentShader={`varying vec3 hue;void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(hue, .56*exp(-d*d*18.)+.48*(1.-smoothstep(.14,.25,d)));}`}
      />
    </points>
  )
}
