import { ivory } from '../../three/clay/finishes'
import * as THREE from 'three'
import { colorsFor, COLS, ROWS, type RugDesign } from '../../carpet/design'
import { painted, light } from '../../three/clay/painted'

export function launch(rug?: RugDesign | null) {
  const { place, soft, oval, drum, window: panel, finish } = painted()
  const iron = '#2b3048'
  place(new THREE.CylinderGeometry(1, 0.66, 1, 12))(
    0,
    0,
    0,
    0.41,
    0.175,
    0.155,
    '#ec5946',
  )
  place(new THREE.CylinderGeometry(1, 1, 1, 12))(
    0,
    0.09,
    0,
    0.412,
    0.032,
    0.158,
    ivory,
  )
  soft(-0.1, 0.158, 0, 0.266, 0.162, 0.236, ivory)
  soft(-0.1, 0.194, 0, 0.271, 0.069, 0.242, light('#ffda87'))
  soft(-0.1, 0.246, 0, 0.319, 0.05, 0.277, iron)
  drum(-0.164, 0.33, 0, 0.031, 0.039, 0.135, iron, 8)
  drum(-0.164, 0.384, 0, 0.034, 0.034, 0.029, '#ff584c', 8)
  oval(-0.014, 0.286, 0, 0.052, 0.055, 0.052, light('#fff0c3'))
  for (const side of [-1, 1]) {
    soft(-0.102, 0.195, 0.122 * side, 0.024, 0.092, 0.016, ivory)
  }
  if (rug) {
    const dyes = colorsFor(rug).map((c) => light(c))
    const h = 0.021
    const x = 0.196
    soft(x, 0.18, 0, 0.204, 0.158, 0.21, '#854532')
    for (let v = 0; v < ROWS; v++) {
      for (let u = 0; u < COLS; u++) {
        const tint = dyes[rug.pixels[v * COLS + u]]
        const dx = x + (u - 4) * h
        if (v < 6)
          panel(dx, 0.261, (v - 0.5) * h, h, h, 1, tint, 0, 0, -Math.PI / 2)
        else panel(dx, 0.25 - (v - 6) * h, 0.109, h, h, 1, tint)
      }
    }
    for (let i = -1; i <= 1; i += 2)
      soft(x, 0.18, i * 0.116, 0.209, 0.028, 0.025, ivory)
  }
  return finish()
}
