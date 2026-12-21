'use client'

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, MathUtils, SRGBColorSpace, type Group } from 'three'
import { Clay, Goods, palette, pulse, type ModelProps } from './kit'
import { ROCKET } from '../factory'
import { Person } from './person'

function paintTomato() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const brush = (color: string, path: string) => {
    ctx.fillStyle = color
    ctx.fill(new Path2D(path))
  }
  ctx.fillStyle = '#fff1bf'
  ctx.fillRect(0, 0, 128, 128)
  brush('#b83121', 'M62 36 C13 14 1 105 59 106 C114 114 131 23 62 36')
  brush(
    '#ed4930',
    'M59 36 C26 20 7 78 40 94 C66 110 109 84 103 56 Q98 25 59 36',
  )
  brush('#ff7350', 'M47 43 Q24 42 29 72 Q28 54 47 43')
  brush('#fff5ba', 'M47 45 C40 41 29 59 36 60 Q47 52 47 45')
  brush(
    '#255d43',
    'M58 34 Q58 19 72 13 L78 19 Q67 23 65 34 Q81 25 92 34 L70 40 Q81 44 84 55 L61 44 L50 60 L52 43 L33 37 Q40 31 56 35 L45 22 Q58 24 58 34',
  )
  brush('#759536', 'M61 39 Q77 28 87 33 Z M59 38 L51 27 L59 33 Z')
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function TomatoSign() {
  const paint = useMemo(() => paintTomato(), [])
  useEffect(() => () => paint.dispose(), [paint])
  return (
    <>
      <Clay
        color={palette.darkWood}
        size={[0.065, 0.25, 0.065]}
        position={[0, -0.11, 0]}
      />
      <group position={[0, -0.61, 0]}>
        <Clay
          shape="cylinder"
          color="#125955"
          size={[0.97, 0.1, 0.97]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Clay
          shape="cylinder"
          color="#ffb144"
          size={[0.86, 0.04, 0.86]}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0, 0.052]}
        />
        <mesh position={[0, 0, 0.074]}>
          <circleGeometry args={[0.39, 32]} />
          <meshStandardMaterial map={paint} roughness={1} />
        </mesh>
      </group>
      <Clay
        shape="sphere"
        color="#ffc15d"
        size={0.105}
        position={[0, 0, 0.045]}
      />
    </>
  )
}

function Basket() {
  return (
    <>
      <Clay
        shape="cylinder"
        color="#773e26"
        size={[0.56, 0.08, 0.4]}
        position={[0, 0.04, 0]}
      />
      {[0.059, 0.129, 0.2].map((y, i) => (
        <Clay
          key={y}
          shape="torus"
          color={['#c57832', '#b35a24', '#ffc462'][i]}
          position={[0, y, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          size={[0.53 + i * 0.045, 0.36 + i * 0.036, 0.55]}
        />
      ))}
      {[-1, 1].map((side) => (
        <Clay
          key={side}
          shape="smile"
          color="#eea547"
          size={[0.17, 0.18, 0.22]}
          position={[side * 0.29, 0.205, 0]}
          rotation={[0, Math.PI / 2, side * 0.3]}
        />
      ))}
    </>
  )
}

export function Shopfront({
  game,
  reduced,
  scored,
}: ModelProps & { scored: boolean }) {
  const cloth = useRef<Group>(null)
  const fringe = useRef<Group>(null)
  const sign = useRef<Group>(null)
  const keeper = useRef<Group>(null)
  const arm = useRef<Group>(null)
  const reach = useRef<Group>(null)
  const bear = useRef<Group>(null)
  const stock = useRef<Group>(null)
  const basket = useRef<Group>(null)
  const closed = useRef(-10)
  const inviting = useRef(-10)
  const empty = useRef(-10)
  useFrame(() => {
    const g = game.current
    const first = g.registered && !g.sold
    const picked = first && g.held?.item.kind === 'tomato'
    if (!g.registered) closed.current = g.time
    if (first) inviting.current = g.time
    if (!picked) empty.current = g.time
    const age = reduced && g.registered ? 10 : g.time - closed.current
    const open = MathUtils.smoothstep(age, 0, 0.52)
    const depth = 0.055 + open * 0.303
    cloth.current!.scale.z = depth
    fringe.current!.position.z = depth
    fringe.current!.scale.y =
      0.38 + open * 0.62 + pulse(age - 0.32, 0.31) * 0.22

    sign.current!.visible = first
    if (first) {
      const swing = Math.max(0, age - 0.22)
      sign.current!.scale.setScalar(0.88 * MathUtils.smoothstep(swing, 0, 0.27))
      sign.current!.rotation.z =
        swing >= 2 ? 0 : -1.63 * Math.exp(-3.3 * swing) * Math.cos(9.2 * swing)
    }

    const sale = reduced ? 0 : pulse(g.time - g.at.sold, 0.54)
    const retreat =
      reduced && !first
        ? 1
        : MathUtils.smoothstep(g.time - inviting.current, 0, 0.34)
    const lean = MathUtils.smoothstep(age, 0.12, 0.56) * (1 - retreat)
    keeper.current!.position.set(
      0.2,
      0.245 + lean * 0.074,
      0.265 + open * 0.065 + lean * 0.32,
    )
    keeper.current!.rotation.set(
      0.052 * sale - lean * 0.25,
      -0.22 * lean,
      0.07 * lean,
    )
    arm.current!.rotation.set(-1.65 - sale * 0.27, 0, 0.24 + sale * 0.16)
    reach.current!.rotation.x = -0.35 - lean * (picked ? 1.43 : 1.12)

    bear.current!.visible = g.rocket <= ROCKET * 0.5
    stock.current!.visible = !picked
    basket.current!.visible = picked
    if (picked) {
      const placed = reduced
        ? 1
        : MathUtils.smoothstep(g.time - empty.current, 0, 0.2)
      basket.current!.position.z = 0.59 + placed * 0.29
      basket.current!.position.y = 0.7 + Math.sin(Math.PI * placed) * 0.09
    }
  })
  return (
    <>
      <group position={[0, 1.33, 0.04]} rotation={[0.12, 0, 0]}>
        <group ref={cloth} name="striped-awning" userData={{ live: true }}>
          {Array.from({ length: 9 }, (_, i) => (
            <Clay
              key={i}
              color={i % 2 ? '#fff1cf' : '#d6382c'}
              size={[0.19, 0.07, 1]}
              position={[(i - 4) * 0.19, 0, 0.5]}
            />
          ))}
        </group>
        <group ref={fringe} userData={{ live: true }}>
          {Array.from({ length: 9 }, (_, i) => (
            <group key={i} position={[(i - 4) * 0.19, 0, 0]}>
              <Clay
                color={i % 2 ? '#fff1cf' : '#d6382c'}
                size={[0.19, 0.11, 0.06]}
                position={[0, -0.04, 0]}
              />
              <Clay
                shape="bead"
                color={i % 2 ? '#fff1cf' : '#d6382c'}
                size={[0.19, 0.13, 0.065]}
                position={[0, -0.09, 0]}
              />
            </group>
          ))}
        </group>
      </group>
      <group
        ref={sign}
        name="tomato-sign"
        userData={{ live: true }}
        position={[-0.69, 1.325, 0.414]}
        rotation={[-0.82, 0, 0]}
      >
        <TomatoSign />
      </group>
      <group
        ref={keeper}
        name="shopkeeper"
        userData={{ live: true }}
        position={[0.2, 0.245, 0.265]}
        scale={0.78}
      >
        <Person
          outfit="#a9c7a0"
          hat={scored ? 'cap' : 'none'}
          leftArm={reach}
          rightArm={arm}
        />
      </group>
      <group ref={stock}>
        <Goods kind="tomato" position={[-0.33, 0.7, 0.61]} scale={0.52} />
        <group ref={bear}>
          <Goods kind="bear" position={[-0.08, 0.7, 0.58]} scale={0.48} />
        </group>
      </group>
      <group
        ref={basket}
        name="counter-basket"
        userData={{ live: true }}
        position={[0.05, 0.7, 0.88]}
      >
        <Basket />
      </group>
    </>
  )
}
