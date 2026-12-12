import { brass } from '../three/finishes'
import { useMemo } from 'react'
import * as THREE from 'three'
import { clay, light, type Clay } from './clay'

const amber = light('#ffba66')
const ivory = light('#fff0c4')
const glass = light('#92d9d6')
const red = light('#ff735d')
const iron = '#27344e'
const paint = '#fff0ce'
const roofs = ['#598996', '#586390', '#658aa8', '#97768d', '#417d8a']
const freight = ['#e76350', '#47b3a9', '#efab4d', '#6375ae']

function quay(model: Clay, x: number, z: number, w: number, d: number) {
  const { slab, drum, tire } = model
  const edge = z + d / 2
  slab(x, -0.205, z, w, 0.34, d, '#344362')
  slab(x, -0.043, z, w + 0.04, 0.086, d + 0.04, '#779598')
  slab(x, -0.09, z, w + 0.018, 0.036, d + 0.018, '#b07151')
  const count = Math.round(w / 0.51)
  for (let i = 0; i < count; i++) {
    const post = x - w / 2 + ((i + 0.5) * w) / count
    drum(post, -0.14, edge, 0.048, 0.05, 0.42, iron, 8)
    drum(post, 0.066, edge, 0.05, 0.05, 0.037, amber, 8)
    if (i % 2) tire(post, -0.155, edge + 0.053, 0.195, 0.195, 0.195, iron)
  }
}

function skyline(model: Clay) {
  const { box, soft, window, drum, oval } = model
  function tower(x: number, z: number, floors: number, id: number) {
    const h = floors * 0.175 + 0.14
    const steel = roofs[id % roofs.length]
    model.slab(x, h / 2, z, 0.66, h, 0.66, steel)
    soft(x, h, z, 0.71, 0.085, 0.71, iron)
    soft(x, h + 0.08, z, 0.59, 0.1, 0.59, steel)
    for (let j = 0; j < floors; j++) {
      for (let side = 0; side < 4; side++) {
        const angle = (side * Math.PI) / 2
        const dx = Math.sin(angle)
        const dz = Math.cos(angle)
        for (const k of [-1, 0, 1]) {
          const seed = (j * 7 + k * 5 + id * 11 + side * 3) % 13
          const lamp =
            seed > 10 ? ivory : seed > 7 ? amber : seed === 5 ? glass : iron
          window(
            x + dx * 0.331 + dz * k * 0.163,
            0.17 + j * 0.175,
            z + dz * 0.331 - dx * k * 0.163,
            0.11,
            0.088,
            1,
            lamp,
            0,
            angle,
          )
        }
      }
    }
    if (id === 7) {
      drum(x, h + 0.18, z, 0.235, 0.235, 0.12, iron)
      drum(x, h + 0.25, z, 0.205, 0.205, 0.05, glass)
      oval(x, h + 0.29, z, 0.35, 0.34, 0.35, paint)
      return
    }
    if (id % 3 === 1) {
      drum(x, h + 0.25, z, 0.15, 0.15, 0.24, '#b96755')
      drum(x, h + 0.27, z, 0.155, 0.155, 0.03, brass)
      drum(x, h + 0.42, z, 0.018, 0.19, 0.12, iron)
    } else {
      soft(x, h + 0.18, z, 0.32, 0.13, 0.36, steel)
      if (floors >= 7) {
        box(x, h + 0.4, z, 0.026, 0.43, 0.026, iron)
        oval(x, h + 0.62, z, 0.065, 0.075, 0.065, red)
      }
    }
  }
  ;[4, 7, 5, 4, 8, 3, 4, 10, 3, 4].forEach((floors, i) => {
    tower(-2.76 + (i % 5) * 0.81, i < 5 ? -1.47 : -0.6, floors, i)
  })
  tower(2.14, -1.12, 4, 11)
  tower(2.92, -1.12, 6, 12)
}

function sheds(model: Clay, x: number, z: number, count: number) {
  const { box, soft, place, oval } = model
  const gable = place(new THREE.CylinderGeometry(1, 1, 1, 3))
  for (let i = 0; i < count; i++) {
    const a = x + i * 0.82
    const wall = ['#cd6858', '#d78a64', '#d4a871'][i % 3]
    model.slab(a, 0.208, z, 0.73, 0.42, 0.62, wall)
    gable(a, 0.475, z, 0.42, 0.15, 0.619, wall, 0, 0, -Math.PI / 2)
    for (const side of [-1, 1]) {
      soft(
        a + side * 0.193,
        0.53,
        z,
        0.48,
        0.071,
        0.73,
        '#365972',
        -side * 0.51,
      )
      box(
        a + side * 0.193,
        0.53,
        z + 0.368,
        0.47,
        0.047,
        0.025,
        paint,
        -side * 0.51,
      )
    }
    box(a, 0.17, z + 0.311, 0.45, 0.34, 0.022, iron)
    box(a, 0.22, z + 0.33, 0.37, 0.158, 0.018, i % 2 ? glass : amber)
    for (const k of [-1, 0, 1])
      box(a + k * 0.1, 0.22, z + 0.343, 0.018, 0.165, 0.014, iron)
    oval(a, 0.455, z + 0.316, 0.094, 0.094, 0.038, ivory)
  }
}

function container(
  model: Clay,
  x: number,
  y: number,
  z: number,
  color: string,
) {
  const { soft, box } = model
  soft(x, y, z, 0.395, 0.207, 0.56, color)
  for (const k of [-1, 0, 1]) {
    box(x + 0.093 * k, y, z + 0.282, 0.023, 0.158, 0.017, color)
    box(x + 0.093 * k, y + 0.104, z, 0.023, 0.014, 0.485, color)
  }
  box(x - 0.116, y + 0.036, z + 0.298, 0.075, 0.04, 0.01, paint)
}

function crane(model: Clay) {
  const { soft, box, drum, oval } = model
  const x = 0.19,
    z = 1.88
  drum(x, 0.064, z, 0.266, 0.286, 0.13, iron)
  for (const side of [-1, 1]) {
    soft(x + side * 0.105, 0.49, z, 0.089, 0.8, 0.25, brass, side * 0.16)
    box(x + 0.42, 1.09, z + side * 0.086, 1.68, 0.077, 0.055, brass)
    box(x + 0.42, 1.24, z + side * 0.086, 1.68, 0.05, 0.055, brass)
  }
  for (let i = 0; i < 12; i++)
    box(
      x - 0.35 + i * 0.14,
      1.165,
      z,
      0.032,
      0.21,
      0.16,
      brass,
      i % 2 ? 0.75 : -0.75,
    )
  soft(x, 0.84, z, 0.39, 0.09, 0.39, iron)
  soft(x, 0.981, z, 0.33, 0.23, 0.34, brass)
  soft(x, 0.995, z, 0.35, 0.106, 0.36, amber)
  soft(x - 0.31, 1.01, z, 0.21, 0.27, 0.33, '#48657c')
  box(x, 1.41, z, 0.063, 0.35, 0.073, brass)
  box(x + 0.58, 1.41, z, 1.21, 0.024, 0.024, iron, -0.26)
  box(x - 0.19, 1.41, z, 0.48, 0.025, 0.025, iron, 0.68)
  oval(x, 1.61, z, 0.086, 0.084, 0.086, red)
  const hook = x + 1.045
  for (const side of [-1, 1])
    box(hook + side * 0.139, 0.829, z, 0.018, 0.48, 0.024, iron)
  box(hook, 0.596, z, 0.4, 0.05, 0.23, brass)
  container(model, hook, 0.467, z, freight[0])
}

function keeper({ soft, oval, drum }: Clay) {
  const x = -0.263,
    z = 2.19
  for (const side of [-1, 1])
    soft(x + side * 0.04, 0.047, z, 0.06, 0.093, 0.085, iron)
  drum(x, 0.148, z, 0.059, 0.085, 0.163, brass, 10)
  oval(x, 0.258, z, 0.12, 0.122, 0.121, '#a25f45')
  oval(x, 0.302, z, 0.142, 0.107, 0.142, '#ea5d40')
  drum(x, 0.289, z, 0.08, 0.08, 0.03, '#ff7954', 12)
  soft(x + 0.087, 0.17, z, 0.15, 0.061, 0.067, brass, -0.42)
  drum(x + 0.155, 0.089, z, 0.033, 0.038, 0.08, ivory, 8)
  drum(x + 0.155, 0.132, z, 0.026, 0.044, 0.029, iron, 8)
}

function lighthouse(model: Clay) {
  const { box, soft, drum, oval, place } = model
  const x = 2.2,
    z = 0.42
  drum(x, 0.061, z, 0.41, 0.46, 0.13, iron, 24)
  for (let i = 0; i < 5; i++) {
    const r = 0.359 - i * 0.034
    drum(
      x,
      0.25 + i * 0.258,
      z,
      r - 0.034,
      r,
      0.258,
      i % 2 ? '#e75440' : paint,
      24,
    )
  }
  soft(x, 0.243, z + 0.338, 0.145, 0.265, 0.064, iron)
  oval(x, 0.315, z + 0.375, 0.071, 0.073, 0.021, amber)
  for (let i = 0; i < 3; i++) {
    const yaw = 1.38 - 0.59 * i
    const r = 0.313 - 0.038 * i
    soft(
      x + r * Math.sin(yaw),
      0.51 + i * 0.286,
      z + r * Math.cos(yaw),
      0.081,
      0.14,
      0.044,
      iron,
      0,
      yaw,
    )
  }
  drum(x, 1.434, z, 0.363, 0.212, 0.115, iron, 24)
  drum(x, 1.504, z, 0.369, 0.369, 0.041, brass, 24)
  drum(x, 1.687, z, 0.205, 0.205, 0.326, amber, 24)
  drum(x, 1.694, z, 0.209, 0.209, 0.175, ivory, 24)
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    const dx = Math.cos(a),
      dz = Math.sin(a)
    box(x + 0.344 * dx, 1.594, z + 0.344 * dz, 0.015, 0.152, 0.015, iron)
    if (i % 2 === 0)
      box(x + 0.207 * dx, 1.689, z + 0.207 * dz, 0.025, 0.336, 0.025, iron)
  }
  place(new THREE.TorusGeometry(0.345, 0.012, 5, 24))(
    x,
    1.67,
    z,
    1,
    1,
    1,
    iron,
    0,
    0,
    Math.PI / 2,
  )
  drum(x, 1.853, z, 0.321, 0.321, 0.057, iron, 24)
  drum(x, 1.969, z, 0.071, 0.328, 0.205, '#df483b', 24)
  oval(x, 2.099, z, 0.118, 0.14, 0.118, brass)
}

function waterfront() {
  const model = clay()
  const { box, soft } = model
  quay(model, -1.15, -0.56, 4.2, 2.96)
  quay(model, 2.54, -0.18, 1.88, 2.75)
  quay(model, -1.27, 1.93, 3.62, 0.83)
  skyline(model)
  sheds(model, -2.74, 0.43, 4)
  sheds(model, 3.035, 0.11, 1)
  for (const x of [-2.92, 0.36]) {
    box(x, -0.055, 1.21, 0.29, 0.12, 0.78, '#415267')
    for (const side of [-0.13, 0.13])
      box(x + side, 0.055, 1.21, 0.02, 0.035, 0.78, glass)
  }
  soft(1.28, 0.04, -0.63, 0.82, 0.11, 0.46, '#4d697e')
  for (const z of [-0.85, -0.42]) {
    box(1.28, 0.17, z, 0.82, 0.03, 0.04, amber)
    for (const x of [0.95, 1.28, 1.61])
      box(x, 0.123, z, 0.04, 0.119, 0.04, iron)
  }
  ;[1, 2, 1, 3, 1, 2].forEach((count, i) => {
    for (let j = 0; j < count; j++)
      container(
        model,
        -2.707 + i * 0.427,
        0.104 + j * 0.219,
        1.92,
        freight[(i + j) % 4],
      )
  })
  crane(model)
  keeper(model)
  lighthouse(model)
  return model.finish()
}

export function City() {
  const geometry = useMemo(() => waterfront(), [])
  return (
    <mesh>
      <bufferGeometry {...geometry} />
      <meshBasicMaterial vertexColors toneMapped={false} />
    </mesh>
  )
}
