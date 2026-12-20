import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import type { Model } from '@/three/clay/shaded/model'
import { apprentice, flask } from '@/travel/river/cargo'
import { glass } from '../story/lens'
import { bottles, arcade, lensBody } from '../stage/lens'
import { Floor } from '../stage/ground'
import { Traveller } from '../stage/cast'
import { SetPiece, tau } from '../stage/craft'
import { Sky } from './horizon'
import { Motes } from './effects'
import { Pilgrim } from './pilgrim'
import { arc, ease, mix, move, orbit, see, type Cue, type Take } from './take'

const aim = [-5.634, 0, -5.19] as const
const throwTime = (t: Take) =>
  t.id === 'beads' ? 1.318 + (t.s - 0.25) * 0.4 : t.s
function ball(n: number, age: number) {
  const v = (age - 1.318) * 3.24 + (n * tau) / 4.38
  return [
    1.043 * Math.sin(v),
    1.41 + (n === 0 ? 1.36 : 1.098) * Math.cos(v) ** 2,
    0.94 + 0.176 * Math.sin(v * 2) - 0.15 * n,
  ] as const
}
export function optics(t: Take) {
  const { id, s, dolly: p } = t
  t.dark = true
  t.grade({ sat: 1.08, glow: 0.74, exposure: 1.14, warmth: 0.078 })
  if (id === 'bottles') {
    const x = 0.091 - 6.45 * p,
      k = ease(s, 1.05, 1.439)
    t.grade({ exposure: 1, glow: 0.48, sat: 1.21, warmth: -0.026 })
    t.look(
      see(
        [x, 1.37 + 0.53 * p, -0.437 - 0.382 * p],
        [x - 0.84 + 1.54 * k, 1.64 + 0.33 * k, -3.08 - 1.73 * k],
        37,
        24,
        2.18 - 0.37 * p + 1.73 * k,
        -0.079 + 0.16 * p,
      ),
    )
    return
  }
  if (id === 'beads') {
    const [x, y, z] = ball(0, throwTime(t))
    t.look(
      orbit(
        [aim[0] + x, aim[1] + y - 0.09, aim[2] + z],
        1.28,
        -0.52 + 0.82 * p,
        2.54,
        32,
        22,
        0.113 - 0.25 * p,
      ),
    )
    return
  }
  const guest = id === 'stranger'
  const push = guest ? 1 : ease(s, 0.032, 0.315)
  const retreat = guest ? 1 : ease(s, 0.273, 0.948)
  if (guest) t.grade({ glow: 0.42, exposure: 0.48, sat: 0.61, warmth: -0.24 })
  t.look(
    move(
      see(
        [-0.23 + 0.29 * push, 1.74 - 0.046 * push, 1.15 - 0.33 * push],
        [-0.21 + 0.19 * push, 1.662, 0.03],
        32,
        54,
        1.13 - 0.341 * push,
        -0.074 + 0.074 * push,
      ),
      see([0.168, 1.94, 5.182], [0, 2.397, 0.031], 36, 12, 5.8, 0.017),
      retreat,
    ),
  )
}

function juggler(m: Model) {
  apprentice(m, [0, 0, 0], 1.93)
  for (const d of [-1, 1]) {
    m.oval('#8e65da', [d * 0.894, 1.03, 0.74], [0.255, 0.245, 0.268])
    m.oval('#daa8f8', [d * 0.873, 1.11, 0.822], [0.209, 0.193, 0.178])
  }
}
function giant(m: Model) {
  apprentice(m, [0, 1.09, -2.548], 3.26)
}
function bench(m: Model) {
  for (const d of [-1, 1]) {
    flask(m, [d * 2.19, 0.62, 0.13], 1.43, d < 0 ? '#fb603f' : '#ae50ff')
    flask(m, [d * 2.91, 0.62, -0.103], 1.86, d > 0 ? '#feae3e' : '#35c8b9')
  }
}
function Juggle({ take: t }: Cue) {
  const beads = useRef<T.Group>(null)
  const lights = useRef<T.Group>(null)
  useFrame(() => {
    const age = throwTime(t)
    beads.current!.children.forEach((o, i) => o.position.set(...ball(i, age)))
    lights.current!.children.forEach((o, i) => {
      if (o instanceof T.PointLight)
        o.intensity =
          0.038 +
          0.72 * ease(t.s, (2 - i) * 0.436 - 0.087, (2 - i) * 0.436 + 0.165)
    })
  })
  return (
    <>
      <SetPiece build={bottles} />
      <group ref={lights}>
        {glass.map(({ x }, i) => (
          <pointLight
            key={i}
            position={[x - 0.21, 1.86, -2.11]}
            color={['#ffae21', '#8877ff', '#ff4077'][i]}
            distance={2.57}
          />
        ))}
      </group>
      {glass.map(({ x }, i) => (
        <group key={i} position={[x, 1.53, -3.01]}>
          <mesh rotation-x={Math.PI / 2} position-y={0.289}>
            <torusGeometry args={[0.479, 0.018, 9, 72]} />
            <meshStandardMaterial
              color="#ffbf50"
              roughness={0.2}
              metalness={0.48}
            />
          </mesh>
          <Motes
            take={t}
            at={[0, -0.354, 0.543]}
            spread={[0.32, 0.09, 0.1]}
            span={1.16}
            density={39}
            size={0.0062}
            speed={0.17}
            wind={0.085}
            flow={[0, 0.91, 0.02]}
            power={1.56}
          />
        </group>
      ))}
      <group position={[...aim]}>
        <SetPiece build={juggler} />
        <group ref={beads}>
          {['#fd1338', '#271e39', '#192541', '#241e39'].map((color, i) => (
            <group key={color}>
              <mesh castShadow>
                <sphereGeometry args={[0.166, 40, 24]} />
                <meshStandardMaterial
                  color={color}
                  emissive={color}
                  emissiveIntensity={i === 0 ? 0.96 : 0.081}
                  roughness={0.17}
                  metalness={0.15}
                />
              </mesh>
              <mesh position={[-0.069, 0.069, 0.138]}>
                <sphereGeometry args={[0.026, 14, 8]} />
                <meshBasicMaterial color="#fff3bf" />
              </mesh>
              {i === 0 && (
                <pointLight intensity={0.59} color="#ff2643" distance={1.38} />
              )}
            </group>
          ))}
        </group>
      </group>
      <pointLight
        position={[-6.41, 3.47, -3.55]}
        color="#ffad61"
        intensity={13.1}
        distance={6}
      />
      <pointLight
        position={[-4.06, 3.84, -5.36]}
        color="#7effe4"
        intensity={9.41}
        distance={5}
      />
    </>
  )
}
function Slide({ take: t }: Cue) {
  const token = useRef<T.Group>(null)
  const guest = t.id === 'stranger'
  useFrame(() => {
    if (!token.current) return
    const k = ease(t.s, -0.078, 0.286)
    token.current.position.set(
      ...arc([-0.354, 1.46, 0.068], [0.023, 1.46, 0.019], k),
    )
    token.current.rotation.y = mix(-1.36, -0.415, k)
  })
  return (
    <>
      <SetPiece build={lensBody} />
      <SetPiece build={bench} />
      <mesh position={[0, 2.45, 0.118]} rotation-x={0.22}>
        <circleGeometry args={[1.332, 72]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={T.AdditiveBlending}
          vertexShader="varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader={`varying vec2 p;void main(){
     float edge=pow(length(p),7.);
     float highlight=exp(-abs(p.y-.68+.59*p.x+.23*p.x*p.x)*65.);
     gl_FragColor=vec4(.185,.84,.79,edge*(.28+.86*highlight)+.013);
    }`}
        />
      </mesh>
      {guest ? (
        <Pilgrim at={[0, 1.46, 0]} size={1.27} />
      ) : (
        <>
          <SetPiece build={giant} />
          <group ref={token} scale={0.238}>
            <Traveller run={t.run} tiny />
          </group>
          <pointLight
            position={[0.27, 1.987, 0.238]}
            color="#ffcc6e"
            intensity={0.406}
            distance={1.86}
          />
          <pointLight
            position={[-0.563, 2.96, 1.14]}
            color="#5cf8d9"
            intensity={3.71}
            distance={5.37}
          />
          <pointLight
            position={[1.67, 3.51, 0.48]}
            color="#ff774d"
            intensity={5.31}
            distance={5.14}
          />
        </>
      )}
    </>
  )
}
export function Laboratory({ take: t }: Cue) {
  return (
    <>
      <Sky
        take={t}
        high="#332348"
        low="#fa8460"
        glow="#f7cc72"
        sun={[-0.36, 0.16, -1]}
        brightness={t.id === 'stranger' ? 0.086 : 0.64}
      />
      <Floor color="#38645c" type="marble" />
      <SetPiece build={arcade} />
      {t.id === 'beads' || t.id === 'bottles' ? (
        <Juggle take={t} />
      ) : (
        <Slide take={t} />
      )}
      <Motes
        take={t}
        at={[-2, 2, -2]}
        spread={[6, 3, 6]}
        tint="#8ef5e7"
        density={443}
        size={0.006}
      />
    </>
  )
}
