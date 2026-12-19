import {
  band,
  brass,
  cherry,
  enamel,
  enamelStar,
  lathe,
  light,
  marine,
  pearl,
  wire,
  type Sculptor,
} from './craft.ts'

export const teacup: Sculptor = (cup, cactus, cut) => {
  const x = -0.063
  cup.drum(x, 0.035, 0, 0.226, 0.18, 0.07, brass, 22)
  lathe(
    cup,
    x,
    0,
    0,
    [
      [0, 0.057],
      [0.17, 0.045],
      [0.246, 0.078],
      [0.313, 0.141],
      [0.356, 0.212],
      [0.406, 0.389],
      [0.403, 0.445],
      [0.38, 0.442],
      [0.364, 0.366],
      [0, 0.34],
    ],
    enamel,
  )
  band(cup, x, 0.1, 0, 0.274, 0.013, cherry)
  band(cup, x, 0.364, 0, 0.4, 0.012, marine)
  wire(
    cup,
    [
      [0.293, 0.371, 0],
      [0.494, 0.414, 0],
      [0.573, 0.336, 0],
      [0.49, 0.194, 0],
      [0.235, 0.156, 0],
    ],
    0.043,
    brass,
  )
  cup.oval(x, 0.265, 0.386, 0.205, 0.208, 0.052, marine, 0, 0, 0.245)
  enamelStar(cup, x, 0.267, 0.414, 0.072, pearl)
  for (const side of [-1, 1])
    cup.oval(x + 0.164 * side, 0.278, 0.352, 0.03, 0.03, 0.032, brass)
  cup.oval(x, 0.421, 0, 0.749, 0.072, 0.742, '#efab66')
  cup.oval(x, 0.454, 0, 0.366, 0.019, 0.266, '#a9563e')
  cup.oval(x + 0.232, 0.457, 0.112, 0.144, 0.096, 0.106, '#e36936')
  cup.oval(x + 0.194, 0.451, 0.187, 0.075, 0.058, 0.071, '#b9523d')
  cup.oval(x - 0.198, 0.448, 0.169, 0.074, 0.068, 0.081, light('#ffe798'))
  cut('front')
  band(cup, x, 0.435, 0, 0.397, 0.019, brass)

  const aloe = '#4dc69b',
    blue = '#299780'
  cactus.oval(0, 0.279, 0, 0.254, 0.679, 0.236, aloe)
  for (const side of [-1, 1]) {
    const tall = side > 0 ? 0.518 : 0.393
    wire(
      cactus,
      [
        [side * 0.044, 0.192, 0],
        [side * 0.192, 0.207, 0],
        [side * 0.247, 0.271, 0],
        [side * 0.25, tall, -0.013],
      ],
      0.067,
      blue,
      9,
    )
    cactus.oval(side * 0.25, tall, -0.013, 0.135, 0.136, 0.135, aloe)
    cactus.oval(side * 0.25, tall, 0.047, 0.038, 0.059, 0.027, light('#c4ffb0'))
  }
  for (const [dx, dy] of [
    [-0.063, 0.248],
    [0.048, 0.174],
    [0.058, 0.355],
    [-0.05, 0.46],
    [0.048, 0.51],
  ]) {
    cactus.oval(dx, dy, 0.102, 0.032, 0.047, 0.027, light('#def386'))
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    cactus.oval(
      Math.sin(a) * 0.063,
      0.611,
      Math.cos(a) * 0.063,
      0.092,
      0.136,
      0.094,
      cherry,
      -0.84 * Math.sin(a),
      0,
      0.82 * Math.cos(a),
    )
  }
  cactus.oval(0, 0.651, 0, 0.1, 0.11, 0.098, pearl)
  return (part, t, attention) => {
    part.position.set(x, 0.449, -0.023)
    part.rotation.z = 0.054 * Math.sin(t * 1.84) - 0.093 + attention * 0.156
    part.rotation.y = 0.128 + 0.067 * Math.sin(t * 1.06)
  }
}
