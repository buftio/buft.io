import { useMemo } from 'react'
import { Color, DoubleSide } from 'three'
import { Practicals } from '../../three/props/practicals'
import { swatch } from '../../carpet/weave'
import { remembers } from '../../components/paths/memory'
import { launch } from './hull'

const key = 'buft.harbor.v1'

export function launchBoat() {
  try {
    localStorage.setItem(key, '1')
  } catch {}
}

export function hasBoat() {
  if (remembers('beacon')) return true
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

export function Skiff() {
  const hull = useMemo(() => launch(swatch()), [])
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
  const color = new Color()
  const triangle = (
    tone: string | [string, string, string],
    a: Corner,
    b: Corner,
    c: Corner,
  ) => {
    let i = 0
    for (const v of [a, b, c]) {
      color.set(typeof tone === 'string' ? tone : tone[i++])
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
    triangle(['#fffcdd', '#ffd992', '#ffbd6b'], left, crease, t)
    triangle(['#c35a2b', '#fff8b7', '#e59156'], a, left, crease)
    triangle(['#bc4d30', '#e07a41', '#bc3c27'], a, crease, t)
    triangle(['#86352d', '#e4914c', '#a44230'], a, fold, b)
    triangle(['#ffc873', '#fffadb', '#ffea97'], t, right, fold)
    triangle(['#ffe990', '#ffc477', '#f9913e'], a, t, fold)
    triangle(['#ffc771', '#fff8bb', '#ba522c'], fold, right, b)
    triangle(['#89312d', '#dd813d', '#872334'], [-0.305, 0, 0], tip, ridge)
    triangle(['#ec8542', '#fffbbf', '#ffd485'], ridge, tip, [0.275, 0, 0])
    // The lotus seal is printed on the red fold of the 404 boat.
    const paper = (x: number, y: number): Corner => {
      const along = 0.31 + x * 0.16 - y * 0.091
      const up = 0.44 + y * 0.121
      return [
        -0.305 * (1 - along - up) - 0.026 * up,
        0.44 * up + 0.035 * along,
        (0.087 * along + 0.003) * sign,
      ]
    }
    const gold = '#ffcf77'
    const ring = (i: number, r: number) =>
      paper(Math.cos((i * Math.PI) / 10) * r, Math.sin((i * Math.PI) / 10) * r)
    for (let i = 0; i < 20; i++) {
      triangle(gold, ring(i, 0.91), ring(i, 1), ring(i + 1, 1))
      triangle(gold, ring(i, 0.91), ring(i + 1, 1), ring(i + 1, 0.91))
    }
    for (const side of [-1, 0, 1]) {
      const top = paper(0.696 * side, side ? 0.373 : 0.756)
      const root = paper(side * 0.042, -0.48)
      const x = side * 0.31
      triangle(gold, root, paper(x - 0.14, 0.006), top)
      triangle(gold, root, top, paper(x + 0.14, 0.006))
    }
  }
  triangle(
    ['#ff8f3e', '#fff7a4', '#eb4d2f'],
    [0.22, 0.28, 0],
    beacon,
    [0.354, 0.336, 0.032],
  )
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
