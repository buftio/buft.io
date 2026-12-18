import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  Matrix3,
  Mesh,
  Object3D,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Material,
} from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type XYZ = [number, number, number]
export const ink = '#27203c',
  wood = '#904944',
  shadow = '#4c2938',
  gold = '#f9ae53',
  ivory = '#fff1ce',
  copper = '#cd6638',
  mint = '#39a5a2',
  pine = '#26596b',
  red = '#cd3440'
export const half = Math.PI / 2
const block = new BoxGeometry()
const fillet = mergeVertices(new RoundedBoxGeometry(1, 1, 1, 1, 0.1))
const soft = mergeVertices(new RoundedBoxGeometry(1, 1, 1, 1, 0.22))
const sphere = new SphereGeometry(1, 12, 8)
const pearl = new SphereGeometry(1, 8, 5)
const tube = new CylinderGeometry(1, 1, 1, 12)
const band = new TorusGeometry(1, 0.093, 6, 24)
const thick = new TorusGeometry(1, 0.225, 7, 20)
const paint = new Color()
const transform = new Object3D()
const normalMatrix = new Matrix3()
const p = new Vector3(),
  n = new Vector3()
const up = new Vector3(0, 1, 0)
const colorCache = new Map<string, XYZ>()

function dye(color: string): XYZ {
  let c = colorCache.get(color)
  if (!c) {
    paint.set(color).convertLinearToSRGB()
    c = [paint.r, paint.g, paint.b]
    colorCache.set(color, c)
  }
  return c
}

export const parts = ['pier', 'west', 'east', 'roof', 'front', 'sign'] as const
export type Part = (typeof parts)[number]

export type Finish = { clay: Material; lights: Material }
export const zero: XYZ = [0, 0, 0]

// One solid draw and one for the lanterns per moving part. Position and
// normal are local to that part, so the same model works in the reflection.
export class Model {
  private positions: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  private lamps: number[] = []
  private faces: number[] = []
  private rotation?: Vector3
  private cuts: { panel: number; solid: number; light: number }[] = []
  constructor(readonly finish: Finish) {}

  // A moored island still takes just two draws. Mark the joints while
  // building so the boat can open the house without rebuilding its geometry.
  part(name: Part) {
    if (!this.cuts.length) this.cuts.push({ panel: 0, solid: 0, light: 0 })
    this.cuts.push({
      panel: parts.indexOf(name),
      solid: this.indices.length,
      light: this.faces.length,
    })
  }

  private mark(g: BufferGeometry, kind: 'solid' | 'light') {
    this.cuts.forEach((cut, i) => {
      const end = this.cuts[i + 1]?.[kind] ?? g.index!.count
      if (end > cut[kind]) g.addGroup(cut[kind], end - cut[kind], cut.panel)
    })
  }

  put(
    shape: BufferGeometry,
    color: string,
    at: XYZ,
    size: XYZ = [1, 1, 1],
    angle: XYZ = zero,
    surface = 0,
  ) {
    transform.position.set(...at)
    transform.scale.set(...size)
    if (this.rotation)
      transform.quaternion.setFromUnitVectors(up, this.rotation)
    else transform.rotation.set(...angle)
    transform.updateMatrix()
    normalMatrix.getNormalMatrix(transform.matrix)
    const { position, normal, color: painted } = shape.attributes
    const start = this.positions.length / 3
    const [r, g, b] = dye(color)
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(transform.matrix)
      n.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix)
      this.positions.push(p.x, p.y, p.z)
      this.normals.push(n.x, n.y, n.z)
      if (painted) {
        paint.fromBufferAttribute(painted, i).convertLinearToSRGB()
        this.colors.push(paint.r, paint.g, paint.b, surface)
      } else this.colors.push(r, g, b, surface)
    }
    const idx = shape.index
    for (let i = 0; i < (idx?.count ?? position.count); i++)
      this.indices.push(start + (idx ? idx.getX(i) : i))
  }

  box(
    color: string,
    at: XYZ,
    size: XYZ,
    angle: XYZ = zero,
    surface = 0,
    bevel = 1,
  ) {
    this.put(
      bevel === 0 ? block : bevel === 1 ? fillet : soft,
      color,
      at,
      size,
      angle,
      surface,
    )
  }

  oval(color: string, at: XYZ, radii: XYZ, angle: XYZ = zero, surface = 0) {
    this.put(
      Math.max(...radii) < 0.14 ? pearl : sphere,
      color,
      at,
      radii,
      angle,
      surface,
    )
  }

  drum(
    color: string,
    at: XYZ,
    radius: number,
    height: number,
    angle: XYZ = zero,
    surface = 0.18,
    top = radius,
    sides = 18,
  ) {
    if (top === radius && sides === 12)
      this.put(tube, color, at, [radius, height, radius], angle, surface)
    else
      this.put(
        new CylinderGeometry(top, radius, height, sides),
        color,
        at,
        [1, 1, 1],
        angle,
        surface,
      )
  }

  rod(color: string, a: XYZ, b: XYZ, radius: number, surface = 0.1) {
    const axis = new Vector3(...b).sub(p.set(...a))
    const height = axis.length()
    this.rotation = axis.normalize()
    this.put(
      tube,
      color,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      [radius, height, radius],
      zero,
      surface,
    )
    this.rotation = undefined
  }

  ring(
    color: string,
    at: XYZ,
    r: number,
    angle: XYZ = zero,
    fat = false,
    surface = 0.4,
  ) {
    this.put(fat ? thick : band, color, at, [r, r, r], angle, surface)
  }

  bulb(at: XYZ, radius = 0.085, bloom = 0.66, color = '#ffe4a2') {
    this.oval(color, at, [radius, radius * 1.1, radius], zero, 2)
    this.glow(at, bloom, '#ff9d38')
  }

  glow(at: XYZ, size: number, color: string) {
    const offset = this.lamps.length / 9
    const tint = dye(color)
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      this.lamps.push(...at, x, y, size, ...tint)
    this.faces.push(
      offset,
      offset + 1,
      offset + 2,
      offset,
      offset + 2,
      offset + 3,
    )
  }

  group() {
    const result = new Group()
    if (this.indices.length) {
      const g = new BufferGeometry()
      g.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
      g.setAttribute('normal', new Float32BufferAttribute(this.normals, 3))
      g.setAttribute('pigment', new Float32BufferAttribute(this.colors, 4))
      g.setIndex(this.indices)
      this.mark(g, 'solid')
      result.add(new Mesh(g, this.finish.clay))
    }
    if (this.faces.length) {
      const g = new BufferGeometry()
      for (const [j, key] of ['position', 'lamp', 'tint'].entries()) {
        const data = []
        for (let i = j * 3; i < this.lamps.length; i += 9)
          data.push(this.lamps[i], this.lamps[i + 1], this.lamps[i + 2])
        g.setAttribute(key, new Float32BufferAttribute(data, 3))
      }
      g.setIndex(this.faces)
      this.mark(g, 'light')
      const glow = new Mesh(g, this.finish.lights)
      glow.frustumCulled = false
      glow.renderOrder = 9
      result.add(glow)
    }
    return result
  }
}

export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
