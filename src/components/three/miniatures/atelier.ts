import * as THREE from 'three'
import {
  brass,
  cherry,
  enamel,
  enamelStar,
  half,
  light,
  marine,
  pearl,
  type Sculptor,
} from './craft.ts'

export const loom: Sculptor = (frame, shuttle, cut) => {
  const wood = '#b55634',
    walnut = '#59314a',
    wine = '#aa1744',
    rose = '#ff618e'
  frame.slab(0, 0.049, 0, 0.963, 0.111, 0.395, walnut)
  for (const side of [-1, 1]) {
    cut(side < 0 ? 'west' : 'east')
    const x = side * 0.411
    frame.soft(x, 0.459, 0, 0.082, 0.84, 0.109, wood)
    frame.soft(x, 0.14, 0, 0.151, 0.091, 0.235, brass)
    frame.oval(x, 0.929, 0, 0.125, 0.186, 0.13, brass)
    frame.oval(x, 0.944, 0, 0.082, 0.086, 0.139, pearl)
    frame.soft(x, 0.464, 0.066, 0.067, 0.575, 0.019, walnut)
    for (const y of [0.241, 0.705])
      frame.soft(x, y, 0.066, 0.115, 0.056, 0.022, brass)
  }
  cut('roof')
  frame.slab(0, 0.842, 0, 1.014, 0.091, 0.105, brass)
  for (let i = -6; i <= 6; i++)
    frame.box(i * 0.049, 0.712, 0.023, 0.012, 0.275, 0.022, light('#ffd19a'))
  cut('front')
  frame.box(0, 0.286, 0.007, 0.669, 0.093, 0.093, wood)
  frame.slab(0, 0.439, 0.081, 0.667, 0.495, 0.073, wine)
  for (const side of [-1, 1]) {
    frame.box(0.303 * side, 0.438, 0.122, 0.034, 0.486, 0.02, brass)
    frame.box(0.253 * side, 0.438, 0.122, 0.031, 0.491, 0.02, rose)
  }
  for (const y of [0.238, 0.638])
    frame.box(0, y, 0.123, 0.601, 0.026, 0.021, brass)
  for (const [side, depth, color] of [
    [0.25, 0.128, enamel],
    [0.192, 0.139, marine],
    [0.117, 0.152, brass],
  ] as const)
    frame.box(0, 0.438, depth, side, side, 0.023, color, half / 2)
  for (const x of [-0.2, 0.2]) {
    frame.box(x, 0.438, 0.138, 0.058, 0.058, 0.022, enamel, half / 2)
    for (const y of [0.287, 0.583])
      frame.box(0.869 * x, y, 0.128, 0.056, 0.05, 0.018, rose, half / 2)
  }
  for (let i = -5; i <= 5; i++)
    frame.oval(
      0.058 * i,
      0.182,
      0.081,
      0.045,
      0.149,
      0.041,
      i % 2 ? enamel : brass,
    )
  shuttle.oval(0, 0, 0, 0.372, 0.076, 0.105, brass)
  shuttle.oval(0, 0.006, 0.045, 0.178, 0.089, 0.081, light('#ff6f9d'))
  for (const x of [-0.085, 0.085])
    shuttle.soft(x, 0, 0.023, 0.024, 0.12, 0.094, walnut)
  return (part, t, attention) => {
    const s = t * 1.81 + 0.56 * attention
    part.position.set(
      0.213 * Math.sin(s),
      0.711 + 0.018 * Math.cos(2 * s),
      0.15,
    )
    part.rotation.z = 0.099 * Math.cos(s)
  }
}

export const shop: Sculptor = (stall, coin, cut) => {
  const wood = '#e9a668',
    mid = '#366a6c',
    shade = '#1b3543',
    aqua = '#2caca5'
  stall.slab(0, 0.049, 0, 0.931, 0.098, 0.588, mid)
  for (const side of [-1, 1]) {
    cut(side < 0 ? 'west' : 'east')
    stall.slab(side * 0.206, 0.411, -0.176, 0.412, 0.612, 0.129, shade)
    stall.slab(side * 0.399, 0.42, 0.123, 0.072, 0.718, 0.079, wood)
    for (const y of [0.195, 0.688])
      stall.slab(side * 0.399, y, -0.022, 0.059, 0.063, 0.29, wood)
  }
  cut('front')
  stall.slab(0, 0.167, 0.116, 0.917, 0.222, 0.348, wood)
  for (const x of [-0.399, 0.399]) {
    stall.soft(x, 0.173, 0.301, 0.086, 0.211, 0.033, '#a95033')
  }
  stall.slab(0, 0.274, 0.112, 0.951, 0.067, 0.388, brass)
  for (let i = -2; i <= 2; i++) {
    stall.oval(
      i * 0.144,
      0.361,
      0.142,
      0.158,
      0.143,
      0.161,
      i % 2 ? '#ffa437' : cherry,
    )
    stall.oval(
      i * 0.144 - 0.024,
      0.43,
      0.142,
      0.099,
      0.042,
      0.061,
      '#74ca5b',
      -0.45,
    )
  }
  stall.box(0, 0.173, 0.299, 0.159, 0.124, 0.018, marine)
  enamelStar(stall, 0, 0.174, 0.324, 0.051, pearl)
  cut('roof')
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.138,
      paint = i % 2 ? aqua : enamel
    stall.slab(x, 0.776, 0.009, 0.141, 0.079, 0.644, paint, 0, 0, 0.262)
    stall.oval(x, 0.688, 0.316, 0.145, 0.139, 0.106, paint)
  }
  stall.drum(0, 0.87, -0.119, 0.229, 0.251, 0.073, mid, 18)
  coin.place(new THREE.CylinderGeometry(0.202, 0.202, 0.049, 24))(
    0,
    0,
    0,
    1,
    1,
    1,
    brass,
    0,
    0,
    half,
  )
  for (const side of [-1, 1]) {
    coin.tire(0, 0, side * 0.022, 0.376, 0.376, 0.052, light('#ffe790'))
    enamelStar(coin, 0, 0, side * 0.036, 0.106, pearl)
  }
  return (group, t, attention) => {
    const flip = THREE.MathUtils.smootherstep(t % 5.6, 3.6, 5.6)
    group.position.set(
      0,
      1.088 + 0.052 * Math.sin(flip * Math.PI) + attention * 0.055,
      -0.108,
    )
    group.rotation.y =
      0.18 + 0.136 * Math.sin(t * 1.4) + Math.PI * flip + attention * 0.33
  }
}
