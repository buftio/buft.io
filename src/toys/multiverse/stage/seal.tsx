import { useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import {
  type Model,
  gold,
  ink,
  ivory,
  copper,
  random,
} from '@/three/clay/shaded/model'
import { SetPiece, ease, up, type StageProps } from './craft'
import { has } from '../story/types'

function handle(m: Model) {
  m.box('#842536', [0, 0.017, 0], [0.763, 0.034, 0.301])
  m.box(wood, [0, 0.074, 0], [0.801, 0.095, 0.342])
  m.box(gold, [0, 0.102, 0], [0.788, 0.029, 0.35])
  m.drum(copper, [0, 0.131, 0], 0.14, 0.059)
  m.drum(wood, [0, 0.328, 0], 0.086, 0.349, undefined, 0.18, 0.123)
  m.ring(gold, [0, 0.459, 0], 0.134, up)
  m.oval(wood, [0, 0.564, 0], [0.194, 0.192, 0.183])
  m.drum(gold, [0, 0.736, 0], 0.076, 0.03)
}
const wood = '#792738'
function sheet(m: Model) {
  m.box('#bc7539', [0, 0, 0], [1.18, 0.056, 1.454])
  m.box(ivory, [0, 0.036, 0], [1.144, 0.029, 1.391])
  for (let i = 0; i < 4; i++)
    m.box(
      ink,
      [-0.07, 0.052, 0.31 + i * 0.064],
      [i === 3 ? 0.48 : 0.83, 0.004, 0.01],
    )
  m.ring(gold, [0.406, 0.054, 0.45], 0.113, up)
}
function print(aiko: boolean, imprint: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 420
  const c = canvas.getContext('2d')!
  const rnd = random(802)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  if (imprint) {
    c.strokeStyle = c.fillStyle = '#a32136'
    c.lineWidth = 19
    c.strokeRect(14, 14, 996, 392)
    c.lineWidth = 5
    c.strokeRect(41, 42, 942, 336)
    c.font = '900 285px Georgia'
    c.fillText('HIRED', 512, 224, 879)
    c.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 6200; i++)
      c.fillRect(rnd() * 1024, rnd() * 420, rnd() * 6, rnd() * 5)
  } else {
    c.fillStyle = '#451d2c'
    c.font = 'bold 53px Georgia'
    c.fillText('N I G H T    W A T C H', 512, 91)
    c.fillRect(79, 157, 866, 4)
    c.font = 'italic 125px Georgia'
    c.fillText(aiko ? 'Aiko Tanaka' : 'Samuel Okafor', 512, 271, 862)
  }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
export function Seal({ run }: StageProps) {
  const aiko = has(run.view.save, 'aiko')
  const [title, mark] = useMemo(
    () => [print(aiko, false), print(aiko, true)],
    [aiko],
  )
  const stamp = useRef<T.Group>(null),
    press = useRef<T.Mesh>(null)
  useEffect(
    () => () => {
      title.dispose()
      mark.dispose()
    },
    [title, mark],
  )
  useFrame(() => {
    if (!stamp.current || !press.current) return
    const t = run.view.settings.reduced ? 3 : run.beatTime
    const fall = Math.min(1, t / 0.79) ** 2
    const rise = ease(t, 1.054, 1.86)
    stamp.current.position.y = 0.054 + (1 - fall) * 1.53 + rise * 1.796
    stamp.current.position.x = 0.02 + rise * 0.668
    stamp.current.rotation.z = 0.332 * rise + 0.078 * (1 - fall)
    press.current.visible = t >= 0.789
  })
  return (
    <group position={[0.48, 1.826, -0.592]} rotation-y={-0.112}>
      <SetPiece build={sheet} />
      <mesh position={[0, 0.056, -0.37]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.01, 0.416]} />
        <meshBasicMaterial map={title} transparent depthWrite={false} />
      </mesh>
      <group position={[0, 0, 0.074]} rotation-y={0.21}>
        <mesh position={[0.02, 0.057, 0]} rotation-x={-Math.PI / 2} ref={press}>
          <planeGeometry args={[0.757, 0.306]} />
          <meshStandardMaterial
            map={mark}
            metalness={0.16}
            roughness={0.28}
            alphaTest={0.18}
            transparent
            depthWrite={false}
          />
        </mesh>
        <group ref={stamp}>
          <SetPiece build={handle} />
        </group>
      </group>
      <pointLight
        position={[-0.32, 1.1, 0.14]}
        intensity={1.438}
        distance={2.35}
        color="#ffc867"
      />
    </group>
  )
}
