import * as THREE from 'three'
import { painted, light } from '../three/clay/painted'

export function redstart<M extends THREE.Material>(paint: M) {
  const feathers = painted(true),
    face = painted(true),
    wing = painted(true)
  const orange = '#ff8321',
    white = '#fffad3',
    ink = '#34223b',
    navy = '#54517a'
  feathers.oval(0, 0.146, 0, 0.337, 0.263, 0.23, orange, 0.18)
  feathers.oval(0.005, 0.1, 0, 0.275, 0.147, 0.207, white)
  feathers.oval(-0.116, 0.197, 0, 0.187, 0.154, 0.199, navy, 0.16)
  face.oval(0, 0, 0, 0.243, 0.233, 0.24, ink)
  face.oval(0.04, 0.071, 0, 0.168, 0.106, 0.18, white, 0.138)
  face.oval(0.134, -0.025, 0, 0.158, 0.057, 0.071, light('#ffc247'), -0.096)
  for (const side of [-1, 1]) {
    feathers.oval(
      -0.21,
      0.173,
      side * 0.023,
      0.273,
      0.038,
      0.087,
      orange,
      -0.182,
      side * 0.1,
    )
    feathers.oval(
      -0.2,
      0.183,
      side * 0.018,
      0.196,
      0.034,
      0.083,
      ink,
      -0.213,
      side * 0.05,
    )
    feathers.box(0, 0.036, side * 0.047, 0.014, 0.074, 0.016, ink)
    feathers.oval(0.009, 0.009, side * 0.047, 0.08, 0.015, 0.04, ink)
    face.oval(0.059, 0.011, side * 0.096, 0.081, 0.081, 0.055, light('#180f1d'))
    face.oval(0.067, 0.024, side * 0.119, 0.024, 0.025, 0.014, light(white))
    feathers.oval(-0.079, 0.17, side * 0.084, 0.238, 0.137, 0.065, ink, 0.1)
    feathers.oval(-0.102, 0.173, side * 0.114, 0.096, 0.023, 0.024, white, 0.47)
  }
  for (let i = 0; i < 5; i++)
    wing.oval(
      -0.113 + 0.034 * i,
      0.171 - 0.013 * i,
      0,
      0.067,
      0.378 - 0.029 * i,
      0.062,
      i === 2 ? navy : ink,
      0.74 - i * 0.19,
    )
  const bird = new THREE.Group()
  const body = new THREE.Mesh(feathers.bake(), paint)
  const head = new THREE.Mesh(face.bake(), paint)
  head.position.set(0.107, 0.232, 0)
  const wings = new THREE.Group(),
    first = new THREE.Mesh(wing.bake(), paint),
    other = first.clone()
  first.position.set(0, 0.184, 0.093)
  other.position.set(0, 0.184, -0.093)
  wings.add(first, other)
  bird.add(body, head, wings)
  return {
    bird,
    paint,
    head,
    wings,
    first,
    other,
    dispose() {
      paint.dispose()
      body.geometry.dispose()
      head.geometry.dispose()
      first.geometry.dispose()
    },
  }
}
