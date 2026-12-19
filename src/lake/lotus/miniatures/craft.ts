import * as THREE from 'three'
import type { Part } from '../../../three/clay/joints.ts'
import { painted, light, type Painted } from '../../../three/clay/painted.ts'

export { painted, light }
export type { Painted }

type Point = [number, number, number]
type Paint = Parameters<Painted['box']>[6]
type Gesture = (
  part: THREE.Object3D,
  t: number,
  attention: number,
  approach: number,
) => void
export type Sculptor = (
  base: Painted,
  mobile: Painted,
  cut: (part: Part) => void,
) => Gesture

export const brass = '#ffc054'
export const enamel = '#fff0d1'
export const indigo = '#333260'
export const cherry = '#ed4852'
export const marine = '#227583'
export const mint = '#54eee4'
export const pearl = light('#fff9ba')
export const half = Math.PI / 2

export function wire(
  body: Painted,
  points: Point[],
  thickness: number,
  color: Paint,
  sides = 7,
) {
  const path = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
  )
  const shape = new THREE.TubeGeometry(
    path,
    points.length * 3,
    thickness,
    sides,
  )
  body.place(shape)(0, 0, 0, 1, 1, 1, color)
}

export function lathe(
  body: Painted,
  x: number,
  y: number,
  z: number,
  profile: [number, number][],
  color: Paint,
) {
  const shape = new THREE.LatheGeometry(
    profile.map((p) => new THREE.Vector2(...p)),
    28,
  )
  body.place(shape)(x, y, z, 1, 1, 1, color)
}

export function band(
  body: Painted,
  x: number,
  y: number,
  z: number,
  r: number,
  thickness: number,
  color: Paint,
) {
  body.place(new THREE.TorusGeometry(r, thickness, 6, 26))(
    x,
    y,
    z,
    1,
    1,
    1,
    color,
    0,
    0,
    half,
  )
}

export function enamelStar(
  body: Painted,
  x: number,
  y: number,
  z: number,
  r: number,
  color: Paint,
) {
  body.oval(x, y, z, r * 0.35, r * 2, r * 0.42, color)
  body.oval(x, y, z, r * 1.44, r * 0.38, r * 0.42, color)
}
