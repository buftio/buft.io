import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useRef, useLayoutEffect } from 'react'
import { pier, beacon, Freight } from '../stage/port'
import { LakeWater } from '../stage/lake-water'
import { grocer, registry, skyTown } from '../stage/shops'
import { type Model } from '@/three/clay/shaded/model'
import { SetPiece, Halo, finishClay } from '../stage/craft'
import { Sky } from './horizon'
import { Motes } from './effects'
import { gallery } from './gallery'
import { Tabby, Silk } from './animals'
import { ease, move, see, orbit, type Cue, type Take, type V } from './take'

const lamp: V = [-0.8796, 4.68, -3.9212]
const phase = (p: number) => -1.58 + 3.14 * p
const bearing = (t: Take) =>
  t.id === 'sailors'
    ? 0.42 + 3.57 * (t.s - 0.6)
    : 0.983 + 3.41 * (Math.max(0.94, t.s) - 2)

export function portCamera(t: Take) {
  const { id, s, dolly: p } = t
  t.grade({ warmth: 0.15, glow: 0.82, sat: 1.09 })
  if (id === 'train')
    return t.look(
      move(
        see([0.71, -0.18, -21.35], [-0.83, 1.42, -7.24], 34, 8, 12.53, 0.077),
        see([-1.613, 0.356, -15.81], [-2.576, 1.03, -7.73], 42, 8, 8.37, -0.05),
        p,
      ),
    )
  if (id === 'wings') {
    t.dark = true
    t.grade({ glow: 0.76, exposure: 0.93, warmth: 0.074 })
    return t.look(
      move(
        see([-0.07, 0.24, 2.52], [0, 0.103, 0.061], 29, 22, 2.17, -0.11),
        see([0.36, 0.061, 3.14], [0, 0.033, 0], 28, 14, 3.083, 0.035),
        p,
      ),
    )
  }
  if (id === 'beacon') {
    const flash = Math.exp(-(((s - 2) / 0.076) ** 2)),
      white = ease(s, 1.912, 2) * (1 - 0.72 * ease(s, 2.016, 2.41))
    t.grade({
      warmth: 0.224,
      sat: 1.15,
      exposure: 0.758,
      glow: 0.42,
      gain: 1 + 2.79 * white,
      flare: [
        0.5 + Math.min(0.425, (s - 2) * 1.68),
        0.484,
        flash * 5.08 + white * 1.67,
      ],
    })
    const rack = ease(s, 0.676, 1.18) * (1 - ease(s, 1.85, 2.016))
    const lens = orbit(
      lamp,
      5.66 - 1.62 * p,
      phase(p),
      3.77 + 1.41 * p,
      33,
      10 + 5 * rack,
      0.116 - 0.195 * p,
    )
    const [x, y, z] = lens.from
    const cat = Math.hypot(x + 0.65, y - 5.117, z + 2.432)
    lens.focus += (cat - lens.focus) * rack
    return t.look(lens)
  }
  const flash = Math.exp(-(((s - 0.6) / 0.088) ** 2))
  t.grade({
    flare: [0.45 + (s - 0.6) * 1.71, 0.639, flash * 3.5],
    glow: 0.93,
    warmth: 0.168,
    sat: 1.03,
  })
  t.look(
    orbit(
      [t.notes.square ? -0.823 : -0.34, 3.1, -3.32],
      14.62 - 4.1 * p,
      -0.06 + 0.847 * p,
      7.28 - 2.62 * p,
      37,
      6,
      -0.14 + 0.22 * p,
    ),
  )
}

function Stripe({ take: t }: Cue) {
  const mat = useRef<T.ShaderMaterial>(null),
    lamp = useRef<T.PointLight>(null)
  const moth = useRef<T.Group>(null)
  useFrame(() => {
    const open = ease(t.s, 0.61, 1.48)
    const lift = ease(t.s, 1.94, 2.73)
    mat.current!.uniforms.both.value = 1 - open
    lamp.current!.intensity = 0.62 + open * 2.88
    moth.current!.rotation.z = 0.06 * Math.cos(t.s * 3.77) + 0.14 * lift
    moth.current!.position.set(
      -0.174 * lift,
      0.022 * Math.sin(t.s * 5) + 0.122 * lift,
      0.36 * lift,
    )
  })
  return (
    <>
      <mesh position-z={-0.16}>
        <planeGeometry args={[8, 6]} />
        <shaderMaterial
          ref={mat}
          uniforms={{ both: { value: 1 } }}
          vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader={`varying vec2 p;uniform float both;
       void main(){
        float phase=3.78*p.x+.11*sin(8.*p.y);
        float k=1.+both*both-2.*both*cos(phase);
        float core=smoothstep(1.76,2.96,k);
        vec3 c=mix(vec3(.011,.003,.028),vec3(1.53,.54,.076),core);
        c+=vec3(1.68,.88,.213)*pow(1.-both,1.52)*exp(-.96*dot(p,p));
        c*=.82+.14*sin(p.y*16.);
        gl_FragColor=vec4(c,1.);
       }`}
        />
      </mesh>
      <group ref={moth}>
        <Silk take={t} />
      </group>
      <pointLight
        ref={lamp}
        position={[-0.51, 0.61, 0.86]}
        distance={2.5}
        color="#ffc285"
      />
      <Motes
        take={t}
        at={[0, 0, 0.12]}
        spread={[1.7, 1, 0.19]}
        flow={[0.13, 0.17, 0.02]}
        density={142}
        size={0.004}
        power={1.63}
      />
      <Motes
        take={t}
        at={[0, 0.09, 0.159]}
        spread={[0.14, 0.15, 0.065]}
        density={195}
        flow={[0.15, 0.34, 0.14]}
        speed={1.06}
        start={0.79}
        span={1.21}
        size={0.005}
        power={3}
      />
    </>
  )
}

function Beam({ take: t }: Cue) {
  const head = useRef<T.Group>(null)
  const spots = useRef<T.SpotLight>(null)
  const lens = useRef<T.PointLight>(null)
  const target = useRef<T.Object3D>(null)
  useFrame(() => {
    head.current!.rotation.y = bearing(t)
    const power = t.id === 'beacon' ? ease(t.s, 0.47, 0.91) : 1
    head.current!.visible = power > 0.006
    lens.current!.intensity = 1.4 + 1.84 * power
    spots.current!.target = target.current!
    spots.current!.intensity = (t.id === 'beacon' ? 49 : 198) * power
    head.current!.scale.x = head.current!.scale.y = 0.17 + 0.83 * power
  })
  return (
    <group position={lamp}>
      <pointLight ref={lens} color="#ffac46" distance={6} />
      <group ref={head}>
        <object3D ref={target} position={[0, -2, 13]} />
        <spotLight
          position={[0, -0.27, 1.816]}
          ref={spots}
          penumbra={0.76}
          angle={0.28}
          distance={25}
          color="#ffbd50"
        />
        {t.id !== 'beacon' && (
          <Halo at={[0, 0, 0.51]} color="#ffdc6f" size={2.2} strength={0.48} />
        )}
        {[0.116, 0.215, 0.307].map((spread, i) => (
          <mesh
            key={spread}
            position={[0, -1.34, 9]}
            rotation-x={-Math.PI / 2 + 0.149}
          >
            <cylinderGeometry args={[0.27, spread * 18, 18, 48, 1, true]} />
            <shaderMaterial
              transparent
              side={T.DoubleSide}
              depthWrite={false}
              blending={T.AdditiveBlending}
              uniforms={{
                alpha: {
                  value: (t.id === 'beacon' ? 0.181 : 0.253) * (1 - i * 0.31),
                },
              }}
              vertexShader={`varying float f,depth;void main(){vec4 v=modelViewMatrix*vec4(position,1.);
         depth=uv.y; f=abs(dot(normalMatrix*normal,normalize(v.xyz)));gl_Position=projectionMatrix*v;}`}
              fragmentShader={`varying float f,depth;uniform float alpha;void main(){
         gl_FragColor=vec4(1.,.694,.235,alpha*smoothstep(0.,.65,depth)*pow(f,1.62));}`}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function trestle(m: Model) {
  const base = new T.Matrix4().makeRotationFromEuler(
    new T.Euler(-0.41, 0.279, -0.155),
  )
  base.setPosition(-3.42, -0.396, -7.03)
  const to = (x: number, y: number, z: number): V =>
    new T.Vector3(x, y, z).applyMatrix4(base).toArray()
  for (const d of [-1, 1]) {
    m.rod(
      '#473346',
      to(-8.19, 0.071, d * 0.61),
      to(0.83, 0.071, d * 0.61),
      0.065,
    )
    m.rod(
      '#ad6c46',
      to(-8.19, -0.094, d * 0.61),
      to(0.13, -0.094, d * 0.61),
      0.101,
    )
    for (const n of [-7, -5.21, -3.42, -1.63]) {
      const [x, y, z] = to(n, -0.093, d * 0.61)
      m.rod('#643041', [x, -0.87, z], [x, y, z], 0.122)
      if (y > 0.242)
        m.rod('#985239', [x, -0.41, z], [x + 0.94, y - 0.24, z], 0.086)
    }
  }
  for (let j = 0; j < 21; j++)
    m.rod(
      '#91513e',
      to(-8.2 + 0.408 * j, -0.052, 0.86),
      to(-8.2 + 0.408 * j, -0.052, -0.86),
      0.089,
    )
}

function Driftwood({ take: t }: Cue) {
  const fruit = useRef<T.Group>(null)
  useFrame(() => {
    fruit.current!.children.forEach((o, i) => {
      const fall = Math.max(0, t.s - 0.16)
      const flight = i === 0 && fall <= 0.728
      const x =
        i === 0
          ? -5.66 + 1.54 * Math.min(0.728, fall)
          : -1.47 - i * 1.6 + 0.5 * t.s
      const y =
        i === 0
          ? Math.max(-0.4, 2.046 + 0.273 * fall - 4.99 * fall * fall)
          : -0.41
      o.position.set(
        x,
        y + (flight ? 0 : 0.076 * Math.sin(4 * t.s + i * 1.65)),
        i === 0 ? -7.31 - 2.04 * Math.min(0.728, fall) : -9.71 - 0.84 * i,
      )
      o.rotation.set(
        0.29 + t.s * (flight ? 3 : 0.34),
        i * 2.43,
        0.43 * Math.sin(i + t.s),
      )
    })
  })
  return (
    <>
      <group ref={fruit}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} scale={i === 0 ? 0.223 : 0.151 + i * 0.019}>
            <mesh>
              <sphereGeometry args={[1, 22, 12]} />
              <meshStandardMaterial
                color={i % 2 ? '#f96d1c' : '#ffae2b'}
                roughness={0.32}
              />
            </mesh>
            <mesh
              position={[0.24, 0.97, 0]}
              rotation-z={0.38}
              scale={[0.49, 0.1, 0.2]}
            >
              <sphereGeometry args={[1, 16, 10]} />
              <meshStandardMaterial color="#8ab54e" />
            </mesh>
          </group>
        ))}
      </group>
      <Motes
        take={t}
        at={[-4.51, -0.39, -8.74]}
        spread={[0.122, 0.073, 0.151]}
        flow={[0.12, 1.84, 0.05]}
        gravity={3.76}
        speed={1.4}
        density={259}
        size={0.017}
        start={0.807}
        span={0.91}
        power={2.93}
        tint="#ffe4ab"
      />
    </>
  )
}

function Dock({ take: t }: Cue) {
  const cargo = useRef<T.Group>(null)
  const tower = useRef<T.Group>(null)
  useLayoutEffect(() => {
    if (t.id !== 'beacon') return
    tower.current!.traverse((o) => {
      if (o instanceof T.Mesh && o.material === finishClay.lights)
        o.visible = false
    })
  }, [t.id])
  const train = t.id === 'train'
  useLayoutEffect(() => {
    const coach = cargo.current!.children[0].children[0] as T.Mesh
    const colors = coach.geometry.getAttribute('color')
    for (let i = 0; i < colors.count; i++) {
      const [r, g, b] = [colors.getX(i), colors.getY(i), colors.getZ(i)]
      if (b > r * 1.58 && g > r * 1.45 && b > 0.12)
        colors.setXYZ(i, b * 1.27, g * 0.52, r * 0.35)
    }
  }, [])
  useFrame(() => {
    const [coach, ship] = cargo.current!.children
    const k = t.s
    ship.scale.setScalar(4.3)
    ship.position.set(2.21, 0.562 + 0.19 * Math.sin(2.81 * k), -8.91)
    ship.rotation.set(
      -0.034 + 0.084 * Math.sin(k * 3),
      -1.7,
      0.084 * Math.cos(k * 3),
    )
    coach.position.set(-3.42, -0.396, -7.03)
    coach.rotation.set(-0.41 + 0.026 * Math.sin(k * 4), 0.279, -0.155)
  }, 2)
  return (
    <>
      {train && <Driftwood take={t} />}
      <LakeWater run={t.run} low={false} resolution={2} />
      <Sky
        take={t}
        high="#572c67"
        low="#f43b16"
        glow="#ffac35"
        sun={train ? [-0.54, 0.197, 1] : [-0.48, 0.21, -1]}
        brightness={1.163}
      />
      <SetPiece build={pier} />
      <SetPiece build={trestle} />
      <SetPiece build={skyTown} position={[1.4, -0.94, -13.8]} scale={1.18} />
      <SetPiece
        build={registry}
        position={[-8.07, -0.59, 2.32]}
        rotation-y={0.67}
      />
      {!train && (
        <>
          <SetPiece
            build={grocer}
            position={[4.52, -0.57, 2.16]}
            rotation-y={-0.63}
          />
          <SetPiece
            build={grocer}
            position={[8.23, -0.47, 5.26]}
            rotation-y={1.75}
          />
        </>
      )}
      <group ref={tower}>
        <SetPiece
          build={beacon}
          position={[-1.45, -0.72, -3.45]}
          scale={1.24}
        />
      </group>
      {t.id === 'beacon' && (
        <SetPiece
          build={gallery}
          position={[-0.8796, -0.72, -3.9212]}
          scale={1.24}
        />
      )}
      <group ref={cargo}>
        <Freight run={t.run} />
      </group>
      {!train && (
        <>
          <group
            position={[-0.408, t.id === 'beacon' ? 4.92 : 4.74, -2.77]}
            rotation-y={0.719}
            scale={0.6}
          >
            <Tabby take={t} />
          </group>
          <Beam take={t} />
        </>
      )}
      {train && (
        <Motes
          take={t}
          at={[-3.39, -0.4, -7.71]}
          spread={[1, 0.3, 0.57]}
          span={1.28}
          density={820}
          speed={1.45}
          gravity={2.33}
          flow={[0.4, 1.72, -1.04]}
          wind={0.31}
          size={0.016}
          tint="#ffedc1"
          power={1.34}
        />
      )}
      <directionalLight
        position={[-5, 1.8, 6]}
        intensity={2.2}
        color="#f64320"
      />
      <Motes
        take={t}
        at={[0, 4, -4]}
        spread={[8, 4, 7]}
        size={0.016}
        wind={0.28}
        power={1.45}
        density={635}
      />
    </>
  )
}
export function Harbour({ take: t }: Cue) {
  if (t.id === 'wings') return <Stripe take={t} />
  return <Dock take={t} />
}
