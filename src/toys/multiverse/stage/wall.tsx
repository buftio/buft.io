import { useMemo, useEffect, useRef } from 'react'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { silkmoth } from '@/travel/river/moth'
import { lantern } from '@/travel/river/buildings'
import { type Model, wood, ink, gold } from '@/three/clay/shaded/model'
import { ease, finishClay, release, SetPiece, type StageProps } from './craft'
import { greatWall } from './citadel'
import { Sign } from './sign'
import { Floor, Horizon } from './ground'

function lamp(m: Model) {
  m.drum(ink, [0, 0.12, 0], 0.72, 0.244)
  m.drum(wood, [0, 0.846, 0], 0.166, 1.541)
  m.drum(gold, [0, 1.51, 0], 0.476, 0.147)
  lantern(m, [0, 2.11, 0], 1.65)
}
export function Shut({ run }: StageProps) {
  const moth = useMemo(() => silkmoth(finishClay), [])
  useEffect(() => () => release(moth.root), [moth])
  const tower = run.view.shot === 3
  useFrame(() => {
    if (tower || run.view.settings.reduced) return
    const s = run.since - 12
    const flutter = ease(s, 0.64, 1.33) * (1 - ease(s, 1.47, 2.91))
    const fold = 0.26 + 0.63 * ease(s, 3.08, 4.87)
    moth.fold(
      fold + 0.79 * flutter * (0.5 + 0.5 * Math.cos(s * 18)),
      fold * 0.78 + 0.46 * flutter,
    )
  })
  return (
    <>
      <Horizon air="#3e4f72" sun="#a0bbda" />
      <Floor type="stone" color="#4d465f" />
      {tower ? (
        <group>
          <SetPiece build={greatWall} />
          <group position={[0, 1.91, 1.292]}>
            <Sign
              head="DAYS WITHOUT AN INVASION"
              line="1"
              width={3.28}
              height={1.5}
            />
          </group>
        </group>
      ) : (
        <>
          <SetPiece build={lamp} />
          <group position={[0.12, 1.942, 0.34]} rotation-z={-0.34} scale={0.61}>
            <primitive object={moth.root} />
          </group>
          <pointLight
            position={[0.63, 2.67, 1.11]}
            intensity={1.472}
            color="#fc8955"
            distance={3}
          />
        </>
      )}
    </>
  )
}
export function Jar({ run }: StageProps) {
  const lid = useRef<T.Group>(null)
  const struck = useRef(false)
  const rim = useRef<T.MeshBasicMaterial>(null)
  useFrame(() => {
    if (!lid.current || !rim.current) return
    const s = run.since
    const since = Math.max(0, s - 3.7)
    if (!struck.current && s >= 3.7 && s < 4.1 && !run.view.curtain) {
      struck.current = true
      run.music.tone(98, 0.29, 0.72)
      run.music.tone(1318.51, 0.087, 1.3)
      run.music.rustle(380, 0.18, 0.45)
    }
    const still = run.view.settings.reduced
    lid.current.position.y = still
      ? 0
      : 3.3 * (1 - ease(s, 0.4, 3.7)) +
        0.043 * Math.abs(Math.sin(21 * since)) * Math.exp(-since * 7)
    rim.current.opacity =
      0.32 + (still ? 0 : 0.67 * ease(s, 3.59, 3.7) * Math.exp(-since * 2.9))
  })
  return (
    <group position={[-0.85, 0.034, 0.05]}>
      <group ref={lid}>
        <mesh position-y={1.06}>
          <cylinderGeometry args={[0.927, 1.091, 2.108, 38]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            vertexShader={`
              varying vec3 face, eye;
              void main(){
                vec4 p=modelViewMatrix*vec4(position,1.);
                face=normalMatrix*normal;
                eye=-p.xyz;
                gl_Position=projectionMatrix*p;
              }`}
            fragmentShader={`
              varying vec3 face, eye;
              void main(){
                vec3 n=normalize(face), v=normalize(eye);
                vec3 r=reflect(-v,n);
                float edge=pow(1.-max(dot(n,v),0.),2.);
                float gleam=pow(max(0.,dot(r.xz,vec2(-.91,.414))),49.);
                float fire=pow(max(0.,dot(r.xz,vec2(.78,.625))),21.);
                vec3 c=vec3(.11,.32,.43)+vec3(.38,.58,.71)*edge;
                c+=vec3(.68,.87,.98)*gleam+vec3(1.,.43,.12)*fire;
                gl_FragColor=vec4(c,.15+.68*edge+.43*gleam+.27*fire);
              }`}
          />
        </mesh>
        <mesh position-y={2.122} castShadow>
          <cylinderGeometry args={[0.984, 0.98, 0.183, 36]} />
          <meshStandardMaterial
            color="#af6938"
            roughness={0.46}
            metalness={0.64}
          />
        </mesh>
        <mesh position-y={2.33} rotation-x={0.18}>
          <torusGeometry args={[0.23, 0.048, 8, 32]} />
          <meshStandardMaterial color="#e2a055" metalness={0.5} />
        </mesh>
        <mesh position-y={2.016} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.935, 0.038, 8, 48]} />
          <meshStandardMaterial color="#efac68" metalness={0.45} />
        </mesh>
        <mesh position-y={0.057} rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.091, 0.048, 7, 36]} />
          <meshBasicMaterial
            ref={rim}
            color="#98ecdf"
            transparent
            depthWrite={false}
          />
        </mesh>
        <group position={[0, 1.419, 1.006]} rotation-x={-0.041}>
          <Sign line="TAME BLIGHT" width={1.38} height={0.32} base="#453c32" />
        </group>
      </group>
    </group>
  )
}
