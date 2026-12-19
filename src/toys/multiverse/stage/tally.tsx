import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { useMemo, useEffect } from 'react'
import { random } from '@/three/clay/shaded/model'
import { patina } from './ground'

const rock = patina('stone')
function tallyTexture(count: number) {
  const face = document.createElement('canvas')
  face.width = 2048
  face.height = 576
  const pen = face.getContext('2d')!
  const rnd = random(172)
  pen.lineCap = 'round'
  const cols = 39
  for (let i = 0; i < count; i++) {
    if (count === 1) {
      pen.beginPath()
      pen.moveTo(306, 92)
      pen.lineTo(355, 431)
      pen.strokeStyle = '#211326'
      pen.lineWidth = 32
      pen.stroke()
      pen.strokeStyle = '#ffdda2'
      pen.lineWidth = 17
      pen.stroke()
      break
    }
    const bundle = Math.floor(i / 5),
      line = i % 5
    const x = 35 + (bundle % cols) * 50.6 + line * 9.1
    const y = 20 + Math.floor(bundle / cols) * 28.7
    const dx = line === 4 ? -39 : 2.3 + rnd() * 2
    const dy = line === 4 ? -4 : 17 + rnd() * 4
    const offset = line === 4 ? 12 + rnd() * 4 : 0
    pen.beginPath()
    pen.moveTo(x + rnd() * 2, y + offset)
    pen.lineTo(x + dx, y + dy + offset)
    pen.strokeStyle = '#1a0d28cc'
    pen.lineWidth = 5.5
    pen.stroke()
    pen.strokeStyle = i % 5 ? '#dab68a' : '#ffe2b1'
    pen.lineWidth = 2.2 + rnd() * 0.8
    pen.stroke()
  }
  const map = new T.CanvasTexture(face)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function Tally({ first = false }: { first?: boolean }) {
  const map = useMemo(() => tallyTexture(first ? 1 : 3653), [first])
  const slab = useMemo(
    () => new RoundedBoxGeometry(1.93, 0.647, 0.528, 2, 0.067),
    [],
  )
  useEffect(() => () => map.dispose(), [map])
  return (
    <group position={[0.014, 0.136, 1.088]} rotation={[-0.06, 0.098, 0.016]}>
      <mesh geometry={slab} castShadow receiveShadow>
        <meshStandardMaterial color="#73606b" onBeforeCompile={rock} />
      </mesh>
      <mesh position-z={0.265}>
        <planeGeometry args={[1.86, 0.559]} />
        <meshStandardMaterial
          transparent
          map={map}
          depthWrite={false}
          roughness={0.95}
        />
      </mesh>
    </group>
  )
}
