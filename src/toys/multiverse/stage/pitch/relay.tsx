import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as T from 'three'
import { random, type XYZ } from '@/three/clay/shaded/model'
import { ease, tau, type StageProps } from '../craft'
import { kickPath, sinceBell } from './flight'

const banks = [
  { x: 6.6, z: -2, start: 1.33 },
  { x: -7, z: -1, start: 1.61 },
]

function lights() {
  const rnd = random(113)
  const pos: number[] = [],
    flight: number[] = [],
    size: number[] = []
  function light(
    at: XYZ,
    start: number,
    radius: number,
    velocity: XYZ = [0, 0, 0],
  ) {
    pos.push(...at)
    flight.push(...velocity, start)
    size.push(radius)
  }
  for (const { x, z, start } of banks) {
    for (let i = -2; i <= 2; i++)
      for (const d of [-1, 1])
        for (const face of [-0.21, 0.41])
          light(
            [x + i * 0.64, 5.62 + d * 0.421, z + face],
            start + (i + 2) * 0.034,
            0.24,
          )
  }
  for (const side of [-1, 1]) {
    for (const end of [-1, 1])
      for (let i = 1; i < 15; i++) {
        const u = i / 15
        light(
          [13 * u * side, 6.79 - 4.8 * u * (1 - u), end * 12],
          0.91 + u * 0.86,
          0.108,
        )
      }
    for (let i = 1; i < 13; i++) {
      if (i % 6 === 0) continue
      for (let row = 0; row < 5; row++) {
        if (rnd() < 0.49) continue
        light(
          [side * (i * 1.01 + 0.36), 2.18 + row * 0.83, 9.58 + row * 1.12],
          1.41 + rnd() * 0.71,
          0.056 + rnd() * 0.04,
        )
      }
    }
    for (let i = 0; i < 310; i++) {
      const a = rnd() * tau,
        speed = rnd() * 3.4
      light(
        [side * (4.6 + 4.75 * rnd()), 0.06, 7.87 + 1.2 * rnd()],
        1.3 + rnd() * 0.54,
        -0.036,
        [Math.cos(a) * speed, 3.62 + rnd() * 5.13, Math.sin(a) * speed],
      )
    }
  }
  for (let i = 0; i < 430; i++) {
    const a = rnd() * tau,
      speed = 0.57 + rnd() * 4.9
    light([0, 0, -6.11], rnd() * 0.064, -0.011, [
      Math.cos(a) * speed,
      1 + Math.sin(a) * speed,
      (rnd() - 0.4) * 4.1,
    ])
  }
  return {
    pos: new Float32Array(pos),
    flight: new Float32Array(flight),
    size: new Float32Array(size),
  }
}

const vertexShader = `
  attribute vec4 flight;
  attribute float radius;
  uniform float time, height, contact;
  varying float glow, spark;
  void main(){
    float t = time - flight.w;
    spark = step(radius,0.);
    vec3 p = position;
    if (spark > .5) {
      if (p.z < 0.) p.y += contact;
      p += flight.xyz*t;
      p.y -= 4.9*t*t;
      glow = step(.0,t)*(1.-smoothstep(.57,1.63,t))*step(.01,p.y);
    } else {
      glow = smoothstep(.0,.074,t)*(1.+1.56*exp(-max(.0,t-.07)*8.7));
    }
    if (time > 3. && p.z > 9.0) glow = 0.;
    if (glow <= 0.) { gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=1.; return; }
    vec4 v = modelViewMatrix*vec4(p,1.);
    v.z += max(0.,radius)*1.27;
    gl_Position = projectionMatrix*v;
    gl_PointSize = clamp(height*projectionMatrix[1][1]*abs(radius)*4.5/max(.1,-v.z),2.,320.);
  }`
const fragmentShader = `
  varying float glow, spark;
  void main(){
    vec2 p = gl_PointCoord-.5;
    float d = dot(p,p);
    float core = 1.-smoothstep(.009,.014,d);
    vec3 c = vec3(1.,.52,.135)*(.35*exp(-d*18.)+.83*exp(-d*83.))
      + vec3(1.,.95,.76)*core*1.49;
    gl_FragColor = vec4(c*mix(1.,1.8,spark),glow);
  }`

function Bank({ run, index }: StageProps & { index: number }) {
  const lamp = useRef<T.PointLight>(null)
  const { x, z, start } = banks[index]
  const wasOn = useRef(false)
  useFrame(() => {
    const t = sinceBell(run) - start
    const reduced = run.view.settings.reduced
    const on = reduced ? sinceBell(run) >= 0 : t >= 0
    const power = reduced
      ? Number(on)
      : ease(t, 0, 0.16) * (1 + 0.93 * Math.exp(-Math.max(0, t - 0.16) * 9))
    lamp.current!.intensity = 169 * power
    if (on && !wasOn.current && run.view.beat === 'kick') {
      run.music.rustle(431, 0.39, 0.42, 0.023, index ? 0.74 : -0.74)
      run.music.tone(index ? 587.33 : 440, 0.124, 1.9)
    }
    wasOn.current = on
  })
  return (
    <pointLight
      ref={lamp}
      position={[x * 0.84, 5.7, z + 0.74]}
      intensity={0}
      distance={20}
      color={index ? '#ffcf87' : '#ffeabb'}
    />
  )
}

export function Relay({ run }: StageProps) {
  const { pos, flight, size } = useMemo(() => lights(), [])
  const material = useRef<T.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      time: { value: -1 },
      height: { value: 900 },
      contact: { value: 0 },
    }),
    [],
  )
  useFrame(({ size, gl }) => {
    const t = sinceBell(run)
    const uniforms = material.current!.uniforms
    uniforms.time.value =
      run.view.settings.reduced || run.view.beat !== 'kick'
        ? t < 0
          ? -1
          : 4
        : t
    uniforms.height.value = size.height * gl.getPixelRatio()
    uniforms.contact.value = kickPath(run)(0).y
  })
  return (
    <>
      <Bank run={run} index={0} />
      <Bank run={run} index={1} />
      <points frustumCulled={false} renderOrder={12}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pos, 3]} />
          <bufferAttribute attach="attributes-flight" args={[flight, 4]} />
          <bufferAttribute attach="attributes-radius" args={[size, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          transparent
          depthWrite={false}
          blending={T.AdditiveBlending}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </points>
    </>
  )
}
