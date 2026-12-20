import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { type Model, random, gold, ink, wood } from '@/three/clay/shaded/model'
import { cable } from '../ground'
import { damp, ease, SetPiece, Shade, type StageProps } from '../craft'
import { local } from '../shops'

// The distant ridge and string lights from the castle shot, with an open
// centre for the field table and both trails of footprints.
function procession(m: Model) {
  const rnd = random(7881)
  const peak = new T.ConeGeometry(1, 1, 7)
  for (let i = 0; i < 42; i++) {
    const x = -42 + i * 2
    const h = 8 + rnd() * 15 + Math.abs(x) * 0.21
    m.put(
      peak,
      '#233558',
      [x, h * 0.31, -36 - rnd() * 11],
      [6, h, 4],
      [0.07, rnd() * 2, 0.25 * (rnd() - 0.5)],
    )
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = side * (5.2 + i * 3.2)
      const z = -18.5 - rnd() * 3
      const h = 4.9 + rnd() * 2.4
      m.drum('#433c60', [x, h / 2, z], 1.14, h)
      m.drum('#392c4d', [x, h, z], 1.36, 0.42)
      m.drum(
        i % 2 ? '#1c4858' : '#502747',
        [x, h + 1.12, z],
        1.36,
        2.29,
        undefined,
        0.35,
        0.06,
        12,
      )
      m.oval(gold, [x, h + 2.36, z], [0.15, 0.23, 0.15])
      for (const a of [-0.86, 0, 0.86]) {
        m.oval(
          '#ff9d49',
          [x + 1.12 * Math.sin(a), h - 0.94, z + 1.12 * Math.cos(a)],
          [0.12, 0.29, 0.13],
          undefined,
          2,
        )
      }
    }
    const x = -0.72 + side * 3.55
    for (const z of [4.44, -3.77]) {
      m.rod(wood, [x, 0, z], [x, 5.65, z], 0.079)
      for (const y of [0.38, 5.37, 5.59]) m.drum(gold, [x, y, z], 0.108, 0.085)
      m.oval(gold, [x, 5.73, z], [0.13, 0.165, 0.13])
    }
    cable(m, [x, 5.56, 4.44], [x, 5.56, -3.77], 14, 0.98)
    cable(m, [x, 5.56, -3.77], [-0.72 + side * 1.2, 5.11, -7.87], 9, 1.14)
    if (side < 0) cable(m, [x, 5.56, 4.44], [-7.97, 5.33, 0.08], 10, 0.81)
    else {
      m.rod(wood, [10.8, 0, 0.36], [10.8, 5.17, 0.36], 0.077)
      m.oval(gold, [10.8, 5.26, 0.36], [0.14, 0.17, 0.14])
      cable(m, [x, 5.56, 4.44], [10.8, 5.12, 0.36], 14, 1.14)
    }
    for (let j = 0; j < 12; j++) {
      const at: [number, number, number] = [
        -0.81 + side * 1.98,
        0.018,
        9.04 + 0.326 * j,
      ]
      m.box('#653840', at, [0.19, 0.039, 0.31])
      m.box(gold, [at[0], 0.041, at[2]], [0.056, 0.012, 0.31])
    }
    for (let i = 0; i < 10; i++) {
      const z = 5.16 - i * 0.934
      m.box('#572941', [-0.72 + side * 1.39, 0.019, z], [0.269, 0.026, 0.89])
      m.box(gold, [-0.72 + side * 1.39, 0.036, z], [0.047, 0.014, 0.87])
      m.box(
        gold,
        [-0.72 + side * 1.39, 0.039, z],
        [0.114, 0.016, 0.114],
        [0, Math.PI / 4, 0],
      )
    }
  }
}

const coats = ['#26a499', '#d6792a', '#276ab1', '#b1463f', '#8441ad', '#1e6e81']
const watchers = [
  [-3.07, 5.1],
  [1.56, 5.52],
  [-2.93, 3.91],
  [1.81, 4.63],
  [-3.89, 2.94],
  [2.82, 2.01],
  [-3.85, -1.95],
  [1.72, -1.07],
  [-2.93, -3.88],
  [1.4, -4.23],
].map(([x, z], i) => {
  const size = i % 4 === 1 ? 0.67 : 0.89 + Math.sin(i * 4.73) * 0.11
  const skin = ['#ffab74', '#a55c39', '#f9cc7d', '#713825'][i % 4]
  return {
    x,
    z,
    size,
    build: (m: Model) =>
      local(m, [0, 0, 0], size, coats[i % coats.length], ink, skin),
  }
})

export function Square({ run }: StageProps) {
  const crowd = useRef<T.Group>(null)
  useFrame((_, dt) => {
    const { settings, selected, beat } = run.view
    if (settings.reduced) return
    const [px, pz] = run.hero.at
    crowd.current!.children.forEach((person, i) => {
      const { x, z } = watchers[i]
      const dx = px - x,
        dz = pz - z
      const standBack = 1 - ease(Math.hypot(dx, dz), 0.29, 1.34)
      const side = Math.sign(x)
      const distance = damp(
        Math.abs(person.position.x - x),
        standBack * 0.88,
        9,
        dt,
      )
      person.position.x = x + side * distance
      const watch =
        selected?.id === 'queen' || beat === 'maw' || beat === 'ring'
      const look = watch
        ? Math.atan2(-1 - x, (beat ? -0.4 : -6) - z)
        : Math.atan2(px - person.position.x, dz)
      const turn = look - person.rotation.y
      const delay = ease(run.age, 0.08 * i, 0.08 * i + 0.65)
      person.rotation.y +=
        Math.atan2(Math.sin(turn), Math.cos(turn)) * damp(0, delay, 5, dt)
      person.rotation.z =
        0.042 * Math.sin(run.t * 3.6 + i * 2.66) + side * distance * 0.12
      person.rotation.x = 0.046 * Math.sin(run.t * 2.4 + i) - 0.12 * delay
    })
  })
  return (
    <>
      <SetPiece build={procession} />
      <group ref={crowd}>
        {watchers.map(({ x, z, size, build }, i) => (
          <group
            key={i}
            position={[x, 0.012, z]}
            rotation-y={-Math.sign(x) * 1.24}
          >
            <SetPiece build={build} />
            <Shade r={size * 0.45} />
          </group>
        ))}
      </group>
    </>
  )
}
