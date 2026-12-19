'use client'

import { useEffect, useMemo } from 'react'
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { Practicals, type Glow } from '../../three/props/practicals'
import { Studio, studio, piece, plum, honey } from '../../cameos/weavers/studio'
import { FloorCushion, TeaTray, Radio } from '../../cameos/weavers/party-props'
import { PartyFloor } from '../../carpet/party-floor'
import { Figurine } from '../../cameos/weavers/figurine'
import { type PartyLayout } from '../../carpet/party-layout'

export function PartyDecor({ layout }: { layout: PartyLayout }) {
  const side = layout.width / 2 - 0.65
  const z = layout.near - 0.2
  const { wire, garland, bulbs } = useMemo(() => {
    const path = new CatmullRomCurve3([
      new Vector3(-side, 2.3, z),
      new Vector3(0, 1.85, z + 0.12),
      new Vector3(side, 2.3, z),
    ])
    const garland = studio()
    const bulbs: Glow[] = []
    for (const x of [-side, side]) {
      garland.cylinders.push(piece(plum, [x, 1.15, z], [0.069, 2.3, 0.069]))
      garland.beads.push(piece(honey, [x, 2.337, z], 0.135))
      garland.cylinders.push(
        piece('#e66c43', [x, 0.14, z], [0.52, 0.33, 0.52]),
        piece(honey, [x, 0.29, z], [0.55, 0.08, 0.55]),
      )
      for (const leaf of [-1, 0, 1])
        garland.beads.push(
          piece(
            leaf ? '#2a7670' : '#6a9d70',
            [x + leaf * 0.13, 0.44, z + 0.07],
            [0.18, 0.48, 0.16],
            [0, 0, -leaf * 0.64],
          ),
        )
    }
    for (let i = 0; i < 17; i++) {
      const point = path.getPoint((i + 0.5) / 17)
      const { x, y, z } = point
      const drop = i % 2 ? 0.128 : 0.197
      garland.cylinders.push(
        piece(honey, [x, y - drop / 2, z], [0.037, drop, 0.037]),
      )
      bulbs.push({
        position: [x, y - drop, z],
        radius: 0.52,
        color: '#ffae48',
        strength: 0.7,
      })
      garland.lights.push(
        piece(
          i % 2 ? '#ffca6a' : '#ff995d',
          [x, y - drop, z],
          [0.169, 0.213, 0.169],
        ),
        piece(
          '#fff6bb',
          [x - 0.01, y - drop + 0.015, z + 0.028],
          [0.123, 0.161, 0.137],
        ),
      )
    }
    return { wire: new TubeGeometry(path, 36, 0.015, 5, false), garland, bulbs }
  }, [side, z])
  useEffect(() => () => wire.dispose(), [wire])
  return (
    <>
      <PartyFloor layout={layout} />
      <mesh geometry={wire}>
        <meshStandardMaterial color="#6c3b45" roughness={1} />
      </mesh>
      <Studio model={garland} />
      <Practicals lights={bulbs} />
      <group position={[0, 0, -0.872]} scale={0.84}>
        <group position={[0.15, 0.015, 0]}>
          <TeaTray cups={3} />
        </group>
        <group position={[-0.6, 0, 0.4]} rotation={[0, 1, 0]}>
          <FloorCushion color="#ba7862" />
          <group position={[0, 0.13, 0]} scale={0.65}>
            <Figurine pose="sit" color="#779582" variant={4} />
          </group>
        </group>
        <group position={[0.8, 0, -0.25]} rotation={[0, -1.6, 0]}>
          <FloorCushion color="#d5b966" round />
          <group position={[0, 0.17, 0]} scale={0.7}>
            <Figurine pose="sit" color="#be8b99" variant={5} />
          </group>
        </group>
        <Radio position={[-0.6, 0, -0.5]} rotation={[0, -0.4, 0]} />
      </group>
    </>
  )
}
