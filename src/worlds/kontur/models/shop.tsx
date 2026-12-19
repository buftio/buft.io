'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils, type Group } from 'three'
import { StillLife } from '../../../three/clay/sculpture'
import { football } from '../../../cameos/kickabout/kickabout'
import { useMemory } from '../../../components/paths/memory'
import {
  Bake,
  Clay,
  Goods,
  Plinth,
  Slim,
  palette,
  pulse,
  type ModelProps,
} from './kit'
import { Practicals } from '../../../three/props/practicals'
import { ROCKET } from '../factory'
import { Person } from './person'

const lamps = [-0.62, -0.32, 0, 0.32, 0.62].map((x) => ({
  position: [x, 1.26, 0.834] as [number, number, number],
  color: '#ffc575',
  radius: 0.3,
  strength: 0.41,
}))

export function Shop({ game, reduced }: ModelProps) {
  const scored = useMemory('goal')
  const ball = useRef<Group>(null)
  const bear = useRef<Group>(null)
  const keeper = useRef<Group>(null),
    arm = useRef<Group>(null),
    drawer = useRef<Group>(null)
  useFrame(() => {
    const p = reduced
      ? 0
      : pulse(game.current.time - game.current.at.sold, 0.54)
    if (bear.current) bear.current.visible = game.current.rocket <= ROCKET * 0.5
    if (keeper.current) keeper.current.rotation.x = p * 0.052
    if (arm.current)
      arm.current.rotation.set(-1.65 - p * 0.27, 0, 0.24 + p * 0.16)
    if (drawer.current) drawer.current.position.z = 0.65 + p * 0.15
    const t = reduced ? 3 : game.current.time
    const jump = scored ? MathUtils.smoothstep(t, 0.68, 1.52) : 0
    const bounce = scored
      ? pulse(t - 0.68, 0.84) * 0.61 + pulse(t - 1.52, 0.34) * 0.12
      : 0
    const x = -0.688 * (1 - jump)
    ball.current!.position.set(
      x,
      1.665 + 0.373 * jump + bounce + p * 0.153,
      -0.16 - jump * 0.19,
    )
    ball.current!.rotation.z = -x / 0.198 - p * 0.41
  })
  return (
    <Slim>
      <Practicals lights={lamps} />
      <group
        name="match-ball"
        ref={ball}
        scale={0.198}
        rotation={[0.35, 0.52, 0]}
      >
        <StillLife build={football} />
      </group>
      <Bake>
        <Plinth color="#d7e5ce" />
        <Clay
          color="#edc793"
          size={[1.65, 0.95, 0.86]}
          position={[0, 0.64, -0.38]}
        />
        {[-0.78, 0.78].map((x) => (
          <Clay
            key={x}
            color="#e4b679"
            size={[0.16, 1.25, 1.4]}
            position={[x, 0.78, -0.12]}
          />
        ))}
        <Clay
          color="#167d78"
          size={[1.8, 0.13, 0.95]}
          position={[0, 1.4, -0.39]}
        />
        <group position={[0, 1.5, -0.38]} rotation={[0, -0.12, 0]}>
          <Clay color="#b8763b" size={[1.04, 0.25, 0.64]} />
          <Clay
            color="#69482e"
            size={[0.86, 0.05, 0.49]}
            position={[0, 0.13, 0]}
          />
          {[-0.46, 0.46].map((x) => (
            <Clay
              key={x}
              color="#f1d393"
              size={[0.09, 0.34, 0.65]}
              position={[x, 0.045, 0]}
            />
          ))}
          {[-0.24, 0.24].map((x) => (
            <group key={x} position={[x, 0.25, 0]}>
              <Clay
                shape="sphere"
                color={x < 0 ? '#ea6945' : '#f3c346'}
                size={[0.4, 0.34, 0.4]}
              />
              <Clay
                color="#416b40"
                size={[0.15, 0.045, 0.12]}
                position={[0.04, 0.16, 0]}
                rotation={[0, 0, 0.3]}
              />
            </group>
          ))}
          <Clay
            color="#f1d393"
            size={[1.1, 0.08, 0.08]}
            position={[0, 0.15, 0.31]}
          />
        </group>
        <Clay
          color={palette.wood}
          size={[0.44, 0.82, 0.065]}
          position={[0.5, 0.61, 0.07]}
        />
        <Clay
          color={palette.glass}
          size={[0.3, 0.5, 0.02]}
          position={[0.5, 0.74, 0.112]}
        />
        <Clay
          shape="sphere"
          color={palette.mustard}
          size={0.055}
          position={[0.63, 0.5, 0.12]}
        />
        <Clay
          color={palette.teal}
          size={[0.92, 0.66, 0.07]}
          position={[-0.28, 0.71, 0.08]}
        />
        <Clay
          color={palette.glass}
          size={[0.8, 0.54, 0.025]}
          position={[-0.28, 0.71, 0.12]}
        />
        <Clay
          color="#fff9ef"
          size={[0.035, 0.57, 0.035]}
          position={[-0.28, 0.71, 0.145]}
        />
        <Clay
          color={palette.wood}
          size={[1.53, 0.48, 0.37]}
          position={[0, 0.37, 0.6]}
        />
        <Clay
          color="#fff9ef"
          size={[1.65, 0.09, 0.44]}
          position={[0, 0.65, 0.62]}
        />
        <Goods kind="potato" position={[-0.57, 0.7, 0.62]} scale={0.52} />
        <Goods kind="tomato" position={[-0.33, 0.7, 0.61]} scale={0.52} />
        <group ref={bear}>
          <Goods kind="bear" position={[-0.08, 0.7, 0.58]} scale={0.48} />
        </group>
        <Clay
          color={palette.steel}
          size={[0.28, 0.18, 0.23]}
          position={[0.51, 0.8, 0.56]}
        />
        <Clay
          color={palette.ink}
          size={[0.2, 0.07, 0.045]}
          position={[0.51, 0.85, 0.69]}
        />
        <group
          name="cash-drawer"
          ref={drawer}
          userData={{ live: true }}
          position={[0.51, 0.726, 0.65]}
        >
          <Clay color={palette.ink} size={[0.26, 0.06, 0.23]} />
          <Clay
            color={palette.steel}
            size={[0.24, 0.055, 0.04]}
            position={[0, 0, 0.12]}
          />
        </group>
        <Clay
          color={palette.wood}
          size={[0.49, 0.14, 0.3]}
          position={[0.2, 0.19, 0.27]}
        />
        <group
          name="shopkeeper"
          ref={keeper}
          userData={{ live: true }}
          position={[0.2, 0.245, 0.265]}
          scale={0.78}
        >
          <Person
            outfit="#a9c7a0"
            hat={scored ? 'cap' : 'none'}
            rightArm={arm}
          />
        </group>
        {Array.from({ length: 9 }, (_, i) => (
          <group key={i} position={[-0.72 + i * 0.18, 1.28, 0.188]}>
            <Clay
              color={i % 2 ? '#fff1cf' : '#d6382c'}
              size={[0.18, 0.07, 0.32]}
              rotation={[-0.18, 0, 0]}
            />
            <Clay
              color={i % 2 ? '#fff1cf' : '#d6382c'}
              size={[0.18, 0.116, 0.06]}
              position={[0, -0.078, 0.146]}
            />
            <Clay
              shape="bead"
              color={i % 2 ? '#fff1cf' : '#d6382c'}
              size={[0.18, 0.125, 0.065]}
              position={[0, -0.127, 0.146]}
            />
          </group>
        ))}
      </Bake>
    </Slim>
  )
}
