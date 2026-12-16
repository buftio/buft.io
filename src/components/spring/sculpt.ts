import * as THREE from 'three'

export type V = [number, number, number]
export const tau = Math.PI * 2

export function dice(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

const blank: V = [0, 0, 0]
const axis = new THREE.Vector3(0, 1, 0)
const shapes = new Map<string, THREE.BufferGeometry>()

function form(key: string, make: () => THREE.BufferGeometry) {
  let shape = shapes.get(key)
  if (!shape) {
    shape = make()
    shapes.set(key, shape)
  }
  return shape
}

// Compose small pieces in their own coordinates and send an entire rigid
// object to the GPU as one mesh. Colours are stored in linear space.
export class Sculpt {
  private readonly points: number[] = []
  private readonly normals: number[] = []
  private readonly paint: number[] = []
  private readonly indices: number[] = []
  private readonly vertex = new THREE.Vector3()
  private readonly shade = new THREE.Color()
  private readonly spin = new THREE.Quaternion()
  private readonly euler = new THREE.Euler()
  private readonly normal = new THREE.Matrix3()
  private readonly transform = new THREE.Matrix4()

  piece(
    shape: THREE.BufferGeometry,
    tone: string,
    pos: V,
    scale: V,
    rotation: V | THREE.Quaternion = blank,
    tint = 1,
  ) {
    const start = this.points.length / 3
    const v = this.vertex,
      c = this.shade.set(tone).multiplyScalar(tint)
    const q =
      rotation instanceof THREE.Quaternion
        ? rotation
        : this.spin.setFromEuler(this.euler.set(...rotation))
    const m = this.transform
      .makeRotationFromQuaternion(q)
      .scale(v.set(...scale))
      .setPosition(...pos)
    this.normal.getNormalMatrix(m)
    const p = shape.getAttribute('position'),
      n = shape.getAttribute('normal'),
      ix = shape.index
    for (let j = 0; j < p.count; j++) {
      v.fromBufferAttribute(p, j).applyMatrix4(m)
      this.points.push(v.x, v.y, v.z)
      v.fromBufferAttribute(n, j).applyNormalMatrix(this.normal)
      this.normals.push(v.x, v.y, v.z)
      this.paint.push(c.r, c.g, c.b)
    }
    if (ix)
      for (let i = 0; i < ix.count; i++) this.indices.push(start + ix.getX(i))
    else for (let i = 0; i < p.count; i++) this.indices.push(start + i)
  }

  face(a: V, b: V, c: V, tone: string, tint = 1) {
    const start = this.points.length / 3
    const { r, g, b: blue } = this.shade.set(tone).multiplyScalar(tint)
    const v = this.vertex.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    v.cross(
      new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]),
    ).normalize()
    this.points.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) {
      this.normals.push(v.x, v.y, v.z)
      this.paint.push(r, g, blue)
    }
    this.indices.push(start, start + 1, start + 2)
  }

  box(color: string, pos: V, size: V, rot: V = blank) {
    this.piece(
      form('block', () => new THREE.BoxGeometry()),
      color,
      pos,
      size,
      rot,
    )
  }

  rock(color: string, pos: V, radii: V, rot: V = blank, detail = 0) {
    this.piece(
      form('rock' + detail, () => new THREE.IcosahedronGeometry(1, detail)),
      color,
      pos,
      radii,
      rot,
    )
  }

  ball(color: string, pos: V, radii: V, rot: V = blank, detail = 12) {
    this.piece(
      form(
        'ball' + detail,
        () => new THREE.SphereGeometry(1, detail, Math.ceil(detail * 0.7)),
      ),
      color,
      pos,
      radii,
      rot,
    )
  }

  pillar(
    color: string,
    pos: V,
    radius: number,
    h: number,
    sides = 12,
    tip = 1,
    rot: V = blank,
  ) {
    this.piece(
      form(
        'c' + sides + '-' + tip,
        () => new THREE.CylinderGeometry(tip, 1, 1, sides),
      ),
      color,
      pos,
      [radius, h, radius],
      rot,
    )
  }

  stick(color: string, a: V, b: V, r: number, tip = 1, sides = 8) {
    const v = this.vertex.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const h = v.length()
    if (h < 1e-6) return
    const q = this.spin.setFromUnitVectors(axis, v.normalize())
    this.piece(
      form(
        'c' + sides + '-' + tip,
        () => new THREE.CylinderGeometry(tip, 1, 1, sides),
      ),
      color,
      [(b[0] + a[0]) / 2, (b[1] + a[1]) / 2, (b[2] + a[2]) / 2],
      [r, h, r],
      q,
    )
  }

  hoop(
    color: string,
    pos: V,
    r: number,
    tube: number,
    rot: V = blank,
    steps = 48,
  ) {
    const thick = tube / r
    this.piece(
      form(
        'ring' + steps + '-' + thick,
        () => new THREE.TorusGeometry(1, thick, 6, steps),
      ),
      color,
      pos,
      [r, r, r],
      rot,
    )
  }

  mesh(parent: THREE.Object3D, finish: 'matte' | 'metal' | 'light' = 'matte') {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(this.points, 3),
    )
    geo.setAttribute(
      'normal',
      new THREE.Float32BufferAttribute(this.normals, 3),
    )
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.paint, 3))
    geo.setIndex(this.indices)
    const mat =
      finish === 'light'
        ? new THREE.MeshBasicMaterial({
            vertexColors: true,
            side: THREE.DoubleSide,
          })
        : new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: finish === 'metal' ? 0.43 : 0.82,
            metalness: finish === 'metal' ? 0.32 : 0.025,
            side: THREE.DoubleSide,
          })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.castShadow = finish !== 'light'
    mesh.receiveShadow = finish !== 'light'
    parent.add(mesh)
    return mesh
  }
}

export function glowMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  for (const [k, a] of [
    [0, 1],
    [0.12, 0.7],
    [0.28, 0.35],
    [0.5, 0.13],
    [0.78, 0.036],
    [1, 0],
  ])
    g.addColorStop(k, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 96, 96)
  return new THREE.CanvasTexture(canvas)
}

export function halo(
  parent: THREE.Object3D,
  map: THREE.Texture,
  pos: V,
  tone: string,
  size: number,
  opacity: number,
) {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map,
      color: tone,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  sprite.position.set(...pos)
  sprite.scale.setScalar(size)
  parent.add(sprite)
  return sprite
}

export function release(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  root.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.Points ||
      obj instanceof THREE.Line
    )
      geometries.add(obj.geometry)
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.Sprite ||
      obj instanceof THREE.Points ||
      obj instanceof THREE.Line
    )
      materials.add(obj.material)
  })
  for (const geo of geometries) geo.dispose()
  for (const mat of materials) mat.dispose()
}
