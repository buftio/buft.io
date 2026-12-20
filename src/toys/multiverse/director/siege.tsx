import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import { type Model } from '@/three/clay/shaded/model'
import { table, post } from '../stage/field'
import { Floor } from '../stage/ground'
import { village } from '../stage/citadel'
import { SetPiece, tau } from '../stage/craft'
import { Briars, Maw } from './brambles'
import { Motes } from './effects'
import { Sky } from './horizon'
import { ease, move, orbit, see, type Take, type Cue, type V } from './take'

export const battle = ['maw', 'ring', 'sweep', 'breach', 'outposts']

const lighting = [54.31, 54.63, 54.885, 55.074, 55.23]
function ignition(t: Take, i: number) {
  const when = t.id === 'outposts' ? 0.025 + i * 0.125 : lighting[i]
  const now = t.id === 'outposts' ? t.s : t.screen
  const gutter = t.id === 'outposts' ? 0.914 : 57
  const loss =
    i === 2 || i === 3
      ? ease(now, gutter + (i - 2) * 0.25, gutter + (i - 2) * 0.25 + 0.073)
      : 0
  const heat = now < when ? 0 : 1 - Math.exp(-(now - when + 0.008) * 104)
  return heat * (1 - loss)
}
export function siegeCamera(t: Take) {
  const { id, dolly: p, s } = t
  t.dark = true
  t.grade({
    sat: 1.03,
    exposure: 0.95,
    glow: 0.796,
    warmth: -0.091,
    vignette: 0.677,
  })
  if (id === 'maw') {
    const k = ease(s, 0.12, 0.86)
    return t.look(
      move(
        see(
          [-0.188, 1.136, 1.584],
          [0.07, 1.234, 0.541],
          34,
          22,
          0.979,
          -0.115,
        ),
        see([0.133, 1.088, 1.226], [0, 1.396, 0.054], 43, 12, 1.032, 0.048),
        p,
        k,
      ),
    )
  }
  if (id === 'ring') {
    const k = ease(s, 0.233, 1.48)
    return t.look(
      orbit(
        [0, 1.347, 0],
        1.95 + 0.8 * k,
        -0.317 - 4.731 * p,
        1.51 + 1.72 * k,
        38 + 12 * k,
        11 - 4 * k,
        0.138 - 0.233 * p,
      ),
    )
  }
  if (id === 'sweep') {
    const flash = Math.exp(-(((s - 0.693) / 0.129) ** 2))
    t.grade({ flare: [0.53, 0.56, flash * 1.331], glow: 0.739 })
    return t.look(
      move(
        see(
          [0.074, 1.276, 1.591],
          [-0.213, 1.593, 0.144],
          46,
          11,
          0.926,
          -0.165,
        ),
        see([0.268, 1.271, 0.831], [0.116, 2.013, 0.193], 55, 6, 1.41, 0.237),
        p,
      ),
    )
  }
  if (id === 'breach') {
    return t.look(
      orbit(
        [0.059, 1.166, 0.101],
        2.66 + 0.74 * p,
        0.04 + 0.89 * p,
        2.018 + 3.638 * p,
        44 - 6 * p,
        8,
        0.085 - 0.131 * p,
      ),
    )
  }
  t.look(
    orbit(
      [0, 1.154, 0],
      3.32 - 1.25 * p,
      -1.349 + 1.162 * p,
      3.89 + 1.41 * p,
      45 - 7 * p,
      8,
      0.13 - 0.191 * p,
    ),
  )
}

function LightHouse({ take: t, i }: Cue & { i: number }) {
  const a = ((i - 1) * tau) / 5
  const x = Math.sin(a) * 0.983,
    z = -Math.cos(a) * 0.983
  const core = useRef<T.MeshBasicMaterial>(null)
  const lamp = useRef<T.PointLight>(null)
  const shaft = useRef<T.MeshBasicMaterial>(null)
  const on =
    t.id === 'outposts' ? 0.024 + i * 0.125 : lighting[i] - t.shot.start / 60
  useFrame(() => {
    const k = ignition(t, i)
    const pulse = k * Math.exp(-Math.abs(t.s - on - 0.032) * 12)
    lamp.current!.intensity = 1.34 * k + pulse * 2
    core.current!.color.setRGB(
      0.056 + 4.1 * k + pulse * 3,
      0.021 + 2.51 * k + pulse * 1.78,
      0.084 + 0.653 * k + pulse,
    )
    shaft.current!.opacity = 0.013 * k + 0.264 * pulse
  })
  return (
    <group position={[x, 0.979, z]}>
      <SetPiece build={post} />
      <mesh position-y={0.53} scale={[1, 1.09, 1]}>
        <sphereGeometry args={[0.131, 22, 16]} />
        <meshBasicMaterial ref={core} />
      </mesh>
      <pointLight
        ref={lamp}
        position-y={0.574}
        color="#ffb330"
        distance={1.462}
      />
      <mesh position-y={1.319}>
        <cylinderGeometry args={[0.123, 0.036, 1.64, 22, 1, true]} />
        <meshBasicMaterial
          ref={shaft}
          transparent
          depthWrite={false}
          color="#ffcc49"
          blending={T.AdditiveBlending}
        />
      </mesh>
      {on >= 0 && (
        <Motes
          take={t}
          at={[0, 0.547, 0]}
          start={on}
          spread={[0.088, 0.046, 0.088]}
          flow={[0, 1.427, 0]}
          speed={1.07}
          gravity={2.1}
          span={0.854}
          size={0.009}
          density={177}
          power={4.31}
        />
      )}
    </group>
  )
}

function crown(m: Model) {
  for (let j = 0; j < 24; j++) {
    const a = (j * tau) / 24,
      point = (r: number): V => [r * Math.sin(a), r * Math.cos(a), 0.019]
    m.rod(
      '#ffaf3a',
      point(0.246),
      point(j % 3 ? 0.286 : 0.36),
      j % 3 ? 0.006 : 0.015,
      0.95,
    )
  }
  m.ring('#ffcf73', [0, 0, 0], 0.244, undefined, false, 1.47)
  m.ring('#af573a', [0, 0, 0.01], 0.191)
  m.oval('#ffbf35', [0, 0, 0], [0.171, 0.174, 0.13], undefined, 2)
  m.oval('#34203b', [0, 0, 0.126], [0.037, 0.152, 0.022])
}

function Sentinel({ take: t }: Cue) {
  const eye = useRef<T.Group>(null)
  const beam = useRef<T.Group>(null)
  const target = new T.Vector3()
  const axis = new T.Vector3(0, -1, 0)
  useFrame(() => {
    const g = eye.current!
    const onward = t.id === 'breach'
    const depart = onward ? ease(t.s, -0.14, 1.89) : 0
    const x = onward
      ? 0.264 + 3.613 * depart
      : -0.709 + 0.997 * ease(t.s, 0, 0.99)
    g.position.set(
      x,
      2.393 + 0.121 * Math.sin(t.screen * 4),
      -0.055 - 0.744 * depart,
    )
    target.set(2.34 * depart, 1.019, -0.47 * depart).sub(g.position)
    const ray = beam.current!
    ray.quaternion.setFromUnitVectors(axis, target.normalize())
    g.children[0].rotation.set(
      0.71 - 0.84 * depart,
      t.s * 0.33,
      t.screen * 0.21,
    )
  })
  return (
    <group ref={eye}>
      <group>
        <SetPiece build={crown} />
      </group>
      <pointLight intensity={1.65} color="#ffdd7a" distance={2.514} />
      <group ref={beam}>
        {[0.23, 0.42, 0.72].map((r, i) => (
          <mesh key={r} position-y={-0.773}>
            <cylinderGeometry args={[0.023, r, 1.547, 42, 1, true]} />
            <shaderMaterial
              transparent
              blending={T.AdditiveBlending}
              depthWrite={false}
              side={T.DoubleSide}
              vertexShader={`varying float h,f;void main(){vec4 v=modelViewMatrix*vec4(position,1.);
       h=uv.y;f=abs(dot(normalMatrix*normal,normalize(v.xyz)));gl_Position=projectionMatrix*v;}`}
              fragmentShader={`varying float h,f;void main(){
        gl_FragColor=vec4(1.,.67,.207,${0.38 - 0.122 * i}*smoothstep(0.,.2,h)*pow(f,.74));}`}
            />
          </mesh>
        ))}
        <pointLight
          position-y={-1.109}
          color="#ffdb86"
          intensity={1.426}
          distance={1.784}
        />
      </group>
    </group>
  )
}

export function Siege({ take: t }: Cue) {
  return (
    <>
      <Sky
        take={t}
        high="#180c29"
        low="#713046"
        glow="#d74920"
        sun={[-0.821, 0.17, -1]}
        brightness={0.67}
        stars={2}
      />
      <Floor type="moss" color="#39283a" />
      <SetPiece build={village} />
      <SetPiece
        build={village}
        rotation-y={Math.PI * 0.94}
        position={[0, 0, 1.23]}
      />
      <SetPiece build={table} />
      <Briars take={t} />
      <Maw take={t} />
      {[0, 1, 2, 3, 4].map((i) => (
        <LightHouse take={t} key={i} i={i} />
      ))}
      {(t.id === 'sweep' || t.id === 'breach') && <Sentinel take={t} />}
      <pointLight
        color="#ed1045"
        position={[0.56, 1.41, 0.39]}
        intensity={0.9}
        distance={2.31}
      />
      <pointLight
        color="#f32438"
        position={[-0.613, 1.23, -0.291]}
        intensity={0.526}
        distance={1.87}
      />
      <Motes
        take={t}
        at={[0, 1.057, 0]}
        spread={[1.42, 0.352, 1.48]}
        flow={[0, 0.59, 0]}
        size={0.006}
        tint="#ff3658"
        power={1.97}
        gravity={0.088}
        density={592}
      />
    </>
  )
}
