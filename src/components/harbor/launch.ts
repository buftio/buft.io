import { ivory } from '../three/finishes'
import * as THREE from 'three'
import { clay, light } from './clay'

export function launch(wake = true) {
  const { place, soft, oval, drum, finish } = clay()
  const iron = '#2b3048'
  const foam = light('#8dd8d3')
  if (wake) oval(0.018, -0.045, 0.046, 1.042, 0.008, 0.457, '#062339')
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
    if (!wake) continue
    oval(-0.42, -0.029, 0.167 * side, 0.55, 0.015, 0.043, foam, 0, side * 0.28)
    oval(-0.81, -0.025, 0.277 * side, 0.146, 0.012, 0.031, foam, 0, side * 0.24)
  }
  return finish()
}
