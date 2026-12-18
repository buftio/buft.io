import { useEffect, type ReactNode } from 'react'
import {
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Point = [number, number, number]

export { ivory, brass as honey, plum } from '../three/finishes'
export const jam = '#da4056'
export const mint = '#77d6bf'

export class Miniature {
  private parts: BufferGeometry[] = []

  add(color: string, shape: BufferGeometry, [x, y, z]: Point) {
    const tint = new Color(color)
    const n = shape.attributes.position.count
    const rgb = new Float32Array(3 * n)
    for (let i = 0; i < n; i++) tint.toArray(rgb, 3 * i)
    if (!shape.index) shape.setIndex(Array.from({ length: n }, (_, i) => i))
    shape.deleteAttribute('uv')
    shape.setAttribute('color', new BufferAttribute(rgb, 3))
    this.parts.push(shape.translate(x, y, z))
  }

  oval(color: string, at: Point, [x, y, z]: Point, tilt = 0, yaw = 0) {
    const large = Math.max(x, y, z) >= 0.19
    const shape = large
      ? new SphereGeometry(1, 20, 14)
      : new SphereGeometry(1, 10, 7)
    this.add(color, shape.scale(x, y, z).rotateZ(tilt).rotateY(yaw), at)
  }

  block(color: string, at: Point, size: Point, radius = 0, lean = 0) {
    const shape = radius
      ? new RoundedBoxGeometry(...size, 1, radius)
      : new BoxGeometry(...size)
    this.add(color, shape.rotateX(lean), at)
  }

  disc(color: string, at: Point, top: number, height: number, base = top) {
    this.add(
      color,
      new CylinderGeometry(top, base, height, top > 0.2 ? 36 : 16),
      at,
    )
  }

  rim(color: string, at: Point, radius: number, width: number) {
    this.add(
      color,
      new TorusGeometry(radius, width, 6, radius > 0.2 ? 40 : 20).rotateX(
        Math.PI / 2,
      ),
      at,
    )
  }

  stroke(color: string, width: number, points: Point[]) {
    const path = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
    this.add(
      color,
      new TubeGeometry(path, points.length * 3, width, 6),
      [0, 0, 0],
    )
  }

  finish() {
    const geometry = mergeGeometries(this.parts)
    this.parts.forEach((part) => part.dispose())
    this.parts.length = 0
    return geometry
  }
}

export type Attach = (name: string, geometry: BufferGeometry) => void
type Details = [name: string, geometry: BufferGeometry][]

const stills = new WeakMap<() => BufferGeometry, BufferGeometry>()
const sets = new WeakMap<object, Details>()

// Each model is built once per document. Unmounting only frees its GPU
// buffers, so the next visit uploads the same arrays again.
export function still(build: () => BufferGeometry) {
  let geometry = stills.get(build)
  if (!geometry) stills.set(build, (geometry = build()))
  return geometry
}

export function details(build: (attach: Attach) => void, key: object = build) {
  let set = sets.get(key)
  if (!set) {
    const built: Details = []
    build((name, geometry) => built.push([name, geometry]))
    sets.set(key, (set = built))
  }
  return set
}

export function mountMiniatures(scene: Object3D, details: Details) {
  const material = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.93,
  })
  const pieces = details.map(([name, geometry]) => {
    const mesh = new Mesh(geometry, material)
    mesh.name = name + 'Detail'
    scene.getObjectByName(name)?.add(mesh)
    return mesh
  })
  return () => {
    for (const mesh of pieces) {
      mesh.removeFromParent()
      mesh.geometry.dispose()
    }
    material.dispose()
  }
}

export function StillLife({
  build,
  children,
}: {
  build: () => BufferGeometry
  children?: ReactNode
}) {
  const geometry = still(build)
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry}>
      {children ?? <meshStandardMaterial vertexColors roughness={0.92} />}
    </mesh>
  )
}
