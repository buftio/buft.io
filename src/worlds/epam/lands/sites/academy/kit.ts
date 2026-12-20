import * as THREE from 'three'
import { PITCH } from '../../stand'

const stand = new THREE.Matrix4()
const spin = new THREE.Matrix4()
const scale = new THREE.Matrix4()
const tip = new THREE.Matrix4()
export const UPRIGHT = (28 * Math.PI) / 180

export function stood(
  g: THREE.BufferGeometry,
  dx: number,
  dy: number,
  size: number,
  turn = 0,
  tilt = PITCH.x,
) {
  stand
    .makeTranslation(dx, -dy, 0)
    .multiply(tip.makeRotationX(tilt))
    .multiply(scale.makeScale(size, size, size))
    .multiply(spin.makeRotationY(turn))
  g.applyMatrix4(stand)
  return g
}
