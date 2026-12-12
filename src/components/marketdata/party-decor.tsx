'use client'

import { useEffect, useMemo } from 'react'
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { Studio, studio, piece, plum, honey } from './models/studio'
import { FloorCushion, TeaTray, Radio } from './models/party-props'
import { Figurine } from './models/figurine'
import { type PartyLayout } from './party-layout'

export function PartyDecor({ layout }: { layout: PartyLayout }) {
  const side = layout.width / 2 - 0.65
  const z = layout.near - 0.2
  const { wire, garland } = useMemo(() => {
    const path = new CatmullRomCurve3([
      new Vector3(-side, 2.3, z),
      new Vector3(0, 1.85, z + 0.12),
      new Vector3(side, 2.3, z),
    ])
    const garland = studio()
    for (const x of [-side, side]) {
      garland.cylinders.push(piece(plum, [x, 1.15, z], [0.069, 2.3, 0.069]))
      garland.beads.push(piece(honey, [x, 2.337, z], 0.135))
    }
    for (let i = 0; i < 17; i++) {
      const point = path.getPoint((i + 0.5) / 17)
      const { x, y, z } = point
      const drop = i % 2 ? 0.128 : 0.197
      garland.cylinders.push(
        piece(honey, [x, y - drop / 2, z], [0.037, drop, 0.037]),
      )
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
    return { wire: new TubeGeometry(path, 36, 0.015, 5, false), garland }
  }, [side, z])
  useEffect(() => () => wire.dispose(), [wire])
  return (
    <>
      <mesh
        position={[0, -0.03, (layout.near + layout.far) / 2]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[layout.width * 0.48, (layout.far - layout.near) / 2 + 1, 1]}
        receiveShadow
      >
        <circleGeometry args={[1, 64]} />
        <meshStandardMaterial color="#b1c5ad" roughness={1} />
      </mesh>
      <mesh geometry={wire}>
        <meshStandardMaterial color="#6c3b45" roughness={1} />
      </mesh>
      <Studio model={garland} />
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
    </>
  )
}
