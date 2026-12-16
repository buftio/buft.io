import { useMemo } from 'react'
import { launch } from '../harbor/launch'

const key = 'buft.harbor.v1'

export function launchBoat() {
  try {
    localStorage.setItem(key, '1')
  } catch {}
}

export function hasBoat() {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

export function Skiff() {
  const hull = useMemo(() => launch(false), [])
  return (
    <mesh>
      <bufferGeometry {...hull} />
      <meshBasicMaterial vertexColors toneMapped={false} />
    </mesh>
  )
}
