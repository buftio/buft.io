import * as THREE from 'three'
import type { Glow } from '../props/practicals'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

function roundedBox(radius: number) {
  return mergeVertices(
    new RoundedBoxGeometry(1, 1, 1, 1, radius).deleteAttribute('uv'),
  )
}

const cube = new THREE.BoxGeometry()
const rounded = roundedBox(0.14)
const beveled = roundedBox(0.055)
const ball = new THREE.SphereGeometry(0.5, 10, 7)
const pane = new THREE.PlaneGeometry()
const tire = new THREE.TorusGeometry(0.37, 0.13, 6, 12)
const key = new THREE.Vector3(-0.74, 0.72, 0.35).normalize()
const rim = new THREE.Vector3(0.54, 0.68, -0.74).normalize()
const plum = new THREE.Color('#201e48')
export const light = (color: string, halo?: Omit<Glow, 'position'>) => ({
  light: color,
  halo,
})
type Paint = string | ReturnType<typeof light>

// Bake the two coastal lights into the vertices so lamps and clay share one draw.
export function painted(withNormals = false) {
  const directions: number[] = []
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const lights: Glow[] = []
  const transform = new THREE.Object3D()
  const normals = new THREE.Matrix3()
  const point = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const base = new THREE.Color()
  const color = new THREE.Color()

  function place(shape: THREE.BufferGeometry) {
    return (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      paint: Paint,
      roll = 0,
      yaw = 0,
      pitch = 0,
    ) => {
      transform.position.set(x, y, z)
      transform.scale.set(w, h, d)
      transform.rotation.set(pitch, yaw, roll)
      transform.updateMatrix()
      normals.getNormalMatrix(transform.matrix)
      const offset = positions.length / 3
      const { position, normal: direction } = shape.attributes
      const lit = typeof paint !== 'string'
      base.set(lit ? paint.light : paint)
      if (lit && paint.halo)
        lights.push({
          position: [x, y, z],
          ...paint.halo,
        })
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i)
        color.copy(base)
        if (!lit || withNormals)
          normal.fromBufferAttribute(direction, i).applyNormalMatrix(normals)
        if (withNormals) directions.push(normal.x, normal.y, normal.z)
        if (!lit) {
          const warm = Math.max(0, normal.dot(key))
          const cool = Math.max(0, normal.dot(rim))
          const shade =
            0.52 + 0.48 * THREE.MathUtils.smoothstep(point.y, -0.5, 0.25)
          color.r *= (0.23 + 1.23 * warm + 0.16 * cool) * shade
          color.g *= (0.23 + 0.88 * warm + 0.63 * cool) * shade
          color.b *= (0.42 + 0.53 * warm + 1.09 * cool) * shade
          color.lerp(plum, 0.24 * (1 - warm))
        }
        point.applyMatrix4(transform.matrix)
        positions.push(point.x, point.y, point.z)
        colors.push(color.r, color.g, color.b)
      }
      const index = shape.index
      for (let i = 0; i < (index?.count ?? position.count); i++)
        indices.push(offset + (index ? index.getX(i) : i))
    }
  }

  function drum(
    x: number,
    y: number,
    z: number,
    top: number,
    bottom: number,
    height: number,
    paint: Paint,
    sides = 16,
  ) {
    const shape = new THREE.CylinderGeometry(top, bottom, height, sides)
    place(shape)(x, y, z, 1, 1, 1, paint)
  }

  function bake() {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3),
    )
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    if (withNormals)
      geometry.setAttribute(
        'normal',
        new THREE.Float32BufferAttribute(directions, 3),
      )
    geometry.setIndex(indices)
    return geometry
  }

  function finish() {
    const { attributes, index } = bake()
    return { attributes, index }
  }

  return {
    get vertexCount() {
      return positions.length / 3
    },
    lights,
    box: place(cube),
    soft: place(rounded),
    slab: place(beveled),
    oval: place(ball),
    window: place(pane),
    tire: place(tire),
    drum,
    finish,
    bake,
    place,
  }
}

export type Painted = ReturnType<typeof painted>
