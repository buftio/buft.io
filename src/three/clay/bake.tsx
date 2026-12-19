'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'
import {
  BufferAttribute,
  BufferGeometry,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type Group,
  type Material,
  type Object3D,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { indexTriangles } from './triangle-index'

const SMALL = 0.05

const anchorOf = (object: Object3D, root: Object3D) => {
  for (let o = object.parent; o && o !== root; o = o.parent)
    if (o.userData.live) return o
  return root
}

const hidden = (object: Object3D, root: Object3D) => {
  for (let o: Object3D | null = object; o && o !== root; o = o.parent)
    if (!o.visible) return true
  return false
}

const meshesOf = (root: Object3D) => {
  const meshes: Mesh[] = []
  root.traverse((object) => {
    const mesh = object as Mesh
    if (
      mesh.isMesh &&
      !Array.isArray(mesh.material) &&
      !(mesh as Mesh & { isInstancedMesh?: boolean }).isInstancedMesh
    )
      meshes.push(mesh)
  })
  return meshes
}

const relative = (mesh: Object3D, anchor: Object3D) => {
  const matrix = mesh.matrix.clone()
  for (let o = mesh.parent; o && o !== anchor; o = o.parent)
    matrix.premultiply(o.matrix)
  return matrix
}

const radius = (mesh: Mesh, matrix: Matrix4) => {
  if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere()
  return (
    (mesh.geometry.boundingSphere?.radius ?? 0) * matrix.getMaxScaleOnAxis()
  )
}

const plain = (material: Material): material is MeshStandardMaterial =>
  material instanceof MeshStandardMaterial &&
  !material.map &&
  !material.transparent &&
  !material.vertexColors &&
  material.userData.clay === true &&
  material.metalness === 0 &&
  material.emissive.getHex() === 0

const paint = (part: BufferGeometry, material: MeshStandardMaterial) => {
  const { r, g, b } = material.color
  const count = part.attributes.position.count
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < colors.length; i += 3) {
    colors[i] = r
    colors[i + 1] = g
    colors[i + 2] = b
  }
  part.setAttribute('color', new BufferAttribute(colors, 3))
}

type Merge = {
  anchor: number
  slot: number
  geometry: BufferGeometry
  shadow: boolean
}

const merges = new Map<string, Merge[]>()
const KEPT = 64
const prints = new WeakMap<BufferGeometry, string>()

const digest = (array: ArrayLike<number>) => {
  let hash = 0
  for (let i = 0; i < array.length; i++)
    hash = Math.imul(hash ^ Math.fround(array[i] * 4096), 0x01000193)
  return hash
}

// Geometry written inline in a model is a new object on every visit, so a
// piece is known by its shape rather than its identity.
function print(geometry: BufferGeometry) {
  let known = prints.get(geometry)
  if (!known) {
    const { position, normal, uv } = geometry.attributes
    known = [
      geometry.type,
      position.count,
      geometry.index?.count ?? -1,
      ...[position, normal, uv, geometry.index].map((a) =>
        a ? digest(a.array) : 0,
      ),
    ].join(':')
    prints.set(geometry, known)
  }
  return known
}

// The same pieces in the same places merge into the same geometry, so a
// return visit reuses it. Unmounting only frees the GPU buffers.
function remember(key: string, merge: () => Merge[]) {
  const known = merges.get(key)
  merges.delete(key)
  const result = known ?? merge()
  merges.set(key, result)
  if (merges.size > KEPT) merges.delete(merges.keys().next().value!)
  return result
}

/** Merges the clay pieces inside into one mesh per material, so a model built from dozens of parts costs a few draw calls. Groups marked `userData.live` keep moving and carry their own merged pieces. With `tint`, plain `clay()` materials of every color fold into one mesh that carries its colors per vertex. Clay later turned into a lamp or painted per vertex keeps its own material. Parts that don't cast shadows merge apart from those that do. */
export function Bake({
  children,
  tint,
  version,
}: {
  children: ReactNode
  tint?: MeshStandardMaterial
  version?: unknown
}) {
  const root = useRef<Group>(null)
  useLayoutEffect(() => {
    const group = root.current
    if (!group) return
    group.updateWorldMatrix(true, true)
    const anchors: Object3D[] = []
    const slots: Material[] = []
    const pieces: {
      mesh: Mesh
      local: Matrix4
      anchor: number
      slot: number
      own: Material
      folded: boolean
    }[] = []
    const key: (string | number)[] = []
    for (const mesh of meshesOf(group)) {
      if (hidden(mesh, group)) continue
      const holder = anchorOf(mesh, group)
      if (!anchors.includes(holder)) anchors.push(holder)
      const local = relative(mesh, holder)
      const own = mesh.material as Material
      const folded = !!tint && plain(own)
      const material = folded ? tint : own
      if (!slots.includes(material)) slots.push(material)
      const piece = {
        mesh,
        local,
        anchor: anchors.indexOf(holder),
        slot: slots.indexOf(material),
        own,
        folded,
      }
      pieces.push(piece)
      key.push(
        print(mesh.geometry),
        piece.anchor,
        piece.slot,
        +mesh.castShadow,
        +folded,
        ...(folded ? (own as MeshStandardMaterial).color.toArray() : []),
        ...local.elements,
      )
    }
    const merged = remember(key.join(), () => {
      const buckets = new Map<
        number,
        Map<string, { slot: number; parts: BufferGeometry[]; shadow: boolean }>
      >()
      for (const { mesh, local, anchor, slot, own, folded } of pieces) {
        const part = new BufferGeometry().copy(mesh.geometry)
        indexTriangles(part)
        for (const name of Object.keys(part.attributes))
          if (!['position', 'normal', 'uv'].includes(name))
            part.deleteAttribute(name)
        part.applyMatrix4(local)
        if (folded) paint(part, own as MeshStandardMaterial)
        const bySlot = buckets.get(anchor) ?? new Map()
        const kind = slot + ':' + mesh.castShadow
        const bucket = bySlot.get(kind) ?? { slot, parts: [], shadow: false }
        bucket.parts.push(part)
        bucket.shadow ||= mesh.castShadow && radius(mesh, local) >= SMALL
        bySlot.set(kind, bucket)
        buckets.set(anchor, bySlot)
      }
      const result: Merge[] = []
      for (const [anchor, bySlot] of buckets)
        for (const { slot, parts, shadow } of bySlot.values()) {
          const geometry = mergeGeometries(parts)
          parts.forEach((part) => part.dispose())
          if (geometry) result.push({ anchor, slot, geometry, shadow })
        }
      return result
    })
    const baked = merged.map(({ anchor, slot, geometry, shadow }) => {
      const mesh = new Mesh(geometry, slots[slot])
      mesh.castShadow = shadow
      mesh.receiveShadow = true
      anchors[anchor].add(mesh)
      return mesh
    })
    const sources = pieces.map(({ mesh }) => mesh)
    sources.forEach((mesh) => (mesh.visible = false))
    return () => {
      baked.forEach((mesh) => {
        mesh.removeFromParent()
        mesh.geometry.dispose()
      })
      sources.forEach((mesh) => (mesh.visible = true))
    }
  }, [tint, version])
  return <group ref={root}>{children}</group>
}

/** Stops parts too small to throw a visible shadow from casting one, so the shadow pass skips them. Everything keeps animating. */
export function Slim({ children }: { children: ReactNode }) {
  const root = useRef<Group>(null)
  useLayoutEffect(() => {
    const group = root.current
    if (!group) return
    group.updateWorldMatrix(true, true)
    const trimmed = meshesOf(group).filter(
      (mesh) => mesh.castShadow && radius(mesh, relative(mesh, group)) < SMALL,
    )
    trimmed.forEach((mesh) => (mesh.castShadow = false))
    return () => trimmed.forEach((mesh) => (mesh.castShadow = true))
  }, [])
  return <group ref={root}>{children}</group>
}
