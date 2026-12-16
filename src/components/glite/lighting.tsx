import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils, type PointLight, type Group } from 'three'
import { StillLife } from './miniature'
import { pullCord } from './patisserie'
import { Practicals, type Glow } from '../three/practicals'

const lantern: Glow[] = [
  {
    position: [0, 1.55, 0],
    radius: 1.4,
    strength: 0.24,
    color: '#ff9442',
    bias: 0.43,
  },
  {
    position: [0, 1.68, 0],
    radius: 0.83,
    strength: 0.24,
    color: '#ffc368',
    bias: 0.41,
  },
]
export function LampLight({
  evening,
  paused,
  onLamp,
}: {
  evening: boolean
  paused: boolean
  onLamp: () => void
}) {
  const lamp = useRef<PointLight>(null)
  const cord = useRef<Group>(null)
  const last = useRef(evening)
  const elapsed = useRef(1)
  useFrame(({ invalidate }, delta) => {
    const dt = Math.min(delta, 0.05)
    const goal = evening ? 4.6 : 0
    if (lamp.current)
      lamp.current.intensity = paused
        ? goal
        : MathUtils.damp(lamp.current.intensity, goal, 9, dt)
    const chain = cord.current
    if (!chain?.parent) return
    if (last.current !== evening) elapsed.current = 0
    last.current = evening
    elapsed.current = paused ? 1 : Math.min(1, elapsed.current + dt)
    const t = elapsed.current
    if (t < 1) invalidate()
    chain.scale.y = 1 + 0.19 * Math.sin(Math.PI * Math.min(1, t / 0.21))
    chain.rotation.z =
      -chain.parent.rotation.z +
      Math.sin(t * Math.PI * 4) * Math.exp(-5 * t) * 0.22
  })
  const pull = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    onLamp()
  }
  return (
    <>
      <pointLight
        ref={lamp}
        position={[0, 1.6, 0]}
        intensity={4.6}
        color="#ffb457"
        distance={5}
        decay={2}
      />
      <group ref={cord} position={[0.169, 1.679, 0.065]} onClick={pull}>
        <StillLife build={pullCord} />
      </group>
      <group visible={evening}>
        <Practicals lights={lantern} />
      </group>
    </>
  )
}

const floor = `
  varying vec2 p;
  void main() {
    vec2 wood=p*vec2(1., 3.4);
    float slat=floor(wood.y);
    float gap=fract(wood.y);
    float join=fract(.53*wood.x+slat*.36);
    float grout=min(min(gap,1.-gap), 6.*min(join,1.-join));
    float grain=sin(wood.y*51.+4.*sin(wood.x*4.+slat));
    float oak=.135+.06*cos(slat*3.7)+.017*grain + .3*(1.-smoothstep(0.,.037,grout));
    oak *= smoothstep(1.24,1.27,length(p));
    float ambient=.58*exp(-1.55*dot(p,p));
    vec2 stool=p*(p.y>0.?1.:-1.)-vec2(-.5,.82);
    ambient+=.6*exp(-11.*dot(stool,stool));
    ambient+=.59*exp(-16.*dot(p,p));
    vec2 lamp=p-vec2(1.65,-1.35);
    ambient+=.82*exp(-12.*dot(lamp,lamp));
    vec2 books=p-vec2(1.47,.45);
    ambient+=.59*exp(-14.*dot(books,books));
    float wall=min(p.x+2.14,p.y+1.84);
    ambient+=.6*exp(-3.*max(0.,wall));
    gl_FragColor=vec4(.23,.054,.08,min(.71,ambient+oak));
  }`
export function CafeFloor() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.045, -0.3]}>
      <planeGeometry args={[4.56, 3.76]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexShader={`varying vec2 p;void main(){
        p=vec2(position.x,-position.y-.30);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`}
        fragmentShader={floor}
      />
    </mesh>
  )
}
