import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as T from 'three'
import { has } from '../../story/types'
import { ease, type StageProps } from '../craft'
import { Moonboat } from '../meeting'
import { Flowers } from '../lake-water'
import { Smoke, Spark, useElapsed } from './effects'
import { lotus } from './shots'

const arc = Array.from({ length: 9 }, (_, i) => [
  (i - 4) * 1.85,
  3.7 - 0.245 * (i - 4) ** 2,
])
export function Dawn({ run }: StageProps) {
  return (
    <group position-y={-0.055}>
      <Flowers
        run={run}
        wide
        layout={arc}
        brightness={(i, reflected) => {
          const light = 8.2 + Math.abs(i - 4) * 0.66
          const out = 39 + i * 1.36 - (reflected ? 0.57 : 0)
          return (
            ease(run.since, light, light + 0.64) *
            (1 - ease(run.since, out, out + 0.52))
          )
        }}
      />
    </group>
  )
}

const fires = [
  lotus,
  [-4.4, -8],
  [-2.13, -6.5],
  [0.2, -8.84],
  [2.38, -6.61],
  [5.12, -8.5],
  [7.12, -5.1],
  [-8.84, -2.42],
  [9.78, -2.52],
]
const hearth = new T.Vector3(-0.85, 0.047, 0.05)
function paths() {
  const dots: number[] = []
  const uv: number[] = []
  for (const [i, [x, z]] of fires.entries()) {
    const side = i < 4 || i === 7 ? -1 : 1
    const path = new T.CatmullRomCurve3([
      hearth,
      new T.Vector3(
        -0.85 + side * 1.07,
        0.055,
        i >= 7 ? 1.12 : 0.71 - (i % 4) * 0.32,
      ),
      new T.Vector3(
        i >= 7 ? side * 3.9 : side * (2.07 + 0.38 * Math.abs(i - 3)) - 0.45,
        0.043,
        i >= 7 ? 1.85 : -1.87,
      ),
      new T.Vector3(x * 0.84, 0.042, z * 0.65),
      new T.Vector3(x, -0.32, z),
    ])
    for (const [j, p] of path.getSpacedPoints(155).entries()) {
      dots.push(p.x, p.y, p.z)
      uv.push(j / 155, i)
    }
  }
  return [new Float32Array(dots), new Float32Array(uv)]
}

function Threads({ run }: StageProps) {
  const [dots, uv] = useMemo(() => paths(), [])
  const mat = useRef<T.ShaderMaterial>(null)
  const pulse = useElapsed(run, has(run.view.save, 'fire'))
  const u = useMemo(
    () => ({
      t: { value: 0 },
      burst: { value: 0 },
      lost: { value: 0 },
      pixel: { value: 1 },
    }),
    [],
  )
  useFrame(({ size }) => {
    if (!mat.current) return
    const s = mat.current.uniforms
    s.t.value = run.view.settings.reduced ? 0 : run.t
    s.burst.value = pulse()
    s.lost.value = has(run.view.save, 'shore') ? 1 : 0
    s.pixel.value = size.height
  })
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[dots, 3]} />
        <bufferAttribute attach="attributes-uv" args={[uv, 2]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        uniforms={u}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        vertexShader={`
        uniform float t,burst,lost,pixel;
        varying float glow;
        void main(){
          vec4 v=modelViewMatrix*vec4(position,1.);
          float wave=fract(uv.x-t*.21+uv.y*.219);
          float head=exp(-abs(wave-.5)*55.);
          float fan=exp(-abs(burst-.12-uv.x*1.14)*12.);
          glow=(.22+.94*head+fan)*(1.-lost*step(uv.y,.5))*(1.-smoothstep(.91,1.,uv.x));
          gl_Position=projectionMatrix*v;
          gl_PointSize=clamp(pixel*(.055+.097*head+.125*fan)/max(.2,-v.z),1.,41.);
        }`}
        fragmentShader={`varying float glow;
        void main(){
          vec2 p=gl_PointCoord-.5;
          float d=dot(p,p);
          gl_FragColor=vec4(1.,.49,.105,glow*(exp(-d*47.)+.22*exp(-d*17.)));
        }`}
      />
    </points>
  )
}

export function FirstLights({ run }: StageProps) {
  const { save, selected, panel } = run.view
  const watching = panel === 'inspect' && selected?.id === 'water'
  const watched = has(save, 'shore')
  const watch = useElapsed(run, watching)
  const out = useElapsed(run, watched)
  const spark = useElapsed(run, has(save, 'wick'))
  const hand = useRef<T.Object3D | undefined>(undefined)
  useFrame(({ scene }) => {
    if (spark() >= 0 && spark() < 1 && !hand.current)
      hand.current = scene.getObjectByName('LeftHand')
  })
  return (
    <>
      <group position-y={-0.055}>
        <Flowers
          run={run}
          wide
          layout={fires}
          brightness={(i, mirror) => {
            if (i !== 0) return 1
            if (watched) return mirror ? 0 : 1 - ease(out(), 0.22, 0.58)
            if (mirror && watching) return 1 - ease(watch(), 0.59, 0.95)
            return 1
          }}
        />
      </group>
      <Smoke
        time={() => out() - 0.45}
        at={[lotus[0], -0.04, lotus[1]]}
        size={1.68}
      />
      <Threads run={run} />
      {has(save, 'wick') && <Moonboat run={run} elapsed={spark} />}
      <Spark
        progress={() => spark() / 0.54}
        from={[-0.85, 0.66, 0.05]}
        height={0.68}
        scale={1.69}
        to={(p) => {
          if (hand.current) {
            hand.current.getWorldPosition(p)
            p.y -= 0.37
          } else p.set(run.hero.at[0], 1, run.hero.at[1])
        }}
      />
    </>
  )
}
