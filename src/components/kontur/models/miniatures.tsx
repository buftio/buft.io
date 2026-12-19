'use client'

import { useThree } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Matrix3,
  Object3D,
  Vector3,
} from 'three'
import { clay, geo, Instanced, type Vec3 } from '../../../three/clay/primitives'

type Part = {
  color: string
  position: Vec3
  scale: Vec3 | number
  rotation?: Vec3
}

function pieces() {
  const items: Part[] = []
  return Object.assign(
    (color: string, position: Vec3, scale: Vec3 | number, rotation?: Vec3) => {
      items.push({ color, position, scale, rotation })
    },
    { items },
  )
}

export function miniatures() {
  return {
    box: pieces(),
    slab: pieces(),
    round: pieces(),
    drum: pieces(),
    wedge: pieces(),
    glass: pieces(),
  }
}

export type SetPieces = ReturnType<typeof miniatures>
const shapes = {
  box: 'box',
  slab: 'slab',
  round: 'bead',
  drum: 'cylinder',
  wedge: 'wedge',
  glass: 'slab',
} as const
const amber = clay('#ffffff', 'kontur-lamps')
amber.emissive.set('#ffad47')
amber.emissiveIntensity = 0.82
const unbakedClay = clay('#ffffff', 'kontur-instances')
const painted = clay('#ffffff', 'kontur-miniatures')
painted.vertexColors = true

export function releaseUnbaked() {
  unbakedClay.dispose()
  for (const shape of new Set(Object.values(shapes))) geo[shape].dispose()
}

const dummy = new Object3D()
const turn = new Matrix3()
const point = new Vector3()
const tint = new Color()
const baked = new WeakMap<SetPieces, BufferGeometry>()
const waiting = new WeakMap<
  SetPieces,
  Set<(geometry: BufferGeometry) => void>
>()

function* bake(set: SetPieces): Generator<void, BufferGeometry> {
  const pieces = (Object.keys(set) as (keyof SetPieces)[])
    .filter((name) => name !== 'glass')
    .flatMap((name) =>
      set[name].items.map((item) => ({ ...item, shape: geo[shapes[name]] })),
    )
  let vertices = 0
  let indices = 0
  for (const { shape } of pieces) {
    vertices += shape.attributes.position.count
    indices += shape.index?.count ?? shape.attributes.position.count
  }
  const position = new Float32Array(vertices * 3)
  const normal = new Float32Array(vertices * 3)
  const color = new Float32Array(vertices * 3)
  const index =
    vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices)
  let v = 0
  let k = 0
  for (const { shape, color: paint, position: at, rotation, scale } of pieces) {
    yield
    dummy.position.set(...at)
    dummy.rotation.set(...(rotation ?? [0, 0, 0]))
    if (typeof scale === 'number') dummy.scale.setScalar(scale)
    else dummy.scale.set(...scale)
    dummy.updateMatrix()
    turn.getNormalMatrix(dummy.matrix)
    tint.set(paint)
    const corners = shape.attributes.position
    const facing = shape.attributes.normal
    for (let i = 0; i < corners.count; i++) {
      point.fromBufferAttribute(corners, i).applyMatrix4(dummy.matrix)
      point.toArray(position, (v + i) * 3)
      point.fromBufferAttribute(facing, i).applyMatrix3(turn).normalize()
      point.toArray(normal, (v + i) * 3)
      tint.toArray(color, (v + i) * 3)
    }
    if (shape.index)
      for (let i = 0; i < shape.index.count; i++)
        index[k++] = shape.index.getX(i) + v
    else for (let i = 0; i < corners.count; i++) index[k++] = i + v
    v += corners.count
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(position, 3))
  geometry.setAttribute('normal', new BufferAttribute(normal, 3))
  geometry.setAttribute('color', new BufferAttribute(color, 3))
  geometry.setIndex(new BufferAttribute(index, 1))
  geometry.computeBoundingSphere()
  return geometry
}

function idle(run: (left: () => number) => void) {
  const slice = () => {
    const end = performance.now() + 4
    run(() => end - performance.now())
  }
  if (!window.requestIdleCallback) return void window.setTimeout(slice, 50)
  window.requestIdleCallback(
    (deadline) =>
      deadline.didTimeout ? slice() : run(() => deadline.timeRemaining()),
    { timeout: 250 },
  )
}

function prepare(set: SetPieces, done: (geometry: BufferGeometry) => void) {
  const ready = baked.get(set)
  if (ready) return done(ready)
  let listeners = waiting.get(set)
  if (!listeners) {
    const crowd = new Set<(geometry: BufferGeometry) => void>()
    waiting.set(set, (listeners = crowd))
    const steps = bake(set)
    const step = (left: () => number) => {
      while (left() > 1) {
        const next = steps.next()
        if (!next.done) continue
        baked.set(set, next.value)
        waiting.delete(set)
        crowd.forEach((listener) => listener(next.value))
        return
      }
      idle(step)
    }
    idle(step)
  }
  listeners.add(done)
  return () => {
    listeners.delete(done)
  }
}

/** Static set pieces draw as one vertex-colored mesh. The first visit shows them instanced while that mesh is built in idle time. */
export function Miniatures({ parts }: { parts: SetPieces }) {
  const invalidate = useThree((state) => state.invalidate)
  const [, rebuilt] = useState(0)
  const geometry = baked.get(parts)
  useEffect(() => {
    if (!geometry) return prepare(parts, () => rebuilt((count) => count + 1))
  }, [parts, geometry])
  useEffect(() => invalidate(), [geometry, invalidate])
  const { glass } = parts
  return (
    <>
      {geometry ? (
        <mesh
          geometry={geometry}
          material={painted}
          castShadow
          receiveShadow
          dispose={null}
        />
      ) : (
        (Object.keys(parts) as (keyof SetPieces)[]).map((shape) =>
          shape !== 'glass' && parts[shape].items.length ? (
            <Instanced
              key={shape}
              shape={shapes[shape]}
              items={parts[shape].items}
              finish={unbakedClay}
            />
          ) : null,
        )
      )}
      {glass.items.length > 0 && (
        <Instanced
          shape={shapes.glass}
          items={glass.items}
          finish={amber}
          castShadow={false}
          receiveShadow={false}
        />
      )}
    </>
  )
}
