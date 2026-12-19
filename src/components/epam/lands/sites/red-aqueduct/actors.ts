import * as THREE from 'three'
import {
  INK,
  PLASTER,
  TEAL,
  WHITE,
  WOOD,
  box,
  merged,
  part,
  type Parts,
} from './kit'

export function folkGeometry() {
  const p: Parts = [
    part(new THREE.SphereGeometry(0.5, 12, 9), '#4b36a8', 0, 0.5, 0),
  ]
  p.push(
    part(
      new THREE.CylinderGeometry(0.28, 0.36, 0.16, 10),
      TEAL,
      0,
      0.98,
      -0.04,
    ),
  )
  for (const side of [-1, 1])
    p.push(
      part(new THREE.SphereGeometry(0.1, 6, 5), INK, side * 0.22, 0.04, 0.12),
    )
  for (const side of [-1, 1]) {
    p.push(
      part(
        new THREE.SphereGeometry(0.19, 10, 8),
        WHITE,
        side * 0.17,
        0.64,
        0.34,
      ),
    )
    p.push(
      part(new THREE.SphereGeometry(0.09, 8, 6), INK, side * 0.15, 0.6, 0.51),
    )
  }
  return merged(p)
}

export function cartGeometry() {
  const p: Parts = [part(box(1.6, 0.34, 0.9), WOOD, 0, 0.42, 0)]
  for (const x of [-0.5, 0.5])
    for (const z of [-0.5, 0.5])
      p.push(
        part(
          new THREE.CylinderGeometry(0.26, 0.26, 0.1, 10),
          INK,
          x,
          0.26,
          z,
          Math.PI / 2,
        ),
      )
  for (const x of [-0.42, 0, 0.42])
    p.push(part(new THREE.SphereGeometry(0.3, 8, 6), PLASTER, x, 0.78, 0))
  p.push(part(box(0.06, 0.06, 0.9), INK, 0.95, 0.5, 0, 0, 0.5))
  return merged(p)
}

export function boatGeometry() {
  const p: Parts = [
    part(
      new THREE.SphereGeometry(
        0.75,
        14,
        5,
        0,
        Math.PI * 2,
        Math.PI / 2,
        Math.PI / 2,
      ).scale(1, 0.6, 1),
      TEAL,
      0,
      0.45,
      0,
    ),
  ]
  p.push(
    part(
      new THREE.TorusGeometry(0.74, 0.07, 4, 18),
      INK,
      0,
      0.45,
      0,
      Math.PI / 2,
    ),
  )
  p.push(
    part(
      new THREE.CylinderGeometry(0.025, 0.035, 1.9, 4),
      WOOD,
      0.75,
      1.2,
      0.1,
      0,
      0,
      -0.75,
    ),
  )
  p.push(part(box(0.012, 1.2, 0.012), INK, 1.42, 1.0, 0.1))
  p.push(part(new THREE.SphereGeometry(0.08, 6, 4), '#ff2d55', 1.42, 0.38, 0.1))
  return merged(p)
}

export const beadGeometry = () => new THREE.TorusGeometry(9.5, 6, 4, 9)
