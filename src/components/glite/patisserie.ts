import { type Object3D, TorusGeometry } from 'three'
import {
  type Attach,
  honey,
  ivory,
  jam,
  Miniature,
  mint,
  plum,
} from '../../three/clay/sculpture'

const pine = '#276569'
const peach = '#ff896a'
const gold = '#edac57'
const oak = '#884843'

function sidePaneling(m: Miniature) {
  m.block(pine, [-2.17, 0.34, -0.16], [0.085, 0.68, 3.48])
  for (let i = 0; i < 10; i++) {
    m.block(
      '#36797a',
      [-2.117, 0.34, -1.77 + i * 0.36],
      [0.042, 0.64, 0.043],
      0.012,
    )
  }
  for (const y of [0.065, 0.665]) {
    m.block('#164956', [-2.112, y, -0.14], [0.087, 0.09, 3.46], 0.02)
  }
  m.block(gold, [-2.11, 0.699, -0.14], [0.13, 0.03, 3.47], 0.01)
}

function backPaneling(m: Miniature) {
  m.block(pine, [0.06, 0.34, -1.847], [4.49, 0.68, 0.09])
  for (let i = 0; i < 13; i++) {
    m.block(
      '#36797a',
      [-2.05 + i * 0.35, 0.34, -1.794],
      [0.043, 0.64, 0.042],
      0.012,
    )
  }
  for (const y of [0.065, 0.665]) {
    m.block('#164956', [0.06, y, -1.78], [4.49, 0.09, 0.087], 0.02)
  }
  m.block(gold, [0.06, 0.699, -1.78], [4.49, 0.03, 0.13], 0.01)
}

function archedWindow(m: Miniature) {
  for (const [i, y] of [1.13, 1.02, 1.21, 0.98, 1.13, 1.01].entries()) {
    const x = -0.65 + i * 0.243
    m.block(
      i % 2 ? '#70517d' : '#34305e',
      [x, y - 0.26, -2.098],
      [0.24, 0.52, 0.065],
      0.012,
    )
    for (const dx of [-0.054, 0.054]) {
      m.block(
        i % 3 || dx > 0 ? honey : peach,
        [x + dx, y - 0.099, -2.063],
        [0.05, 0.085, 0.009],
      )
    }
  }
  for (const x of [-0.64, 0.64]) {
    m.block(ivory, [x, 0.981, -1.845], [0.094, 0.56, 0.088], 0.023)
  }
  m.add(
    ivory,
    new TorusGeometry(0.641, 0.05, 8, 32, Math.PI),
    [0, 1.25, -1.846],
  )
  m.block(ivory, [0, 0.752, -1.76], [1.51, 0.106, 0.29], 0.032)
  m.block(gold, [0, 1.25, -1.877], [1.28, 0.038, 0.042], 0.01)
  m.block(gold, [0, 1.28, -1.874], [0.034, 1.04, 0.044], 0.01)
  for (let i = -4; i <= 4; i++) {
    const color = i % 2 ? ivory : jam
    const x = i * 0.208
    m.block(color, [x, 2.35, -1.703], [0.208, 0.081, 0.485], 0.021, 0.56)
    m.oval(color, [x, 2.193, -1.501], [0.105, 0.112, 0.049])
  }
  for (const x of [-0.88, 0.88]) {
    m.stroke(oak, 0.016, [
      [x, 2.1, -1.868],
      [x, 2.17, -1.58],
      [x, 2.23, -1.56],
    ])
  }
  m.block(oak, [0, 2.494, -1.866], [1.96, 0.071, 0.102], 0.027)
}

function strawberryPrint(m: Miniature) {
  m.block(oak, [-2.158, 1.416, 0.67], [0.105, 1.051, 0.875], 0.043)
  m.block(gold, [-2.099, 1.416, 0.67], [0.035, 0.961, 0.79], 0.015)
  m.block(ivory, [-2.078, 1.416, 0.67], [0.029, 0.91, 0.74], 0.012)
  m.oval(jam, [-2.059, 1.394, 0.67], [0.049, 0.271, 0.225])
  for (const s of [-1, 1]) {
    m.oval(
      pine,
      [-2.018, 1.624, 0.67 + s * 0.09],
      [0.136, 0.062, 0.034],
      s * 0.36,
      Math.PI / 2,
    )
  }
  m.oval(pine, [-2.022, 1.645, 0.67], [0.036, 0.1, 0.052])
  for (const [y, z] of [
    [1.472, 0.579],
    [1.472, 0.761],
    [1.379, 0.67],
    [1.296, 0.58],
    [1.296, 0.76],
  ]) {
    m.oval(ivory, [-2.013, y, z], [0.014, 0.03, 0.016])
  }
}

const spout: [number, number, number] = [-2.04, 1.894, -0.786]
const espresso: [number, number, number] = [1.47, 0.33, 0.45]
export const teapotAndCoffee = [
  [...spout, 0.66],
  [...espresso, 0.55],
] as const

function teaShelf(m: Miniature) {
  m.oval(jam, [-2.033, 1.714, -1.085], [0.155, 0.155, 0.183])
  m.disc(ivory, [-2.033, 1.841, -1.085], 0.093, 0.053, 0.127)
  m.oval(gold, [-2.033, 1.891, -1.085], [0.043, 0.047, 0.043])
  m.stroke(jam, 0.037, [
    [-2.033, 1.772, -1.215],
    [-2.033, 1.765, -1.356],
    [-2.033, 1.646, -1.343],
    [-2.033, 1.655, -1.21],
  ])
  m.stroke(jam, 0.047, [
    [-2.033, 1.677, -0.97],
    [-2.038, 1.752, -0.823],
    [-2.04, 1.834, -0.796],
    spout,
  ])
  m.disc(oak, spout, 0.044, 0.005)
  m.rim(gold, spout, 0.047, 0.011)
  m.oval(ivory, [-1.904, 1.78, -1.042], [0.012, 0.033, 0.016], -0.52)
  for (const [i, z] of [-1.235, -0.887, -0.54].entries()) {
    m.disc(gold, [-1.987, 1.475, z], 0.019, 0.125)
    m.add(ivory, new TorusGeometry(0.052, 0.016, 6, 15).rotateY(Math.PI / 2), [
      -1.987,
      1.414,
      z,
    ])
    m.disc(i === 1 ? honey : ivory, [-1.987, 1.293, z], 0.101, 0.163, 0.073)
    m.rim(i === 1 ? ivory : jam, [-1.987, 1.363, z], 0.101, 0.012)
  }
}

function citrus(m: Miniature) {
  m.rim(gold, [-1.55, 0.342, -1.45], 0.238, 0.023)
  for (const [x, y, z] of [
    [-1.66, 1.066, -1.229],
    [-1.405, 0.946, -1.229],
    [-1.739, 0.811, -1.139],
    [-1.344, 0.749, -1.336],
    [-1.518, 0.692, -1.079],
  ]) {
    m.oval('#ff942f', [x, y, z], [0.076, 0.076, 0.074])
    m.oval(ivory, [x + 0.025, y + 0.039, z + 0.057], [0.015, 0.014, 0.012])
    m.oval(pine, [x + 0.04, y + 0.077, z], [0.068, 0.021, 0.039], 0.41)
  }
}

function coffee(m: Miniature) {
  m.block(jam, [1.495, 0.124, 0.564], [0.055, 0.012, 0.175])
  m.disc(mint, [1.47, 0.194, 0.45], 0.131, 0.021)
  m.disc(ivory, [1.47, 0.263, 0.45], 0.102, 0.131, 0.068)
  m.add(ivory, new TorusGeometry(0.048, 0.014, 6, 16), [1.575, 0.271, 0.45])
  m.disc(oak, espresso, 0.085, 0.005)
  for (const s of [-1, 1]) {
    m.oval(
      ivory,
      [1.47 + s * 0.021, 0.333, 0.448],
      [0.027, 0.005, 0.049],
      0,
      -s * 0.56,
    )
  }
}

export function dressCafe(source: Object3D, attach: Attach) {
  function detail(name: string, ...builders: ((m: Miniature) => void)[]) {
    const anchor = source.getObjectByName(name)
    if (!anchor) return
    const model = new Miniature()
    for (const build of builders) build(model)
    attach(name, model.finish().applyMatrix4(anchor.matrix.clone().invert()))
  }

  detail('BackWall', backPaneling, archedWindow)
  detail('SideWall', sidePaneling, strawberryPrint)
  detail('Shelf', teaShelf)
  detail('Plant', citrus)
  detail('BookStack', coffee)
  attach('Lamp', lampTrim())
  attach('Table', tableSetting())
  attach('StoolA', stool())
  attach('StoolB', stool())
}

function lampTrim() {
  const m = new Miniature()
  m.rim(honey, [0, 1.959, 0], 0.204, 0.017)
  m.rim('#d36b46', [0, 1.602, 0], 0.324, 0.021)
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    m.oval(
      i % 2 ? gold : ivory,
      [0.302 * Math.sin(a), 1.642, 0.302 * Math.cos(a)],
      [0.065, 0.079, 0.033],
      0,
      a,
    )
  }
  m.oval(honey, [0, 1.531, 0], [0.069, 0.078, 0.069])
  return m.finish()
}

export function pullCord() {
  const m = new Miniature()
  m.disc(oak, [0, -0.2325, 0], 0.008, 0.465)
  m.oval(jam, [0, -0.465, 0], [0.039, 0.062, 0.039])
  m.rim(honey, [0, -0.432, 0], 0.033, 0.009)
  return m.finish()
}

function stool() {
  const m = new Miniature()
  const walnut = '#8a5e3c'
  m.disc(walnut, [0, 0.4, 0], 0.24, 0.07, 0.26)
  m.disc(walnut, [0, 0.185, 0], 0.05, 0.37)
  m.disc(walnut, [0, 0.02, 0], 0.2, 0.04, 0.22)
  m.rim(honey, [0, 0.327, 0], 0.056, 0.014)
  m.disc('#693d39', [0, 0.095, 0], 0.052, 0.082, 0.081)
  m.oval(jam, [0, 0.444, 0], [0.267, 0.067, 0.267])
  m.rim(honey, [0, 0.428, 0], 0.259, 0.01)
  return m.finish()
}

function tableSetting() {
  const m = new Miniature()
  m.disc('#8f563e', [0, 0.741, 0], 0.473, 0.009, 0.49)
  m.rim(plum, [0, 0.669, 0], 0.6, 0.022)
  m.rim(gold, [0, 0.727, 0], 0.613, 0.014)
  m.rim(gold, [0, 0.119, 0], 0.082, 0.021)
  m.disc(pine, [0, 0.425, 0], 0.106, 0.48, 0.087)
  m.stroke(gold, 0.015, [
    [0.087, 0.754, 0.525],
    [0.261, 0.754, 0.463],
    [0.428, 0.754, 0.322],
  ])
  m.oval(ivory, [0.441, 0.759, 0.303], [0.052, 0.017, 0.084], 0, -0.71)
  return m.finish()
}

export function shortcake() {
  const m = new Miniature()
  m.disc('#efad66', [0, 0.073, 0], 0.292, 0.085)
  m.disc(jam, [0, 0.151, 0], 0.295, 0.077)
  m.disc('#ffd294', [0, 0.226, 0], 0.293, 0.075)
  m.disc(ivory, [0, 0.277, 0], 0.302, 0.059)
  m.rim(ivory, [0, 0.277, 0], 0.287, 0.027)
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7
    const x = Math.sin(a),
      z = Math.cos(a)
    m.oval(
      ivory,
      [x * 0.253, 0.312, z * 0.253],
      [0.064, i % 2 ? 0.06 : 0.046, 0.064],
    )
    if (i % 2 === 0)
      m.oval(
        '#ff9580',
        [x * 0.284, 0.151, z * 0.284],
        [0.042, 0.035, 0.023],
        0,
        a,
      )
  }
  for (const [x, z] of [
    [-0.095, 0.042],
    [0.092, 0.061],
  ]) {
    m.oval('#eb3049', [x, 0.396, z], [0.097, 0.124, 0.09], x * 2)
    m.oval(ivory, [x + 0.02, 0.445, z + 0.079], [0.019, 0.022, 0.012])
    m.oval(pine, [x + 0.012, 0.508, z], [0.095, 0.021, 0.047], 0.34, x * 5)
    m.oval('#6fab60', [x - 0.021, 0.508, z], [0.07, 0.02, 0.053], -0.42)
  }
  return m.finish()
}

export function strawberry() {
  const m = new Miniature()
  m.oval('#ed2546', [0, 0, 0], [0.114, 0.132, 0.109])
  m.oval(ivory, [0.026, 0.05, 0.094], [0.02, 0.025, 0.012])
  for (const x of [-0.055, 0, 0.055])
    m.oval(honey, [x, -0.033, x ? 0.092 : 0.105], [0.008, 0.013, 0.007])
  for (const s of [-1, 1])
    m.oval('#4baf6b', [s * 0.047, 0.125, 0], [0.083, 0.024, 0.049], s * 0.45)
  m.oval(pine, [0, 0.129, 0], [0.022, 0.06, 0.022], -0.28)
  return m.finish()
}
