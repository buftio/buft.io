import { brass, ivory } from '../../three/clay/finishes'
import type { Painted } from '../../three/clay/painted'

const cap = '#184e59'

// The cat has taken the next boat to the office. A paw seal remains on the letter.
export function mail({ soft, drum, oval }: Painted, hired: boolean) {
  if (!hired) {
    drum(-0.76, 0.622, 0.22, 0.312, 0.33, 0.21, cap)
    oval(-0.76, 0.746, 0.22, 0.659, 0.141, 0.648, '#2c8890')
    oval(-0.685, 0.567, 0.453, 0.619, 0.095, 0.469, cap)
    oval(-0.709, 0.663, 0.514, 0.109, 0.119, 0.047, brass)
  }
  for (let i = 0; i < (hired ? 3 : 7); i++) {
    soft(
      -0.202,
      0.534 + i * 0.036,
      0.212,
      0.606,
      0.034,
      0.376,
      i % 2 === 1 ? '#ce835d' : ivory,
      0,
      Math.sin(i * 5) * 0.24,
    )
  }
  if (hired) {
    for (const sign of [-1, 1]) {
      const x = -0.622 + sign * 0.235
      oval(x, 0.742, 0.095, 0.169, 0.217, 0.312, '#238d96', sign * 0.42)
      oval(x, 0.701, 0.226, 0.162, 0.148, 0.163, '#f6c8a4')
    }
    drum(-0.781, 0.556, 0.356, 0.123, 0.131, 0.086, '#702d36')
    drum(-0.781, 0.639, 0.356, 0.039, 0.065, 0.12, brass)
    oval(-0.781, 0.716, 0.356, 0.157, 0.152, 0.148, '#d74b37')
  }
}

export function envelope({ slab, soft, oval }: Painted, hired: boolean) {
  const x = -0.166
  const y = hired ? 0.747 : 0.908
  soft(x, y, 0.338, 0.644, 0.397, 0.039, ivory, 0, 0, -0.214)
  for (const s of [-1, 1]) {
    slab(
      x + s * 0.154,
      y + 0.105,
      0.339,
      0.373,
      0.024,
      0.014,
      '#c38c65',
      s * 0.535,
      0,
      -0.214,
    )
    oval(
      x + s * 0.082,
      y + 0.012,
      0.385,
      0.052,
      0.073,
      0.045,
      '#c23e37',
      -s * 0.36,
    )
    oval(x + s * 0.031, y + 0.049, 0.377, 0.047, 0.07, 0.037, '#c23e37')
  }
  oval(x, y - 0.036, 0.388, 0.131, 0.085, 0.036, '#c23e37')
}
