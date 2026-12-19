'use client'

import { createPortal, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Glass, type Cut } from './comparison'
import { fitRelief, makeRelief } from './relief'
import {
  forgetPreview,
  loadTile,
  TILE_BATCH,
  tileLevel,
  tileExists,
  tileUrl,
  type SlideMeta,
} from './slide-data'
import { CASTLES } from '../../lib/dawnhold/sites.ts'
import { capitalView } from './journey'

type Entry = {
  key: string
  z: number
  x: number
  y: number
  state: 'queued' | 'loading' | 'ready' | 'missing'
  mesh?: THREE.Mesh
  used: number
  tries: number
  wait: number
  stop?: AbortController
}

const CACHE_LIMIT = 260
const STALE = 60
const TRIES = 4

export function Tiles({
  meta,
  opening,
  cut,
  onReady,
}: {
  meta: SlideMeta
  opening: boolean
  cut: Cut | null
  onReady: () => void
}) {
  const group = useRef<THREE.Group>(null)
  const ready = useRef(false)
  const cache = useRef(new Map<string, Entry>())
  const plane = useMemo(() => new THREE.PlaneGeometry(1, 1), [])
  const frame = useRef(0)
  const era = useRef({ n: 0 })
  const invalidate = useThree((state) => state.invalidate)
  const gl = useThree((state) => state.gl)
  const stage = useMemo(() => new THREE.Scene(), [])
  const relief = useMemo(() => makeRelief(meta.width, meta.height), [meta])
  const buffer = useMemo(() => new THREE.Vector2(), [])

  const request = (z: number, x: number, y: number, frame: number) => {
    const key = `${z}/${x}_${y}`
    const hit = cache.current.get(key)
    if (hit) {
      hit.used = frame
      return hit
    }
    const entry: Entry = {
      key,
      z,
      x,
      y,
      state: 'queued',
      used: frame,
      tries: 0,
      wait: 0,
    }
    cache.current.set(key, entry)
    return entry
  }

  const load = (entry: Entry) => {
    const { key, z, x, y } = entry
    const stop = new AbortController()
    const at = era.current.n
    const next = () => era.current.n === at && pump(frame.current)
    entry.state = 'loading'
    entry.stop = stop
    const url = tileUrl(meta, z, x, y)
    loadTile(url, stop.signal)
      .then(async (blob) => {
        if (stop.signal.aborted) return
        const bitmap = await createImageBitmap(blob, {
          imageOrientation: 'flipY',
        })
        if (cache.current.get(key) !== entry) return bitmap.close()
        const texture = new THREE.Texture(bitmap)
        texture.flipY = false
        texture.needsUpdate = true
        texture.colorSpace = THREE.SRGBColorSpace
        texture.generateMipmaps = false
        texture.minFilter = THREE.LinearFilter
        texture.anisotropy = gl.capabilities.getMaxAnisotropy()
        const s = 2 ** (meta.zmax - z)
        const material = new THREE.MeshBasicMaterial({
          map: texture,
          toneMapped: false,
          depthTest: false,
          transparent: true,
          opacity: ready.current ? 0 : 1,
        })

        const mesh = new THREE.Mesh(plane, material)
        const w = bitmap.width * s
        const h = bitmap.height * s
        const x0 = x * meta.tile * s
        const y0 = y * meta.tile * s
        mesh.scale.set(w, h, 1)
        mesh.position.set(x0 + w / 2, -(y0 + h / 2), 0)
        mesh.renderOrder = z
        mesh.visible = false
        entry.mesh = mesh
        entry.state = 'ready'
        group.current?.add(mesh)
        invalidate()
      })
      .catch((error: Error) => {
        if (stop.signal.aborted) return
        forgetPreview(url)
        entry.tries++
        if (/^4\d\d$/.test(error.message) || entry.tries >= TRIES) {
          entry.state = 'missing'
          invalidate()
          return
        }
        const delay = 500 * 2 ** entry.tries
        entry.state = 'queued'
        entry.wait = performance.now() + delay
        setTimeout(() => {
          entry.wait = 0
          next()
        }, delay)
      })
      .finally(next)
  }

  const pump = (now: number) => {
    let live = 0
    const queued: Entry[] = []
    for (const entry of cache.current.values()) {
      const fresh = entry.used >= now - (entry.state === 'queued' ? 2 : STALE)
      if (entry.state === 'queued' && fresh) queued.push(entry)
      if (entry.state !== 'loading') continue
      if (fresh) live++
      else {
        entry.stop?.abort()
        cache.current.delete(entry.key)
      }
    }
    if (live >= TILE_BATCH || !queued.length) return
    queued
      .filter((entry) => !entry.wait)
      .sort((a, b) => b.used - a.used || a.z - b.z)
      .slice(0, TILE_BATCH - live)
      .forEach(load)
  }

  useEffect(() => {
    const entries = cache.current
    const epoch = era.current
    return () => {
      epoch.n++
      for (const entry of entries.values()) dispose(entry)
      entries.clear()
      plane.dispose()
    }
  }, [meta, plane])

  const drawn = useRef('')
  useEffect(() => {
    // The view can be unchanged even though the slide's render target is empty.
    const canvas = gl.domElement
    const reset = () => {
      drawn.current = ''
    }
    canvas.addEventListener('webglcontextrestored', reset)
    return () => canvas.removeEventListener('webglcontextrestored', reset)
  }, [gl])

  useFrame((state, delta) => {
    if (!state.size.width || !state.size.height) return
    const camera = state.camera as THREE.OrthographicCamera
    const dpr = state.gl.getPixelRatio()
    const scale = camera.zoom
    const target = tileLevel(meta, scale, dpr)
    const halfW = state.size.width / 2 / scale
    const halfH = state.size.height / 2 / scale
    const left = camera.position.x - halfW
    const right = camera.position.x + halfW
    const top = -camera.position.y - halfH
    const bottom = -camera.position.y + halfH
    const now = ++frame.current
    if (opening && scale < 0.04) {
      const close = capitalView(CASTLES[0], state.size)
      const z = Math.min(
        meta.zmax,
        Math.max(0, meta.zmax + Math.ceil(Math.log2(close.scale * dpr * 0.9))),
      )
      const span = meta.tile * 2 ** (meta.zmax - z)
      const cx = Math.floor(close.x / span)
      const cy = Math.floor(close.y / span)
      for (let y = cy - 1; y <= cy + 1; y++)
        for (let x = cx - 1; x <= cx + 1; x++)
          if (
            x >= 0 &&
            y >= 0 &&
            x * span < meta.width &&
            y * span < meta.height &&
            tileExists(meta, z, x, y)
          )
            request(z, x, y, now)
    }
    const overview =
      !ready.current && target >= 2 ? request(0, 0, 0, now) : null
    const shown = new Set<THREE.Mesh>()
    let fading = false
    let pending = false
    for (let z = 0; z <= target; z++) {
      const s = 2 ** (meta.zmax - z) * meta.tile
      const x0 = Math.max(0, Math.floor(left / s))
      const x1 = Math.min(Math.ceil(meta.width / s) - 1, Math.floor(right / s))
      const y0 = Math.max(0, Math.floor(top / s))
      const y1 = Math.min(
        Math.ceil(meta.height / s) - 1,
        Math.floor(bottom / s),
      )
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const wanted = z === target || z === meta.capZ
          const entry =
            wanted && tileExists(meta, z, x, y)
              ? request(z, x, y, now)
              : cache.current.get(`${z}/${x}_${y}`)
          if (
            wanted &&
            (entry?.state === 'queued' || entry?.state === 'loading')
          )
            pending = true
          if (entry?.mesh) {
            entry.used = Math.max(entry.used, now)
            shown.add(entry.mesh)
          }
        }
    }
    for (const entry of cache.current.values()) {
      const mesh = entry.mesh
      if (!mesh) continue
      const material = mesh.material as THREE.MeshBasicMaterial
      mesh.visible = shown.has(mesh)
      if (mesh.visible && material.opacity < 1) {
        material.opacity = Math.min(
          1,
          material.opacity + Math.min(delta, 1 / 30) * 5,
        )
        fading = true
      }
    }
    pump(now)
    if (fading) state.invalidate()
    if (cache.current.size > CACHE_LIMIT) evict(cache.current, now)
    if (!ready.current && (overview?.mesh || (!pending && !fading))) {
      ready.current = true
      onReady()
    }
    state.gl.getDrawingBufferSize(buffer)
    const key = [
      camera.position.x,
      camera.position.y,
      scale,
      buffer.x,
      buffer.y,
      fading,
      ...[...shown].map((mesh) => mesh.id),
    ].join()
    if (key === drawn.current && !fading) return
    drawn.current = key
    fitRelief(relief, buffer.x, buffer.y, scale * dpr, left, bottom, right, top)
    state.gl.setRenderTarget(relief.target)
    state.gl.render(stage, camera)
    state.gl.setRenderTarget(null)
  })

  useEffect(
    () => () => {
      relief.target.dispose()
      relief.material.dispose()
    },
    [relief],
  )

  return (
    <>
      {createPortal(<group ref={group} />, stage)}
      <mesh material={relief.material} frustumCulled={false} renderOrder={-10}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      {cut && <Glass plate={relief.material} cut={cut} />}
    </>
  )
}

function dispose(entry: Entry) {
  entry.stop?.abort()
  if (!entry.mesh) return
  const material = entry.mesh.material as THREE.MeshBasicMaterial
  const image = material.map?.image as ImageBitmap | undefined
  material.map?.dispose()
  image?.close()
  material.dispose()
  entry.mesh.removeFromParent()
}

function evict(cache: Map<string, Entry>, now: number) {
  const stale = [...cache.entries()]
    .filter(([, entry]) => entry.used < now && entry.state !== 'loading')
    .sort((a, b) => a[1].used - b[1].used)
  for (const [key, entry] of stale.slice(0, cache.size - CACHE_LIMIT)) {
    dispose(entry)
    cache.delete(key)
  }
}
