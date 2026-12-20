import { Suspense, useEffect } from 'react'
import {
  createRoot,
  extend,
  useFrame,
  type RootState,
} from '@react-three/fiber'
import * as T from 'three'
import { type Id, rate } from './edit'
import { Take, type Notes } from './take'
import { art } from './art'
import { lens } from './glass'
import { Company, block, frame } from './sets'

extend(T as unknown as Parameters<typeof extend>[0])
const img = document.createElement('canvas')
const output = document.createElement('canvas')
const context = output.getContext('2d', { alpha: false })!
let shoot: (frame: number, samples: number) => void
let scene: T.Scene
function measure() {
  const data: unknown[] = []
  const show = (node: T.Object3D, level: number) => {
    if (!node.visible) return
    if ((node.name || level < 5) && !(node instanceof T.Bone)) {
      let box = new T.Box3().setFromObject(node)
      if (!Number.isFinite(box.min.x))
        box = new T.Box3().setFromCenterAndSize(
          node.getWorldPosition(new T.Vector3()),
          new T.Vector3(),
        )
      const coords = [
        ...box.getCenter(new T.Vector3()).toArray(),
        ...box.getSize(new T.Vector3()).toArray(),
      ].map((v) => +v.toFixed(3))
      data.push([level, node.name || node.type, ...coords])
    }
    node.children.forEach((c) => show(c, level + 1))
  }
  scene.updateMatrixWorld()
  show(scene, 0)
  return data
}
async function open(id: Id, w: number, h: number, notes: Notes = {}) {
  const take = new Take(id, notes)
  block(take)
  take.set(0)
  frame(take)
  img.width = output.width = w
  img.height = output.height = h
  const gl = new T.WebGLRenderer({
    canvas: img,
    alpha: false,
    preserveDrawingBuffer: true,
    antialias: false,
    powerPreference: 'high-performance',
  })
  gl.setClearColor(0, 1)
  gl.setSize(w, h, false)
  const camera = new T.PerspectiveCamera(34, w / h, 0.018, 155)
  const print = lens(gl, w, h)
  const root = createRoot(img)
  await root.configure({
    gl,
    camera,
    flat: true,
    shadows: 'percentage',
    frameloop: 'never',
    dpr: 1,
    size: { width: w, height: h, left: 0, top: 0 },
  })
  let ready: (state: RootState) => void
  const started = new Promise<RootState>((resolve) => {
    ready = resolve
  })
  function Gate() {
    useEffect(() => {
      const timer = setTimeout(() => ready(store.getState()), 10)
      return () => clearTimeout(timer)
    }, [])
    useFrame(({ scene: world }) => {
      if (take.capture) print(world, camera, take)
    }, 10)
    return null
  }
  const store = root.render(
    <Suspense fallback={null}>
      <Company take={take} />
      <Gate />
    </Suspense>,
  )
  const state = await started
  scene = state.scene
  const rehearsal = take.notes.state?.preRoll ?? take.preRoll
  for (let i = 0; i < rehearsal; i++) state.advance((i + 1) / rate, false)
  let tick = -1
  shoot = (target, count) => {
    const end = (target + 1) * count - 1
    if (target * count <= tick)
      throw Error('Reload the slate before seeking backwards')
    take.samples = count
    while (tick < end) {
      ++tick
      const part = tick % count
      const f = Math.floor(tick / count) + ((part + 0.5) / count) * 0.42
      take.set(f)
      frame(take)
      const view = take.lens
      camera.position.set(...view.from)
      camera.fov = view.fov
      camera.lookAt(...view.to)
      camera.rotateZ(view.roll)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      take.capture = tick < count || tick >= target * count
      state.advance(rehearsal / rate + (tick + 1) / (rate * count), false)
      if (take.capture) {
        context.globalAlpha = 1 / (part + 1)
        context.drawImage(img, 0, 0)
      }
    }
  }
  return gl.getContext().getParameter(gl.getContext().VERSION)
}
async function send(path: string, canvas: HTMLCanvasElement, format = 'png') {
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error('Encoding failed'))),
      'image/' + format,
      1,
    ),
  )
  const res = await fetch('/plate/' + path, { method: 'POST', body: blob })
  if (!res.ok) throw Error('Cannot save ' + path)
}
async function capture(frames: number[], count: number, ext: string) {
  for (const n of frames) {
    shoot(n, count)
    await send(
      n.toString().padStart(4, '0') + '.' + ext,
      output,
      ext === 'jpg' ? 'jpeg' : 'png',
    )
  }
  return measure()
}
Object.assign(window, { studio: { open, capture, art: () => art(send) } })
