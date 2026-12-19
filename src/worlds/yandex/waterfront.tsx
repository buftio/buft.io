import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  MathUtils,
  TorusGeometry,
  type Group,
  type ShaderMaterial,
  type Texture,
} from 'three'
import { clay, light } from '../../three/clay/painted'
import { launch } from '../../components/harbor/launch'
import { useMemory } from '../../components/paths/memory'
import { Handoff } from '../../components/paths/flight/handoff'
import { Pin, type PathPin } from '../../components/paths/pin'
import { Practicals, type Glow } from '../../three/props/practicals'
import { Miniature } from './miniature'

const iron = '#27344e'
const cream = '#fff0ce'
const red = '#eb513c'
const gold = '#f5b75b'
const lantern = light('#fff1b8')
const tower = -1.418

function jetty(delivering: boolean) {
  const { slab, drum, box, oval, place, lights, finish } = clay()
  const port = delivering ? lantern : light('#598da4')
  box(0, 0.015, -1.69, 10.8, 0.072, 0.105, '#4a505e')
  for (let i = -16; i <= 16; i++) {
    const x = i * 0.324
    box(x, 0.066, -1.67, 0.023, 0.087, 0.025, iron)
    oval(x, 0.107, -1.67, 0.037, 0.04, 0.037, lantern)
  }
  slab(tower, 0.016, 0, 1.41, 0.169, 0.811, '#2b405c')
  slab(tower, 0.104, 0, 1.42, 0.061, 0.829, '#637e8d')
  for (let i = 0; i < 5; i++) {
    const x = tower - 0.63 + i * 0.315
    drum(x, 0.048, 0.399, 0.035, 0.035, 0.235, iron, 8)
    drum(x, 0.169, 0.4, 0.037, 0.036, 0.034, port, 8)
  }
  for (const side of [-1, 1]) {
    const x = tower + side * 0.493
    slab(x, 0.22, 0.026, 0.31, 0.179, 0.37, side === -1 ? red : '#329799')
    for (const k of [-1, 0, 1])
      box(x + k * 0.073, 0.22, 0.212, 0.013, 0.161, 0.018, iron)
    slab(x, 0.319, 0.03, 0.305, 0.032, 0.368, cream)
  }
  drum(tower, 0.174, 0, 0.312, 0.34, 0.122, iron, 24)
  for (let i = 0; i < 5; i++) {
    const r = 0.262 - i * 0.022
    drum(
      tower,
      0.316 + i * 0.167,
      0,
      r - 0.022,
      r,
      0.167,
      i % 2 ? red : cream,
      24,
    )
    if (i % 2 === 0) {
      const angle = 0.22 * (i - 2)
      const x = tower + Math.sin(angle) * r
      const z = Math.cos(angle) * r
      slab(x, 0.31 + i * 0.167, z, 0.066, 0.099, 0.034, iron, 0, angle)
      if (delivering)
        slab(
          x,
          0.329 + i * 0.167,
          z + 0.016,
          0.037,
          0.045,
          0.018,
          lantern,
          0,
          angle,
        )
    }
  }
  drum(tower, 1.079, 0, 0.274, 0.169, 0.074, iron, 24)
  drum(tower, 1.12, 0, 0.276, 0.276, 0.03, gold, 24)
  drum(tower, 1.257, 0, 0.152, 0.152, 0.243, light('#ffb052'), 24)
  drum(tower, 1.257, 0, 0.155, 0.155, 0.165, lantern, 24)
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    const x = Math.cos(a)
    const z = Math.sin(a)
    box(tower + x * 0.247, 1.186, z * 0.247, 0.016, 0.121, 0.016, iron)
    if (i % 2 === 0)
      box(tower + x * 0.158, 1.254, z * 0.158, 0.018, 0.246, 0.018, iron)
  }
  place(new TorusGeometry(0.248, 0.012, 5, 24))(
    tower,
    1.244,
    0,
    1,
    1,
    1,
    iron,
    0,
    0,
    Math.PI / 2,
  )
  drum(tower, 1.372, 0, 0.242, 0.242, 0.049, iron, 24)
  drum(tower, 1.46, 0, 0.034, 0.253, 0.154, red, 24)
  drum(tower, 1.565, 0, 0.013, 0.019, 0.136, iron, 8)
  oval(tower, 1.641, 0, 0.073, 0.077, 0.073, light('#ff805a'))
  lights.push({
    position: [tower, 1.258, 0.18],
    color: '#ff9a28',
    radius: 0.51,
    strength: delivering ? 0.72 : 0.34,
    bias: 0.085,
  })
  return { island: finish(), lights }
}

const vertexShader = `
  varying vec2 surface;
  void main(){
    // Continue the water down to the wooden sill at the camera's fixed pitch.
    surface=vec2(position.x,position.z+(.1965-position.y)*9./1.96);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`

const fragmentShader = `
  varying vec2 surface;
  uniform sampler2D skyline;
  uniform float time, dusk, boat, beacon;
  void main(){
    vec2 p=surface;
    float distanceFromBank=p.y+1.765;
    float swell=sin(4.2*p.x+5.7*p.y+.62*time);
    float curl=sin(11.*p.x-13.*p.y+1.16*swell-.83*time);
    float ripple=sin(25.*p.y+4.*p.x+1.4*curl+1.6*time);
    float fleck=smoothstep(.24,1.,ripple)*smoothstep(-.28,.81,curl+.32*swell);
    float strip=p.x+.071*curl+.035*ripple;
    vec2 uv=vec2(.5+strip/10.8,.23+distanceFromBank*.045+.02*swell+.014*ripple);
    vec3 reflection=sqrt(texture2D(skyline,uv).rgb);
    vec3 sea=mix(vec3(.117,.344,.42),vec3(.04,.118,.21),dusk);
    sea=mix(sea,reflection,.17+.52*exp(-1.23*distanceFromBank));
    sea+=vec3(.017,.029,.044)*(swell+.71*curl)+vec3(.19,.25,.26)*fleck;
    vec2 quay=abs(p-vec2(-1.418,0.))-vec2(.71,.42);
    vec2 lab=abs(p-vec2(1.436,0.))-vec2(1.,1.03);
    float shore=min(length(max(quay,vec2(0.))),length(max(lab,vec2(0.))));
    sea*=.36+.64*smoothstep(0.,.34,shore);
    float lens=strip+1.418;
    float lamp=exp(-73.*lens*lens)*smoothstep(.38,.8,p.y);
    sea+=vec3(1.,.63,.25)*lamp*(.18+.77*fleck)*beacon;
    float pier=exp(-1.44*abs(p.y-1.06))*(1.-smoothstep(.81,1.06,abs(strip-1.436)));
    sea+=mix(vec3(.15,.6,.77),vec3(.97,.53,.12),.5+.5*cos(strip*12.))
      *pier*(.15+.86*fleck)*smoothstep(.04,.98,cos(23.27*(strip-1.436)-3.14));
    vec2 hull=(p-vec2(boat,.765))*vec2(2.34,5.);
    sea*=.46+.54*smoothstep(.16,1.26,length(hull));
    sea+=vec3(.86,.41,.16)*exp(-49.*pow(abs(strip-boat+.11),2.)-2.*abs(p.y-1.02))*fleck;
    gl_FragColor=vec4(sea,1.);
  }
`

function freight(delivering: boolean) {
  const { oval, slab, box, finish } = clay()
  slab(0.17, 0.172, 0, 0.19, 0.143, 0.163, '#e59d43')
  box(0.17, 0.172, 0, 0.036, 0.147, 0.169, cream)
  box(0.17, 0.172, 0, 0.195, 0.037, 0.17, cream)
  if (delivering) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const z = side * (0.129 + i * 0.019)
        oval(
          -0.249 - i * 0.108,
          -0.055,
          z,
          0.208 - i * 0.02,
          0.01,
          0.038,
          light(i % 2 ? '#8cd6d9' : '#fff1cf'),
          0,
          -side * 0.176,
        )
      }
    }
  }
  return finish()
}

const beam: Glow[] = [
  { position: [0, 0, 0], radius: 0.68, color: '#ffae4f', strength: 1.34 },
  { position: [0, 0, 0], radius: 0.21, color: '#fff1c0', strength: 1.86 },
]
const answer: Glow[] = [
  { position: [0, 0, 0], radius: 0.458, color: '#6dfff2', strength: 1.36 },
  { position: [0, 0, 0], radius: 0.116, color: '#f5fff6', strength: 2.12 },
]
const pulse = (time: number) =>
  MathUtils.smootherstep(time, 0, 0.17) -
  MathUtils.smootherstep(time, 0.25, 0.6)

export function Waterfront({
  link,
  skyline,
  hour,
  lit,
  reduced,
}: {
  link: PathPin
  skyline: Texture
  hour: number
  lit: boolean
  reduced: boolean
}) {
  const delivering = useMemory('beacon')
  const { island, lights } = useMemo(() => jetty(delivering), [delivering])
  const water = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      skyline: { value: skyline },
      time: { value: 0 },
      dusk: { value: MathUtils.smoothstep(hour, 3, 6) },
      boat: { value: 0 },
      beacon: { value: 1 },
    }),
    [hour, skyline],
  )
  const hull = useMemo(() => launch(), [])
  const deck = useMemo(() => freight(delivering), [delivering])
  const boat = useRef<Group>(null)
  const beacon = useRef<Group>(null)
  const reply = useRef<Group>(null)
  const signal = useRef({ lit, delivering, age: 0, voyage: 0 })
  useFrame(({ invalidate, clock }, delta) => {
    const state = signal.current
    if (state.delivering !== delivering || (lit && !state.lit)) state.age = 0
    state.delivering = delivering
    state.lit = lit
    const dt = Math.min(delta, 0.06)
    state.age += dt
    state.voyage = delivering ? state.voyage + dt : 0
    const age = reduced ? 5 : state.age
    const t = reduced ? 0 : clock.elapsedTime
    const travel = reduced
      ? Number(delivering)
      : MathUtils.smootherstep(state.voyage, 1.25, 3.68)
    boat.current!.position.set(
      -0.936 + 0.19 * travel,
      0.067 + 0.009 * Math.sin(t * 1.9),
      0.765,
    )
    boat.current!.rotation.z = 0.04 * Math.sin(t * 2.6)
    const call = pulse(age - 0.42) + pulse(age - 1.05)
    const surface = water.current!.uniforms
    surface.boat.value = boat.current!.position.x
    surface.time.value = t
    surface.beacon.value = delivering ? 1.22 + call : 0.73
    if (!delivering) return
    if (age < 3.7) invalidate()
    const receive = pulse(age - 1.84)
    beacon.current!.scale.setScalar(0.3 + call)
    reply.current!.scale.setScalar(0.42 + 0.72 * receive)
  })
  return (
    <group name="marketdata-harbor" position={[0, 0.92, -4.15]}>
      <mesh position-y={-0.21}>
        <boxGeometry args={[10.8, 0.393, 3.53]} />
        <shaderMaterial
          ref={water}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>
      <Miniature key={String(delivering)} parts={island} />
      <Practicals lights={lights} />
      {delivering && (
        <group ref={beacon} position={[tower, 1.258, 0.22]}>
          <Practicals lights={beam} />
        </group>
      )}
      <Handoff prop="boat" departure>
        <group ref={boat} name="delivery-boat" rotation-y={-0.17}>
          <Miniature parts={hull} />
          <Miniature key={String(delivering)} parts={deck} />
          {delivering && (
            <group ref={reply} position={[-0.014, 0.295, 0.05]}>
              <Practicals lights={answer} />
            </group>
          )}
        </group>
      </Handoff>
      <Pin link={link} position={[-1.214, 0.705, 0.32]} />
    </group>
  )
}
