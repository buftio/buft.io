'use client'

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  CanvasTexture,
  DoubleSide,
  Object3D,
  SRGBColorSpace,
  type InstancedMesh,
} from 'three'
import { colorsFor, paintRug, type RugDesign } from './design'

export function useRugTexture(design: RugDesign) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 270
    canvas.height = 390
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    result.anisotropy = 4
    return result
  }, [])
  useLayoutEffect(() => {
    const canvas = texture.image as HTMLCanvasElement
    paintRug(canvas.getContext('2d')!, design, canvas.width, canvas.height)
    texture.needsUpdate = true
  }, [design, texture])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

export function Rug({
  design,
  width = 1.25,
  length = 1.8,
  rolled = false,
}: {
  design: RugDesign
  width?: number
  length?: number
  rolled?: boolean
}) {
  const map = useRugTexture(design)
  const fringe = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    if (!fringe.current) return
    const strand = new Object3D()
    for (let i = 0; i < 28; i++) {
      const x = (((i % 14) + 0.5) / 14 - 0.5) * width
      const sign = i < 14 ? -1 : 1
      const lengthScale = 0.86 + 0.21 * Math.sin(i * 43)
      strand.position.set(x, 0, sign * (length / 2 + 0.058 * lengthScale))
      strand.rotation.y =
        Math.sin(i * 15) * 0.17 + sign * Math.cos(i * 0.5) * 0.085
      strand.scale.z = lengthScale
      strand.updateMatrix()
      fringe.current.setMatrixAt(i, strand.matrix)
    }
    fringe.current.instanceMatrix.needsUpdate = true
  }, [width, length, rolled])
  if (rolled)
    return (
      <group>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, width, 24]} />
          <meshStandardMaterial map={map} roughness={1} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * (width / 2 + 0.005), 0.14, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.1, 0.1, 0.015, 20]} />
            <meshStandardMaterial color={colorsFor(design)[3]} roughness={1} />
          </mesh>
        ))}
      </group>
    )
  return (
    <group>
      <mesh position={[0, -0.018, 0]} receiveShadow>
        <boxGeometry args={[width, 0.035, length]} />
        <meshStandardMaterial color={colorsFor(design)[0]} roughness={1} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.006, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial map={map} side={DoubleSide} roughness={1} />
      </mesh>
      <instancedMesh ref={fringe} args={[undefined, undefined, 28]}>
        <boxGeometry args={[0.025, 0.02, 0.14]} />
        <meshStandardMaterial color={colorsFor(design)[3]} roughness={1} />
      </instancedMesh>
    </group>
  )
}
