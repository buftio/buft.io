import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import {
  MathUtils,
  Color,
  type DirectionalLight,
  type HemisphereLight,
  type PointLight,
} from 'three'
import { ascent, padX, padZ } from './flight'
import type { Game } from './factory'

const moon = new Color('#a1cdff')
const sun = new Color('#ffda9d')
const evening = new Color('#8899ec')
const sky = new Color('#bad5ff')
const ground = new Color('#c6765c')
const dusk = new Color('#773971')

export function Mood({
  game,
  reduced,
}: {
  game: RefObject<Game>
  reduced: boolean
}) {
  const fill = useRef<HemisphereLight>(null)
  const key = useRef<DirectionalLight>(null)
  const rim = useRef<DirectionalLight>(null)
  const warm = useRef<PointLight>(null)
  const orchard = useRef<PointLight>(null),
    stall = useRef<PointLight>(null)
  const day = useRef(-1)
  const following = useRef(false)
  useFrame(({ size }, dt) => {
    if (!key.current || !warm.current || !fill.current) return
    const live = game.current.registered
    const was = day.current
    day.current = live
      ? reduced
        ? 1
        : Math.min(1, day.current + Math.min(0.05, dt) / 1.38)
      : 0
    const g = game.current
    const age = g.time - g.at.launched
    if (!reduced && g.launched && age < 4.08) {
      const height = ascent(age) + 1.65
      const tall = size.width / size.height < 0.8
      const light = warm.current
      light.position.set(
        padX + (tall ? 2.28 : 1.78),
        height + 1.4,
        padZ + (tall ? 1.78 : 2.28),
      )
      light.color.set('#fff2d2')
      light.intensity = 22 * MathUtils.smootherstep(age, 0.17, 1.14)
      if (orchard.current) {
        orchard.current.position.set(padX, height - 1.76, padZ)
        orchard.current.intensity =
          2.85 * MathUtils.smootherstep(age, 0.26, 0.65)
      }
      following.current = true
      return
    }
    if (was === day.current && !following.current) return
    if (following.current) {
      warm.current.position.set(-7.7, 2.25, 2.4)
      warm.current.color.set('#ffac58')
      orchard.current?.position.set(-10.15, 1.86, -1.34)
      following.current = false
    }
    const t = MathUtils.smootherstep(day.current, 0, 1)
    fill.current.color.lerpColors(evening, sky, t)
    fill.current.groundColor.lerpColors(dusk, ground, t)
    fill.current.intensity = 0.98 + t * 0.45
    if (rim.current) rim.current.intensity = 0.86 - 0.41 * t
    key.current.color.lerpColors(moon, sun, t)
    key.current.intensity = 1.34 + t * 1.96
    warm.current.intensity = 10.4 * (1 - t)
    if (orchard.current) orchard.current.intensity = 9.6 * (1 - t) + 0.67
    if (stall.current) stall.current.intensity = 4.34 * (1 - t) + 0.64
  })
  return (
    <>
      <color attach="background" args={['#777898']} />
      <fog attach="fog" args={['#b8a3b9', 40, 78]} />
      <hemisphereLight ref={fill} args={['#8899ec', '#773971', 1.03]} />
      <pointLight
        ref={warm}
        color="#ffac58"
        position={[-7.7, 2.25, 2.4]}
        intensity={10.4}
        distance={5.75}
      />
      <pointLight
        ref={orchard}
        color="#ffbd79"
        position={[-10.15, 1.86, -1.34]}
        distance={6.2}
      />
      <pointLight
        ref={stall}
        color="#ffad4b"
        position={[-3.05, 1.9, -1.53]}
        distance={4}
      />
      <directionalLight
        ref={rim}
        position={[7, 3, -11]}
        color="#ffba79"
        intensity={0.86}
      />
      <directionalLight
        ref={key}
        color="#a1cdff"
        position={[-14, 11, 5]}
        intensity={1.34}
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-bias={-0.00015}
        shadow-normalBias={0.035}
        shadow-radius={1.35}
        shadow-intensity={0.88}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-17, 17, 16, -16, 1, 42]}
        />
      </directionalLight>
    </>
  )
}
