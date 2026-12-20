import { useRef, useMemo } from 'react'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { whaleGeometry } from '@/cameos/whale/folk'
import { Traveller } from '../stage/cast'
import { Motes } from './effects'
import { ease, type Cue } from './take'

function Bones({ take }: Cue) {
  const whale = useMemo(() => whaleGeometry(), [])
  const ref = useRef<T.Mesh>(null)
  const mat = useRef<T.ShaderMaterial>(null)
  useFrame(() => {
    ref.current!.position.x = (take.p - 0.52) * 2.43
    mat.current!.uniforms.time.value = take.s
  })
  return (
    <mesh
      ref={ref}
      geometry={whale}
      rotation={[-Math.PI / 2, 0, 0.17]}
      scale={0.891}
      position={[0, -0.449, 0.098]}
      renderOrder={5}
    >
      <shaderMaterial
        ref={mat}
        vertexColors
        transparent
        depthWrite={false}
        uniforms={{ time: { value: 0 } }}
        blending={T.AdditiveBlending}
        vertexShader={`
     uniform float time;
     varying float rib;
     varying vec2 pos;
     void main(){
       vec3 p=position;
       p.y+=.037*cos(p.x*6.+time*4.);
       rib=1.-smoothstep(.36,.82,color.r);
       pos=p.xy;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`}
        fragmentShader={`
     uniform float time;
     varying vec2 pos;
     varying float rib;
     void main(){
       if(cameraPosition.y<-.46)discard;
       float foam=sin(pos.x*77.+pos.y*27.+time*5.)*.31+cos(pos.y*117.+sin(pos.x*12.+time)*8.)*.32;
       gl_FragColor=vec4(vec3(.138,.68,1.74),(.09+rib*.66)*(.75+foam));
     }`}
      />
    </mesh>
  )
}
function Wake({ take }: Cue) {
  const ripple = useRef<T.ShaderMaterial>(null)
  useFrame(() => {
    ripple.current!.uniforms.t.value = take.s - 0.53
  })
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position={[0.05, -0.442, 0]}
      renderOrder={7}
    >
      <planeGeometry args={[2, 2, 1, 1]} />
      <shaderMaterial
        ref={ripple}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        uniforms={{ t: { value: 0 } }}
        vertexShader={`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`
   varying vec2 q;uniform float t;
   void main(){
    if(cameraPosition.y<-.46||t<0.)discard;
    float a=atan(q.y,q.x);
    float d=length(q*vec2(.88,1.06))+.007*sin(a*9.+t*6.)+.004*sin(a*22.);
    float r=d-(.115+.71*t);
    float wave=exp(-abs(r)*252.)+exp(-abs(r+.021)*125.)*.54+.36*exp(-abs(r+.087)*181.);
    float w=.76+.22*sin(a*17.)+.19*sin(q.x*122.+q.y*89.+t*5.);
    gl_FragColor=vec4(.38,1.,1.59,w*wave*1.4*(1.-smoothstep(.52,.97,t)));
   }`}
      />
    </mesh>
  )
}
export function Waterline({ take }: Cue) {
  const stride = useRef<T.Group>(null)
  const boot = useMemo(() => new T.Vector3(), [])
  useFrame(() => {
    const body = stride.current!
    const phase = ease(take.s, 0, 0.57)
    const weight = ease(take.s, 0.53, 0.66) - ease(take.s, 0.665, 1.11)
    const foot = body.getObjectByName('RightFoot')!
    body.position.set(0, 0, 0)
    body.updateMatrixWorld()
    const axis = new T.Vector3(0, 0, 1).applyQuaternion(
      foot.parent!.getWorldQuaternion(new T.Quaternion()).invert(),
    )
    if (!foot.userData.neutral) foot.userData.neutral = foot.quaternion.clone()
    foot.quaternion
      .copy(foot.userData.neutral)
      .premultiply(new T.Quaternion().setFromAxisAngle(axis, -0.207 * phase))
    foot.getWorldPosition(boot)
    body.position.set(
      -0.13 - 0.57 * (1 - phase),
      -0.367 + 0.336 * (1 - phase) - 0.035 * weight,
      0.018,
    )
    body.position.sub(boot)
  }, 2)
  return (
    <>
      <Bones take={take} />
      <group ref={stride} rotation-y={1.505} scale={1.37}>
        <Traveller run={take.run} other stride={1} />
      </group>
      <Wake take={take} />
      <Motes
        take={take}
        at={[0, -0.44, 0]}
        spread={[0.127, 0.01, 0.06]}
        flow={[0.13, 0.72, 0]}
        gravity={2.5}
        span={0.55}
        speed={0.71}
        size={0.011}
        wind={0.03}
        start={0.53}
        tint="#9edcff"
        power={4}
        density={90}
      />
      <pointLight
        position={[0.23, 0.26, -0.31]}
        intensity={2.75}
        color="#77abff"
        distance={1.94}
      />
    </>
  )
}
