import { Group, type WebGLRenderer } from 'three'
import { Model, type Finish, type XYZ } from '../../../three/clay/shaded/model'

export type Actor = {
  body: Group
  pose: (progress: number, seconds: number) => void
  warm?(gl: WebGLRenderer): void
  dispose?(): void
  apex?: [number, number]
  size?: number
  start?: number
  end?: number
}

export function sculpt(
  finish: Finish,
  paint: (m: Model) => void,
  parent?: Group,
  at?: XYZ,
) {
  const m = new Model(finish)
  paint(m)
  const part = m.group()
  parent?.add(part)
  if (at) part.position.set(...at)
  return part
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export function ease(t: number, a = 0, b = 1) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export const pulse = (t: number, a: number, b: number, c: number) =>
  ease(t, a, b) - ease(t, b, c)
