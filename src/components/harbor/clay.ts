import * as THREE from 'three'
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
const key = new THREE.Vector3(-0.45, 0.74, 0.5).normalize()
const rim = new THREE.Vector3(0.75, 0.55, -0.65).normalize()
const plum = new THREE.Color('#422c50')
type Paint = string | { light: string }
export const light = (color: string) => ({ light: color })

// Bake the two coastal lights into the vertices so lamps and clay share one draw.
export function clay() {
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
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
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i)
        color.copy(base)
        if (!lit) {
          normal.fromBufferAttribute(direction, i).applyNormalMatrix(normals)
          const warm = Math.max(0, normal.dot(key))
          const cool = Math.max(0, normal.dot(rim))
          const shade =
            0.78 + 0.22 * THREE.MathUtils.smoothstep(point.y, -0.5, 0.25)
          color.r *= (0.38 + 0.94 * warm + 0.27 * cool) * shade
          color.g *= (0.29 + 0.77 * warm + 0.69 * cool) * shade
          color.b *= (0.49 + 0.51 * warm + 0.74 * cool) * shade
          color.lerp(plum, 0.22 * (1 - warm))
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

  function finish() {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3),
    )
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geometry.setIndex(indices)
    return { attributes: geometry.attributes, index: geometry.index }
  }

  return {
    box: place(cube),
    soft: place(rounded),
    slab: place(beveled),
    oval: place(ball),
    window: place(pane),
    tire: place(tire),
    drum,
    finish,
    place,
  }
}

export type Clay = ReturnType<typeof clay>
