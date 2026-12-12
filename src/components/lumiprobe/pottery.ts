import {
  Color,
  Float32BufferAttribute,
  LatheGeometry,
  MeshStandardMaterial,
  SphereGeometry,
  Vector2,
  type BufferGeometry,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const glaze = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.78,
})

export function join(...parts: BufferGeometry[]) {
  return mergeGeometries(parts)
}

type Ring = [radius: number, height: number, tone: string]

function paint(body: BufferGeometry, colors: Color[]) {
  const count = body.getAttribute('position').count
  const tint = new Float32BufferAttribute(new Float32Array(count * 3), 3)
  for (let i = 0; i < count; i++) {
    const c = colors[i % colors.length]
    tint.setXYZ(i, c.r, c.g, c.b)
  }
  return body.setAttribute('color', tint)
}

export function turned(profile: Ring[], segments = 24) {
  const points = profile.map(([r, y]) => new Vector2(r, y))
  const body = new LatheGeometry(points, segments)
  return paint(
    body,
    profile.map(([, , tone]) => new Color(tone)),
  )
}

export function oval(tone: string, x: number, y: number, z: number) {
  const blob = new SphereGeometry(1, 10, 7).scale(x, y, z)
  return paint(blob, [new Color(tone)])
}
