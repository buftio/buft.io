import * as THREE from 'three'
import {
  band,
  brass,
  cherry,
  enamel,
  half,
  indigo,
  light,
  marine,
  pearl,
  wire,
  type Sculptor,
} from './craft.ts'

export const desk: Sculptor = (lamp, cat, cut) => {
  const fur = '#f69232',
    cocoa = '#4a2134',
    stripe = '#b44023'
  lamp.slab(0, 0.056, 0, 1.04, 0.093, 0.59, indigo)
  lamp.slab(0, 0.109, 0, 1.01, 0.021, 0.57, brass)
  cut('front')
  lamp.slab(-0.077, 0.134, 0.095, 0.734, 0.033, 0.453, enamel, 0, -0.056)
  lamp.slab(0.041, 0.148, 0.074, 0.774, 0.019, 0.475, light('#ffe3ab'), 0, 0.09)
  lamp.oval(0.31, 0.168, 0.225, 0.117, 0.031, 0.118, cherry)
  cut('west')
  lamp.drum(-0.36, 0.144, -0.114, 0.111, 0.139, 0.085, marine)
  band(lamp, -0.36, 0.159, -0.114, 0.125, 0.013, brass)
  wire(
    lamp,
    [
      [-0.353, 0.137, -0.105],
      [-0.492, 0.627, -0.105],
      [-0.281, 0.904, -0.06],
      [-0.071, 0.856, -0.01],
    ],
    0.029,
    brass,
  )
  for (const [x, y] of [
    [-0.483, 0.599],
    [-0.261, 0.91],
  ]) {
    lamp.oval(x, y, -0.1, 0.138, 0.14, 0.09, marine)
    lamp.oval(x, y, -0.043, 0.061, 0.061, 0.036, pearl)
  }
  cut('roof')
  lamp.oval(0.001, 0.786, 0.01, 0.29, 0.286, 0.286, marine, 0.32)
  lamp.place(new THREE.CylinderGeometry(0.104, 0.225, 0.134, 18))(
    0.041,
    0.752,
    0.038,
    1,
    1,
    1,
    '#69b790',
    0.391,
  )
  lamp.tire(0.067, 0.685, 0.033, 0.527, 0.523, 0.119, brass, 0.39, 0, half)
  lamp.oval(0.062, 0.68, 0.053, 0.256, 0.154, 0.201, light('#fff6a1'), 0.38)
  cat.oval(-0.013, 0.142, 0, 0.585, 0.341, 0.39, fur)
  cat.oval(0.027, 0.088, 0.121, 0.45, 0.187, 0.203, enamel)
  for (let i = 0; i < 3; i++)
    cat.oval(
      -0.178 + 0.092 * i,
      0.241,
      0.105,
      0.044,
      0.145,
      0.082,
      stripe,
      -0.27 + 0.09 * i,
    )
  for (const side of [-1, 1]) {
    const x = 0.223 + side * 0.108
    cat.place(new THREE.ConeGeometry(0.09, 0.185, 5))(
      x,
      0.291,
      0.084,
      1,
      1,
      1,
      fur,
      -side * 0.32,
    )
    cat.oval(x, 0.295, 0.129, 0.084, 0.098, 0.052, '#ee877e', -side * 0.36)
  }
  cat.oval(0.226, 0.174, 0.091, 0.406, 0.352, 0.339, fur)
  cat.oval(0.269, 0.115, 0.218, 0.223, 0.128, 0.091, enamel)
  cat.oval(0.273, 0.153, 0.266, 0.054, 0.039, 0.035, cocoa)
  for (const side of [-1, 1]) {
    const x = 0.247 + side * 0.087
    wire(
      cat,
      [
        [x - 0.038, 0.207, 0.235],
        [x, 0.184, 0.257],
        [x + 0.041, 0.202, 0.23],
      ],
      0.012,
      cocoa,
    )
    cat.oval(0.231 + side * 0.093, 0.046, 0.217, 0.121, 0.079, 0.112, enamel)
  }
  cat.oval(0.229, 0.304, 0.168, 0.03, 0.074, 0.066, stripe)
  wire(
    cat,
    [
      [-0.132, 0.145, -0.07],
      [-0.352, 0.128, -0.027],
      [-0.331, 0.056, 0.126],
      [-0.157, 0.057, 0.219],
      [0.016, 0.059, 0.228],
    ],
    0.062,
    fur,
  )
  for (const [px, pz] of [
    [-0.219, 0.199],
    [-0.108, 0.223],
  ])
    cat.oval(px, 0.056, pz, 0.033, 0.125, 0.127, stripe)
  cat.oval(0.026, 0.058, 0.23, 0.121, 0.126, 0.123, enamel)
  return (group, t, attention) => {
    const breath = Math.cos(t * 2.09)
    group.position.set(0.016, 0.155, 0.015)
    group.scale.set(
      1,
      0.98 + 0.051 * breath + 0.08 * attention,
      1 + 0.032 * breath,
    )
    group.rotation.y = -0.09 + 0.087 * attention
  }
}

export const lantern: Sculptor = (rock, beacon, cut) => {
  cut('front')
  rock.drum(0, 0.06, 0, 0.403, 0.321, 0.115, indigo, 9)
  band(rock, 0, 0.096, 0, 0.346, 0.015, brass)
  for (let i = 0; i < 9; i++) {
    const angle = (i * 2 * Math.PI) / 9
    const size = 0.139 + 0.108 * Math.sin(i * 0.98) ** 2
    rock.oval(
      Math.cos(angle) * 0.296,
      0.138,
      Math.sin(angle) * 0.296,
      size,
      0.164 + 0.086 * Math.cos((i * 6.28) / 9),
      size,
      i % 2 ? marine : '#5278aa',
      angle,
    )
  }
  for (let j = 0; j < 4; j++) {
    rock.drum(
      0,
      0.23 + j * 0.137,
      0,
      0.202 - j * 0.022,
      0.224 - j * 0.022,
      0.138,
      j % 2 ? enamel : cherry,
      18,
    )
  }
  rock.soft(0.012, 0.217, 0.213, 0.117, 0.157, 0.049, indigo)
  rock.window(0.01, 0.251, 0.238, 0.069, 0.056, 0.012, pearl)
  for (const y of [0.474, 0.599]) {
    rock.soft(0.003, y, 0.165, 0.081, 0.102, 0.034, indigo)
    rock.soft(0.003, y, 0.18, 0.036, 0.063, 0.017, pearl)
  }
  rock.drum(0, 0.732, 0, 0.241, 0.141, 0.082, indigo)
  band(rock, 0, 0.766, 0, 0.221, 0.023, brass)
  rock.drum(0, 0.79, 0, 0.172, 0.181, 0.047, marine)
  cut('roof')
  for (let j = 0; j < 6; j++)
    rock.box(
      Math.cos((j * Math.PI) / 3) * 0.152,
      0.906,
      Math.sin((j * Math.PI) / 3) * 0.152,
      0.023,
      0.236,
      0.026,
      indigo,
    )
  rock.drum(0, 1.065, 0, 0.057, 0.227, 0.154, cherry)
  band(rock, 0, 0.987, 0, 0.221, 0.019, brass)
  rock.oval(0, 1.154, 0, 0.087, 0.127, 0.089, brass)
  beacon.oval(0, 0, 0, 0.185, 0.177, 0.17, light('#ffbb47'))
  for (const s of [-1, 1]) {
    beacon.oval(s * 0.087, 0, 0, 0.101, 0.125, 0.103, pearl)
    beacon.oval(s * 0.124, 0, 0, 0.032, 0.086, 0.072, light('#fffdf5'))
  }
  return (part, t, attention) => {
    part.position.y = 0.899
    part.rotation.y = t * 1.15 - 0.73
    part.scale.x = 1 + attention * 0.045
  }
}
