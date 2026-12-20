import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useRef, useMemo, useEffect, type RefObject } from 'react'
import { MathUtils, Vector3, type PointLight, type Group } from 'three'
import { StillLife } from '../../three/clay/sculpture'
import { pullCord } from '../../cameos/cafe/patisserie'
import { Practicals, type Glow } from '../../three/props/practicals'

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
  handle,
  evening,
  paused,
  onLamp,
}: {
  handle: RefObject<HTMLButtonElement | null>
  evening: boolean
  paused: boolean
  onLamp: () => void
}) {
  const lamp = useRef<PointLight>(null)
  const cord = useRef<Group>(null)
  const last = useRef(evening)
  const elapsed = useRef(1)
  const grip = useMemo(() => new Vector3(), [])
  const target = useRef({ x: 0, y: 0 })
  const extension = useRef(0)
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    const button = handle.current
    if (!button) return
    let anchor = 0
    function grab(event: PointerEvent) {
      if (!button || !event.isPrimary || event.button !== 0) return
      button.setPointerCapture(event.pointerId)
      anchor = event.clientY
    }
    function tug(event: PointerEvent) {
      if (!button?.hasPointerCapture(event.pointerId)) return
      extension.current = MathUtils.clamp(
        (event.clientY - anchor) / 65,
        0,
        0.58,
      )
      invalidate()
    }
    function release() {
      extension.current = 0
      invalidate()
    }
    button.addEventListener('pointerdown', grab)
    button.addEventListener('pointermove', tug)
    button.addEventListener('lostpointercapture', release)
    return () => {
      button.removeEventListener('pointerdown', grab)
      button.removeEventListener('pointermove', tug)
      button.removeEventListener('lostpointercapture', release)
    }
  }, [handle, invalidate])
  useFrame(({ camera, size }, delta) => {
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
    chain.scale.y =
      1 + extension.current + 0.19 * Math.sin(Math.PI * Math.min(1, t / 0.21))
    chain.rotation.z =
      -chain.parent.rotation.z +
      Math.sin(t * Math.PI * 4) * Math.exp(-5 * t) * 0.22
    const button = handle.current
    if (!button) return
    camera.updateMatrixWorld()
    chain.localToWorld(grip.set(0, -0.465, 0)).project(camera)
    const x = Math.round(((1 + grip.x) * size.width) / 2)
    const y = Math.round(((1 - grip.y) * size.height) / 2)
    // Keep the hit area steady while the bead swings or follows a drag.
    const pin = target.current
    const distance = Math.max(Math.abs(x - pin.x), Math.abs(y - pin.y))
    if (distance > 48 || (distance > 8 && t === 1 && !extension.current)) {
      pin.x = x
      pin.y = y
      button.style.setProperty('transform', `translate(${x}px, ${y}px)`)
    }
    const offset = `${x - pin.x}px ${y - pin.y}px`
    if (button.style.getPropertyValue('--grip') !== offset)
      button.style.setProperty('--grip', offset)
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
    float width=max(.038,.85*fwidth(wood.y));
    float ink=.013*(1.-smoothstep(0.,width,grout))/width;
    float oak=.134+.052*cos(slat*3.7)+.012*grain+ink;
    oak *= smoothstep(1.24,1.27,length(p));
    float ambient=.39*exp(-1.12*dot(p,p));
    vec2 canopy=p-vec2(-.18,.18);
    ambient+=.44*exp(-3.3*dot(canopy,canopy));
    vec2 stool=p*(p.y>0.?1.:-1.)-vec2(-.5,.82);
    ambient+=.83*exp(-12.*dot(stool,stool));
    vec2 pool=stool-vec2(-.17,.27);
    ambient+=.3*exp(-4.2*dot(pool,pool));
    ambient+=.71*exp(-13.*dot(p,p));
    vec2 lamp=p-vec2(1.65,-1.35);
    ambient+=.9*exp(-9.*dot(lamp,lamp));
    vec2 books=p-vec2(1.47,.45);
    ambient+=.59*exp(-14.*dot(books,books));
    float wall=min(p.x+2.14,p.y+1.84);
    ambient+=.6*exp(-3.*max(0.,wall));
    gl_FragColor=vec4(.194,.045,.135,min(.8,ambient+oak));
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

// A single wrap of translucent paint tucked behind the mouldings.
// The two walls share their corner and the arched light stays open.
const plaster = `
  varying vec3 pos;
  float sq(float x){return x*x;}
  float shade(vec2 d,vec2 span,float blur) {
    vec2 excess=max(abs(d)-span,0.);
    return exp(-dot(excess,excess)/sq(blur));
  }
  void main(){
    bool side=pos.x < -2.18;
    float u=side?pos.z:pos.x;
    float v=pos.y;
    vec2 p=vec2(u,v);
    float c=u+(side?1.88:2.20);
    float ao=.49*exp(-4.*c)+.25*exp(-9.*max(0.,v-.70));
    if(side){
      vec2 frame=p-vec2(.70,1.376);
      ao+=.64*shade(frame,vec2(.433,.517),.064);
      ao+=.28*shade(frame,vec2(.424,.51),.193);
      ao+=.46*shade(p-vec2(-.875,1.502),vec2(.548,.04),.056);
      ao+=.35*shade(p-vec2(-.808,1.374),vec2(.526,.12),.221);
      ao+=.29*shade(p-vec2(-1.036,1.693),vec2(.146,.083),.131);
    }else{
      float arch=length(vec2(u,max(v-1.25,0.)));
      if(arch<.632) discard;
      ao+=.33*exp(-8.*(arch-.631));
      ao+=.37*shade(p-vec2(-.017,2.326),vec2(.94,.084),.135);
      ao+=.21*shade(p-vec2(-.064,2.203),vec2(.92,.12),.20);
      ao+=.23*shade(p-vec2(-1.55,.947),vec2(.442,.183),.231);
    }
    float check=cos(24.*u+17.*v)*cos(24.*u-17.*v);
    float petal=smoothstep(.5,.97,check);
    float weave=.015*check+.025*petal+.006*cos(u*48.);
    gl_FragColor=vec4(.117,.082,.216,clamp(.045+ao+weave,0.,.68));
  }
`
const walls = new Float32Array([
  -2.19, 0.695, 1.551, -2.19, 0.695, -1.868, -2.19, 2.66, -1.868, -2.19, 2.66,
  1.551, 2.28, 0.695, -1.868, 2.28, 2.66, -1.868,
])
const triangles = new Uint16Array([0, 1, 2, 0, 2, 3, 1, 4, 5, 1, 5, 2])
export function CafeShadows() {
  return (
    <mesh raycast={() => {}}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[walls, 3]} />
        <bufferAttribute attach="index" args={[triangles, 1]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexShader={`varying vec3 pos;void main(){
          pos=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
        }`}
        fragmentShader={plaster}
      />
    </mesh>
  )
}
