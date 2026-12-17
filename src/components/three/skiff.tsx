import { useMemo } from 'react'
import { Color, DoubleSide } from 'three'
import { Practicals } from './practicals'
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

type Corner = [number, number, number]
const beacon: Corner = [0.22, 0.383, 0]
const spark = [
  { position: beacon, color: '#ffc144', radius: 0.22, strength: 0.87 },
]
function folds() {
  const positions: number[] = [],
    colors: number[] = []
  const triangle = (tone: string, a: Corner, b: Corner, c: Corner) => {
    const color = new Color(tone)
    for (const v of [a, b, c]) {
      positions.push(...v)
      colors.push(color.r, color.g, color.b)
    }
  }
  const left: Corner = [-0.51, 0.23, 0],
    right: Corner = [0.51, 0.26, 0],
    tip: Corner = [-0.026, 0.44, 0]
  for (const sign of [-1, 1]) {
    const a: Corner = [-0.27, -0.082, 0.061 * sign]
    const b: Corner = [0.27, -0.082, 0.06 * sign]
    const t: Corner = [0.008, 0.064, 0.145 * sign]
    const ridge: Corner = [0, 0.035, 0.087 * sign]
    const crease: Corner = [-0.22, 0.016, 0.092 * sign]
    const fold: Corner = [0.18, 0.023, 0.107 * sign]
    triangle('#ffefac', left, crease, t)
    triangle('#e7974d', a, left, crease)
    triangle('#cf682e', a, crease, t)
    triangle('#cb6034', a, fold, b)
    triangle('#fff1a9', t, right, fold)
    triangle('#ffb450', a, t, fold)
    triangle('#dd773d', fold, right, b)
    triangle('#bc5130', [-0.305, 0, 0], tip, ridge)
    triangle('#ffd984', ridge, tip, [0.275, 0, 0])
  }
  triangle('#ff6440', [0.22, 0.28, 0], beacon, [0.354, 0.336, 0.032])
  triangle('#683229', [0.208, 0.06, 0], [0.23, 0.06, 0], beacon)
  return {
    vertices: new Float32Array(positions),
    colors: new Float32Array(colors),
  }
}

export function Origami() {
  const { vertices, colors } = useMemo(() => folds(), [])
  return (
    <group scale={1.08}>
      <mesh>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[vertices, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <meshBasicMaterial vertexColors side={DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={beacon}>
        <octahedronGeometry args={[0.036]} />
        <meshBasicMaterial color="#fffacf" toneMapped={false} />
      </mesh>
      <Practicals lights={spark} />
    </group>
  )
}
