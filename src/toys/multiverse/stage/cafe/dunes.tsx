import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import { gold, ivory, random, type Model } from '@/three/clay/shaded/model'
import { number } from '../../story/types'
import { damp, ease, SetPiece, type StageProps, tau, up } from '../craft'

function height(x: number, z: number) {
  const ridge = z + 0.68 - 0.54 * Math.sin(0.82 * x + 0.24)
  const crest = 1.92 * Math.exp(-0.083 * (x + 1.22) ** 2)
  const bank = crest * Math.exp(-((ridge / (ridge < 0 ? 2.75 : 1.68)) ** 2))
  const tail = Math.exp(-0.27 * (x - 2.21) ** 2 - 0.45 * (z + 2.8) ** 2)
  const edge = Math.max(Math.abs(x) - 5, Math.abs(z + 1) - 3)
  return (bank + 0.65 * tail) * (1 - ease(edge)) - 0.12
}

function dune(low: boolean) {
  const geo = new T.PlaneGeometry(12, 8, low ? 84 : 156, low ? 80 : 148)
  geo.rotateX(-Math.PI / 2).translate(0, 0, -1)
  const vertices = geo.attributes.position
  const colors = new Float32Array(vertices.count * 3)
  const rnd = random(1749)
  const ochre = new T.Color('#ad4b30')
  const sun = new T.Color('#ffcf83')
  const tint = new T.Color()
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    const z = vertices.getZ(i)
    const y = height(x, z)
    const ripple = Math.sin(
      20 * z +
        4 * x +
        5 * Math.sin(0.93 * x + 0.56 * z) +
        0.76 * Math.sin(3 * x + z),
    )
    vertices.setY(i, y + 0.013 * ripple)
    const slope = (height(x - 0.06, z - 0.04) - y) * 3.6
    const light = 0.29 + y * 0.26 - slope + 0.066 * ripple + 0.08 * rnd()
    tint
      .lerpColors(ochre, sun, T.MathUtils.clamp(light, 0, 1))
      .toArray(colors, i * 3)
  }
  geo.setAttribute('color', new T.BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}

function kettle(m: Model) {
  const enamel = '#068899'
  const brass = '#ffd184'
  m.oval(enamel, [0, 0, 0], [0.42, 0.37, 0.42])
  m.ring(brass, [0, 0.2, 0], 0.35, up)
  m.oval(brass, [0, 0.302, 0], [0.297, 0.106, 0.297])
  m.oval('#9f432f', [0, 0.44, 0], [0.093, 0.082, 0.093])
  m.ring('#af5535', [0.403, 0.091, 0], 0.223, undefined, true)
  m.rod(enamel, [-0.27, -0.065, 0], [-0.62, 0.16, 0], 0.11)
  m.drum(brass, [-0.63, 0.205, 0], 0.094, 0.235, [0, 0, 0.39], 0.36, 0.109)
  m.oval('#582c33', [-0.678, 0.316, 0], [0.076, 0.02, 0.086], [0, 0, 0.39])
  for (let j = 0; j < 12; j++) {
    const a = (j * tau) / 12
    m.box(
      j % 2 ? ivory : gold,
      [0.416 * Math.sin(a), 0.04, 0.416 * Math.cos(a)],
      [0.117, 0.117, 0.021],
      [0, a, 0.786],
    )
  }
}

function grains(low: boolean) {
  const rnd = random(74)
  return Float32Array.from({ length: (low ? 145 : 495) * 3 }, rnd)
}

export function Dunes({ run, low }: StageProps & { low: boolean }) {
  const bank = useMemo(() => dune(low), [low])
  useEffect(() => () => bank.dispose(), [bank])
  const sand = useMemo(() => grains(low), [low])
  const uniforms = useMemo(
    () => ({ time: { value: 0 }, level: { value: 0 } }),
    [],
  )
  const mesh = useRef<T.Mesh>(null)
  const pot = useRef<T.Group>(null)
  const wind = useRef<T.Points>(null)
  const material = useRef<T.ShaderMaterial>(null)
  const phase = number(run.view.save, 'words')
  const level = useRef(phase)
  useFrame((_, dt) => {
    const reduced = run.view.settings.reduced
    const k = (level.current = reduced
      ? phase
      : damp(level.current, phase, 3.3, dt))
    const fall = k * 0.63
    mesh.current!.position.y = -fall
    mesh.current!.visible = k < 2.92
    wind.current!.visible = !reduced && k < 2.92
    material.current!.uniforms.time.value = run.t
    material.current!.uniforms.level.value = fall
    const x = -2.46
    const z = 0.067
    pot.current!.position.set(x, Math.max(0.36, height(x, z) - fall), z)
    pot.current!.rotation.z = -0.51 * (1 - ease(k, 0, 1.68))
  })
  return (
    <>
      <mesh ref={mesh} geometry={bank} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.93} />
      </mesh>
      <group ref={pot} rotation-y={0.31}>
        <SetPiece build={kettle} />
      </group>
      <points ref={wind} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sand, 3]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={T.AdditiveBlending}
          vertexShader={`
            uniform float time, level;
            varying float strength;
            void main() {
              float t = fract(position.x + time * (.21 + .13 * position.z));
              float x = -5.1 + 9. * t;
              float z = 1.1 * position.z + .24 * sin(5. * t + time) - .27;
              float y = .21 + 1.44 * sin(t * 3.14) + .75 * position.y - level;
              vec4 p = modelViewMatrix * vec4(x,y,z,1.);
              strength = sin(t * 3.14) * smoothstep(.0, .3, y) * (1. - smoothstep(1.1,1.8,level));
              gl_Position = projectionMatrix * p;
              gl_PointSize = clamp((11. + 19. * position.y) / max(1.,-p.z), 1., 5.);
            }`}
          fragmentShader={`
            varying float strength;
            void main() {
              float grain = 1. - smoothstep(.08, .5, length(gl_PointCoord - .5));
              gl_FragColor = vec4(1.,.72,.32,grain * strength * .78);
            }`}
        />
      </points>
    </>
  )
}
