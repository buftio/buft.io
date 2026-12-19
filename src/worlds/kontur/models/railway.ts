import { ivory, brass } from '../../../three/clay/finishes'
import { H } from '../map'
import { miniatures, type SetPieces } from './miniatures'

export const speed = 1.15
export function enginePosition(time: number) {
  return ((time * speed + 17.5) % 48) - 24
}
export const track = -H / 2 - 1.12
export const westBank = -5.36
export const eastBank = -1.71
export const caboose = -2.9
export const bay = { x: -6.14, z: -6.4 }
export const oranges = ['#ff9540', '#ffb82b', '#ff7634']
export const stacks = [
  [-9.55, 3.36, -8.58],
  [-8.63, 2.93, -8.58],
]
const brick = '#bd6246'
const enamel = '#266d72'
const midnight = '#384256'
const axle: [number, number, number] = [Math.PI / 2, 0, 0]

export function railway({ slab, box, drum, glass, wedge }: SetPieces) {
  for (const [left, right] of [
    [-26, westBank],
    [eastBank, 26],
  ]) {
    slab(
      '#82797a',
      [(left + right) / 2, -0.028, track],
      [right - left, 0.09, 1.02],
    )
  }
  const span = eastBank - westBank
  const center = (eastBank + westBank) / 2
  slab(midnight, [center, -0.1, track], [span, 0.23, 1.04])
  for (const s of [-1, 1]) {
    const z = track + s * 0.5
    box(enamel, [center, -0.052, z], [span, 0.13, 0.105])
    slab(brass, [center, 0.035, z], [span, 0.057, 0.108])
    for (let i = 0; i < 8; i++) {
      const x = westBank + ((i + 0.5) * span) / 8
      box(
        enamel,
        [x, 0.184, z],
        [0.071, 0.57, 0.069],
        [0, 0, (i % 2 ? 1 : -1) * 0.95],
      )
      if (i % 2) {
        box(enamel, [x - span / 16, 0.166, z], [0.071, 0.356, 0.081])
        glass(ivory, [x - span / 16, 0.366, z], [0.068, 0.065, 0.07])
      }
    }
    slab(enamel, [center, 0.344, z], [span, 0.056, 0.069])
    for (const x of [westBank + 0.13, eastBank - 0.13]) {
      drum('#804337', [x, -0.19, z], [0.17, 0.91, 0.17])
      drum(brass, [x, 0.14, z], [0.185, 0.065, 0.185])
    }
  }
  for (let x = -25; x <= 25; x += 0.46)
    slab('#664b49', [x, 0.038, track], [0.16, 0.052, 0.84])
  for (const side of [-1, 1])
    slab('#b1b4ac', [0, 0.084, track + 0.29 * side], [52, 0.055, 0.082])

  box('#8b6f69', [-8, 0.11, -7.93], [5.35, 0.29, 3.06])
  slab('#ffdc98', [-8, 0.26, -6.5], [5.25, 0.028, 0.1])
  box(brick, [-8, 0.94, -7.98], [4.88, 1.41, 2.38])
  box('#f8c185', [-8, 1.58, -7.98], [4.98, 0.17, 2.49])
  for (const [x, height, z] of stacks) {
    drum(brick, [x, height / 2, z], [0.51, height, 0.51])
    for (const gap of [0.41, 0.96])
      drum(ivory, [x, height - gap, z], [0.526, 0.24, 0.526])
    drum(midnight, [x, height - 0.07, z], [0.62, 0.15, 0.62])
    drum('#382d3c', [x, height + 0.015, z], [0.41, 0.038, 0.41])
  }
  for (let i = 0; i < 4; i++) {
    const x = -10.4 + i * 1.2
    wedge('#db8256', [x, 1.63, -7.97], [1.18, 0.57, 2.34])
    box(enamel, [x + 0.55, 1.95, -7.97], [1.39, 0.11, 2.54], [0, 0, 0.45])
    slab('#64aa9e', [x + 1.16, 2.23, -7.97], [0.09, 0.13, 2.56])
    for (const z of [-7.1, -7.81, -8.52])
      glass('#e8a64e', [x + 1.185, 1.94, z], [0.025, 0.36, 0.59])
    if (i === 3) {
      box(midnight, [bay.x, 0.84, -6.78], [1.06, 1.18, 0.12])
      glass('#fabb6a', [bay.x, 1.19, -6.71], [0.91, 0.33, 0.04])
      for (const s of [-1, 0, 1])
        slab(enamel, [bay.x + s * 0.31, 1.19, -6.68], [0.043, 0.39, 0.05])
      slab(ivory, [bay.x, 0.965, -6.7], [1.09, 0.068, 0.23])
      slab(midnight, [bay.x, 0.194, bay.z], [1.06, 0.096, 0.651])
      for (let j = -2; j <= 2; j++)
        drum(
          brass,
          [bay.x, 0.24, bay.z + j * 0.112],
          [0.04, 1, 0.04],
          [0, 0, Math.PI / 2],
        )
      continue
    }
    const center = x + 0.59
    box(midnight, [center, 0.94, -6.78], [0.91, 1.02, 0.12])
    for (const side of [-1, 1])
      glass('#fabb6a', [center + side * 0.18, 0.97, -6.71], [0.31, 0.72, 0.04])
    slab(enamel, [center, 1.04, -6.68], [0.8, 0.059, 0.05])
    box(ivory, [center, 0.49, -6.68], [0.96, 0.1, 0.26])
  }
  box('#874d43', [-5.53, 0.87, -7.97], [0.08, 1.21, 1.61])
  for (let i = 0; i < 6; i++)
    slab('#84b4b0', [-5.46, 0.37 + i * 0.17, -7.97], [0.08, 0.15, 1.38])
  box(enamel, [-5.33, 1.43, -7.97], [0.65, 0.12, 1.76], [0, 0, -0.15])
}

export function freightTrain() {
  const train = miniatures()
  const { box, drum, slab, glass, round } = train
  const along: [number, number, number] = [0, 0, Math.PI / 2]
  slab(midnight, [-1.26, 0.37, 0], [4.02, 0.09, 0.12])
  for (const x of [0, -1.54, caboose]) {
    const engine = x === 0
    box(
      engine ? '#c24939' : midnight,
      [x, 0.48, 0],
      [engine ? 1.58 : 1.22, 0.18, 0.8],
    )
    for (const side of [-1, 1]) {
      const wheel = x + side * (engine ? 0.48 : 0.36)
      drum(midnight, [wheel, 0.29, 0], [0.37, 0.76, 0.37], axle)
      drum('#d95737', [wheel, 0.29, 0], [0.27, 0.8, 0.27], axle)
      drum(brass, [wheel, 0.29, 0], [0.105, 0.84, 0.105], axle)
    }
    if (engine) continue
    box('#259590', [x, 0.655, 0], [1.19, 0.22, 0.78])
    for (const side of [-1, 1]) {
      box('#73ddd1', [x, 0.803, side * 0.374], [1.2, 0.088, 0.077])
      for (const i of [-1, 0, 1])
        slab(enamel, [x + i * 0.47, 0.67, side * 0.402], [0.073, 0.247, 0.037])
    }
    if (x !== caboose) {
      for (let i = 0; i < 6; i++)
        round(
          oranges[i % 3],
          [x + ((i % 3) - 1) * 0.34, 0.891, i < 3 ? 0.17 : -0.17],
          0.346,
        )
      round(oranges[1], [x - 0.157, 1.098, 0], 0.346)
      round(oranges[2], [x + 0.18, 1.098, 0], 0.346)
    }
  }
  box(enamel, [-0.45, 0.91, 0], [0.61, 0.81, 0.73])
  glass('#ffd688', [-0.45, 1.05, 0], [0.39, 0.29, 0.745])
  slab(midnight, [-0.45, 1.04, 0], [0.055, 0.34, 0.76])
  box(midnight, [-0.45, 1.35, 0], [0.86, 0.14, 0.97])
  box('#409e92', [-0.45, 1.42, 0], [0.74, 0.07, 0.86])
  drum(enamel, [0.26, 0.8, 0], [0.61, 0.88, 0.61], along)
  for (const x of [0.04, 0.61])
    drum(brass, [x, 0.8, 0], [0.64, 0.065, 0.64], along)
  drum(midnight, [0.71, 0.8, 0], [0.54, 0.09, 0.54], along)
  glass(ivory, [0.78, 0.85, 0], [0.09, 0.18, 0.18])
  drum(midnight, [0.45, 1.19, 0], [0.2, 0.32, 0.2])
  drum(brass, [0.45, 1.36, 0], [0.32, 0.1, 0.32])
  return train
}
