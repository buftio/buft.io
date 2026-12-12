import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { projectAngle, waterLevel } from '@/lib/projects'
import type { Ripples } from './ripples'
import { hasBoat, Skiff } from './skiff'

function Crossing({ reduced }: { reduced: boolean }) {
  const boat = useRef<THREE.Group>(null)
  const hull = useRef<THREE.Group>(null)
  const sheen = useRef<THREE.ShaderMaterial>(null)
  const [point] = useState(() => new THREE.Vector3())
  const clock = useRef(0)
  useFrame(({ camera, size }, delta) => {
    const aspect = size.width / size.height
    const phone = (size.width < 700 || aspect <= 0.94) && size.height > 500
    if (!reduced) clock.current += Math.min(delta, 0.05)
    const t = clock.current % 73
    const group = boat.current!
    const x = reduced ? (phone ? 2.87 : 3.27) : t * 0.41 - 0.55
    group.position.set(x, 0, phone ? -4.95 : -7.6)
    group.updateWorldMatrix(true, false)
    point.setFromMatrixPosition(group.matrixWorld).project(camera)
    const shore = 0.69 + (phone ? 0.114 : 0) - 0.233 / Math.min(1, 2 / aspect)
    group.visible = (point.y + 1) * 0.5 < shore && point.x < 1.4
    if (!group.visible) return
    hull.current!.position.y = 0.063 + 0.009 * Math.sin(2.5 * t)
    hull.current!.rotation.z = 0.025 * Math.sin(1.95 * t)
    sheen.current!.uniforms.time.value = t
  })
  return (
    <group ref={boat}>
      <group ref={hull} scale={[1.12, 0.79, 1.12]}>
        <Skiff />
      </group>
      <mesh
        position={[-0.42, 0.005, 0.44]}
        rotation-x={-Math.PI / 2}
        renderOrder={-1}
      >
        <planeGeometry args={[2, 1.55]} />
        <shaderMaterial
          ref={sheen}
          transparent
          depthWrite={false}
          uniforms={{ time: { value: 0 } }}
          vertexShader={`varying vec2 p;
        void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={`varying vec2 p;
          uniform float time;
          void main(){
            vec2 q=vec2(p.x-.42,.44-p.y);
            float wake=1.-smoothstep(.018,.072,abs(abs(q.y)-(.10-.19*q.x)));
            float wave=sin(q.y*57.-time*3.+q.x*3.);
            float light=exp(-abs(q.x+.11+.044*wave)*11.-abs(q.y)*3.);
            float trail=wake*smoothstep(-1.35,-.46,q.x)*(1.-smoothstep(-.4,.25,q.x));
            float shade=1.-smoothstep(.28,.57,length(q*vec2(1.,2.)));
            vec3 color=mix(vec3(.16,.035,.048),vec3(1.,.63,.22),min(1.,trail+light*(1.+wave)));
            gl_FragColor=vec4(color,.64*shade+.45*trail+.62*light);
          }`}
        />
      </mesh>
    </group>
  )
}

export function LakeLife({
  reduced,
  ripples,
}: {
  reduced: boolean
  ripples: Ripples
}) {
  const [visited] = useState(hasBoat)
  const clock = useRef(0)
  const bank = useRef<THREE.Group>(null)
  const fish = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Mesh>(null)
  useFrame(({ size }, dt) => {
    const phone =
      (size.width < 700 || size.width / size.height <= 0.94) &&
      size.height > 500
    const angle = projectAngle(-1) + (phone ? 0.31 : 0)
    bank.current!.rotation.y = angle
    if (reduced) return
    const last = clock.current
    const t = (clock.current = (last + Math.min(dt, 0.05)) % 37)
    const start = 5.6,
      duration = 0.62
    const u = (t - start) / duration
    const trout = fish.current!
    trout.visible = u >= 0 && u < 1
    const landed = last < start + duration && t >= start + duration
    if (!trout.visible && !landed) return
    const z = phone ? 2.62 : 2.76
    const left = phone ? -1.37 : -2.83
    const span = phone ? 1.03 : 1.26
    const splash = (x: number) =>
      ripples.add(
        x * Math.cos(angle) + z * Math.sin(angle),
        z * Math.cos(angle) - x * Math.sin(angle),
      )
    if (last < start && t >= start) splash(left)
    if (landed) return splash(left + span)
    const height = 4.9 * duration * duration
    trout.position.set(left + span * u, height * u * (1 - u), z)
    trout.rotation.z = Math.atan2(height * (1 - 2 * u), span)
    trout.scale.setScalar(Math.min(1, u * 14, (1 - u) * 14))
    tail.current!.rotation.y = Math.sin(u * 24) * 0.65
  }, -0.75)
  return (
    <group ref={bank} position-y={waterLevel}>
      {visited && <Crossing reduced={reduced} />}
      {!reduced && (
        <group ref={fish} visible={false}>
          <mesh scale={[0.145, 0.051, 0.042]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial
              color="#ffe3ac"
              roughness={0.29}
              metalness={0.35}
            />
          </mesh>
          <mesh position={[0.087, 0.013, 0.033]}>
            <sphereGeometry args={[0.012, 6, 4]} />
            <meshBasicMaterial color="#461812" />
          </mesh>
          <mesh position={[-0.04, 0.038, 0]} rotation-z={0.6} scale-z={0.22}>
            <coneGeometry args={[0.05, 0.084, 4]} />
            <meshLambertMaterial color="#d45822" />
          </mesh>
          <mesh
            ref={tail}
            position-x={-0.165}
            rotation-z={-Math.PI / 2}
            scale-z={0.24}
          >
            <coneGeometry args={[0.064, 0.132, 5]} />
            <meshLambertMaterial color="#fa733d" side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  )
}
