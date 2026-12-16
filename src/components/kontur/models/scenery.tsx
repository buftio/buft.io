'use client'

import { ivory } from '../../three/finishes'
import { Practicals } from '../../three/practicals'
import { memo } from 'react'
import { BORDER, H, W, toWorld } from '../map'
import type { ModelProps } from './kit'
import { Miniatures, miniatures } from './miniatures'
import { plantOrchard } from './orchard'
import { railway } from './railway'
import { SceneryLife } from './scenery-life'

const edge = toWorld(BORDER, 0)[0]
const town = miniatures()
const { box, slab, drum, round, glass, wedge } = town
const shade = '#514157'
const iron = '#34525b'
const pine = ['#27716b', '#4da181', '#9dc376']
const apricot = '#f3a448'

function frame() {
  const width = W / 2
  const depth = H / 2
  slab('#695267', [0, -0.15, 0], [W + 0.66, 0.24, H + 0.66])
  slab('#c7ada1', [edge, -0.019, 0], [1, 0.028, H])
  for (const s of [-1, 1]) {
    box(iron, [0, -0.04, s * (depth + 0.14)], [W + 0.54, 0.15, 0.28])
    box(iron, [s * (width + 0.14), -0.04, 0], [0.28, 0.15, H])
    slab('#dab078', [0, 0.041, s * (depth + 0.14)], [W + 0.33, 0.012, 0.048])
    slab('#dab078', [s * (width + 0.14), 0.041, 0], [0.048, 0.012, H])
    for (const x of [-width, edge, width]) {
      box('#c89055', [x, 0.033, s * (depth + 0.14)], [0.48, 0.061, 0.29])
      for (const pin of [-0.13, 0.13])
        drum(ivory, [x + pin, 0.07, s * (depth + 0.14)], [0.065, 0.028, 0.065])
    }
    slab(
      '#96b890',
      [(edge - 19) / 2, -0.14, s * (depth + 4.75)],
      [19 + edge, 0.18, 9.5],
    )
    slab(
      '#e9c78d',
      [(edge + 19) / 2, -0.14, s * (depth + 4.75)],
      [19 - edge, 0.18, 9.5],
    )
    slab(
      s < 0 ? '#96b890' : '#e9c78d',
      [s * (width + 4.5), -0.14, 0],
      [9, 0.18, H],
    )
  }
}

function station(x: number, z: number, roof: string) {
  box('#f3d299', [x, 0.64, z], [2.23, 1.39, 1.69])
  box('#ae6f53', [x, 0.12, z], [2.32, 0.32, 1.77])
  for (const s of [-1, 1]) {
    wedge(
      '#f3d299',
      [x + s * 1.12, 1.32, z],
      [1.12, 0.57, 1.68],
      [0, s > 0 ? Math.PI : 0, 0],
    )
    box(roof, [x + s * 0.61, 1.63, z], [1.47, 0.19, 2.07], [0, 0, -s * 0.47])
    for (const offset of [-0.68, 0, 0.68])
      slab(
        iron,
        [x + s * 0.62, 1.725, z + offset],
        [1.42, 0.04, 0.054],
        [0, 0, -s * 0.47],
      )
    const pane = x + s * 0.71
    box(iron, [pane, 0.79, z + 0.85], [0.52, 0.67, 0.09])
    glass('#f8b05a', [pane, 0.79, z + 0.91], [0.4, 0.54, 0.043])
    slab(ivory, [pane, 0.82, z + 0.94], [0.45, 0.044, 0.05])
    box(roof, [pane, 0.45, z + 0.95], [0.63, 0.1, 0.22])
  }
  box(iron, [x, 0.54, z + 0.87], [0.59, 1.09, 0.11])
  glass(apricot, [x, 0.81, z + 0.94], [0.4, 0.37, 0.035])
  box('#d79864', [x, 0.09, z + 1.03], [0.89, 0.22, 0.42])
  drum(iron, [x, 1.44, z + 0.88], [0.6, 0.12, 0.6], [Math.PI / 2, 0, 0])
  drum(ivory, [x, 1.44, z + 0.96], [0.49, 0.06, 0.49], [Math.PI / 2, 0, 0])
  for (const s of [-1, 1])
    slab(
      shade,
      [x + s * 0.052, 1.49, z + 1],
      [0.045, 0.19, 0.04],
      [0, 0, -s * 0.82],
    )
}

function lamp(x: number, z: number) {
  drum(iron, [x, 0.77, z], [0.11, 1.65, 0.11])
  drum(iron, [x, 0.14, z], [0.27, 0.37, 0.27])
  drum(apricot, [x, 0.33, z], [0.18, 0.085, 0.18])
  box(iron, [x, 1.5, z], [0.44, 0.1, 0.44])
  glass('#ffdf9a', [x, 1.74, z], [0.31, 0.42, 0.31])
  box(iron, [x, 1.99, z], [0.55, 0.11, 0.55])
  round(iron, [x, 2.05, z], [0.45, 0.26, 0.45])
  round(apricot, [x, 2.2, z], 0.14)
}

function orchardLights() {
  const x = -11.32
  const start = -4.4
  const gap = (1.76 - start) / 10
  lamp(x, start)
  const height = (i: number) => 1.79 - 0.43 * Math.sin(i * 0.1 * Math.PI)
  for (let i = 0; i < 10; i++) {
    const z = start + i * gap
    const y = height(i)
    const dy = height(i + 1) - y
    slab(
      iron,
      [x, y + dy / 2, z + gap / 2],
      [0.027, 0.027, Math.hypot(dy, gap)],
      [-Math.atan2(dy, gap), 0, 0],
    )
    if (i === 0) continue
    drum(iron, [x, y - 0.052, z], [0.081, 0.129, 0.081])
    glass('#ffe497', [x, y - 0.167, z], [0.12, 0.14, 0.12])
  }
}

function reader(x: number, z: number) {
  box('#ce9566', [x, 0.38, z], [1.72, 0.16, 0.56])
  for (const s of [-1, 1]) {
    box(iron, [x + s * 0.64, 0.16, z], [0.12, 0.42, 0.49])
    box('#b6724b', [x, 0.71 + s * 0.1, z - 0.24], [1.72, 0.17, 0.1])
  }
  box('#a05235', [x + 0.51, 0.64, z + 0.03], [0.46, 0.36, 0.29])
  slab(apricot, [x + 0.51, 0.65, z + 0.18], [0.09, 0.14, 0.03])
  x -= 0.19
  round('#27617a', [x, 0.78, z], [0.57, 0.67, 0.46])
  round('#ce885e', [x, 1.23, z + 0.04], [0.54, 0.51, 0.5])
  round(iron, [x, 1.37, z - 0.02], [0.59, 0.31, 0.54])
  drum('#c34b3c', [x, 1.46, z + 0.04], [0.64, 0.13, 0.61], [0, 0, -0.13])
  round('#ef6947', [x, 1.51, z + 0.03], [0.59, 0.2, 0.54])
  round(apricot, [x, 1.62, z + 0.05], 0.095)
  for (const s of [-1, 1]) {
    round(shade, [x + s * 0.103, 1.2, z + 0.268], 0.055)
    box(iron, [x + s * 0.13, 0.46, z + 0.25], [0.2, 0.24, 0.44])
    round(shade, [x + s * 0.13, 0.24, z + 0.45], [0.22, 0.33, 0.34])
    round(
      '#27617a',
      [x + s * 0.29, 0.81, z + 0.18],
      [0.21, 0.24, 0.43],
      [-0.38, 0, 0],
    )
    box(
      ivory,
      [x + s * 0.18, 0.89, z + 0.46],
      [0.39, 0.048, 0.41],
      [0.52, 0, s * 0.28],
    )
    round('#ce885e', [x + s * 0.33, 0.91, z + 0.38], 0.15)
  }
}

function grove() {
  for (const [x, z, h] of [
    [-14.9, -2.95, 1.27],
    [-14.6, 0.75, 1.14],
    [-12.7, -7.8, 1.31],
    [-4, -8.3, 0.9],
    [1.7, -7.7, 1.08],
    [5.8, -9, 1.26],
    [-12.1, 7.4, 0.87],
    [2, 8.7, 1],
  ]) {
    drum('#865445', [x, h * 0.68, z], [0.26, h * 1.51, 0.26])
    for (let i = 0; i < 3; i++) {
      const width = h * (1.68 - i * 0.32)
      round(pine[i], [x, h * (1.19 + i * 0.55), z], [width, h * 1.43, width])
    }
  }
  for (const [x, z] of [
    [12.6, -2.8],
    [14, 0.12],
    [9, -8.4],
    [12.3, -7.7],
  ]) {
    drum('#aa724e', [x, 1, z], [0.23, 2.2, 0.23], [0, 0, 0.12])
    for (let j = 0; j < 7; j++) {
      const a = (j * Math.PI * 2) / 7
      round(
        pine[j % 3],
        [x - 0.12 + Math.sin(a) * 0.53, 2.07, z + Math.cos(a) * 0.53],
        [0.55, 0.19, 1.62],
        [0, a, 0],
      )
    }
    round('#865445', [x - 0.12, 1.89, z], [0.44, 0.43, 0.4])
  }
}

function promenade() {
  slab('#d5b48e', [0, -0.033, 6.61], [31, 0.056, 2.82])
  for (let i = 0; i < 40; i++)
    slab(
      i % 3 ? '#efd1a0' : '#eac296',
      [-15 + i * 0.78, 0, 6.96],
      [0.73, 0.055, 1.39],
    )
  for (const x of [-11.6, -6, -2.85, 0.32, 3.47, 6.62, 9.77, 12.92]) {
    box('#ae6348', [x, 0.13, 5.73], [2.09, 0.37, 0.74])
    box('#e19969', [x, 0.32, 5.73], [2.16, 0.14, 0.81])
    for (let i = 0; i < 5; i++) {
      const stem = x - 0.78 + i * 0.39
      round(pine[i % 3], [stem, 0.4, 5.73], [0.61, 0.44, 0.64])
      round(
        [ivory, apricot, '#f06858'][i % 3],
        [stem, 0.6, 5.73 + Math.sin(i * 2) * 0.14],
        [0.23, 0.2, 0.24],
      )
    }
  }
  reader(-8.49, 5.81)
  lamp(-9.74, 5.73)
  lamp(-11.32, 1.76)
  lamp(4.98, 6.46)
  lamp(12.52, 3.64)
  for (const x of [12.38, 15.1]) {
    box('#b36744', [x, 0.36, 1.49], [1.79, 0.8, 0.84])
    for (const s of [-1, 1])
      drum('#7d5643', [x + s * 0.73, 0.89, 1.39], [0.09, 1.86, 0.09])
    for (let i = 0; i < 7; i++) {
      const offset = x - 0.9 + i * 0.3
      const color = i % 2 ? ivory : '#e96444'
      box(color, [offset, 1.7, 1.46], [0.31, 0.12, 1.28], [0.19, 0, 0])
      round(color, [offset, 1.55, 2.04], [0.32, 0.35, 0.16])
      round(i % 2 ? apricot : '#bbd069', [offset, 0.86, 1.76], 0.27)
    }
  }
}

frame()
railway(town)
station(-1.2, -8.05, '#bb5045')
station(4, -8.37, '#408f8d')
grove()
promenade()
orchardLights()
plantOrchard(town)
const lamps = glass.items.map(({ position, scale }) => {
  const window = position[2] < -6
  const lantern = typeof scale !== 'number' && scale[1] === 0.42
  return {
    position,
    radius: window ? 1.5 : lantern ? 1.7 : 0.6,
    bias: window ? 0.11 : lantern ? 0.38 : 0.13,
    strength: window ? 0.34 : 0.78,
    color: '#ff8a35',
  }
})

export const Scenery = memo(function Scenery({ game, reduced }: ModelProps) {
  return (
    <>
      <Miniatures parts={town} />
      <Practicals lights={lamps} />
      <SceneryLife game={game} reduced={reduced} />
    </>
  )
})

export function Mood() {
  return (
    <>
      <color attach="background" args={['#b5b3ae']} />
      <fog attach="fog" args={['#cebbbc', 40, 78]} />
      <hemisphereLight args={['#b0c7ff', '#d78f9e', 1.51]} />
      <directionalLight
        color="#ffd094"
        position={[-14, 11, 5]}
        intensity={3.67}
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-bias={-0.00015}
        shadow-normalBias={0.035}
        shadow-radius={1.35}
        shadow-intensity={0.88}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-17, 17, 16, -16, 1, 42]}
        />
      </directionalLight>
    </>
  )
}
