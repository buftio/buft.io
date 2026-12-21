'use client'

import { useFrame, useThree } from '@react-three/fiber'
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from 'react'
import {
  between,
  startingView,
  frontierView,
  DURATION,
  landmarkView,
  openingView,
  openingShot,
  blightView,
  passage,
} from './journey'
import { Dive } from './dive'
import { TUMORS } from '../../lib/dawnhold/sites.ts'
import type { Land } from './lands/registry'
import type * as THREE from 'three'
import {
  EYE,
  MAX_SCALE,
  fitView,
  minScale,
  type SlideMeta,
  type View,
} from './slide-data'

const clampView = (meta: SlideMeta, view: View, min: number): View => ({
  scale: Math.min(MAX_SCALE, Math.max(min, view.scale)),
  x: Math.min(meta.width, Math.max(0, view.x)),
  y: Math.min(meta.height, Math.max(0, view.y)),
})

const TAP_PX = 6
const TAP_MS = 350
const HOLD_MS = 500

export type ZoomCommand = (action: 'in' | 'out' | 'fit' | 'frontier') => void

export function Controls({
  zoom,
  reduced,
  meta,
  onView,
  capital,
  opening,
  ready,
  visiting,
  onLand,
  onTap,
  onHold,
}: {
  meta: SlideMeta
  zoom: RefObject<ZoomCommand | null>
  reduced: boolean
  capital: { x: number; y: number } | undefined
  opening: boolean
  ready: boolean
  visiting: Land | null
  onLand: () => void
  onView: (view: View, shot: string) => void
  onTap?: (x: number, y: number, scale: number) => void
  onHold?: (x: number, y: number) => void
}) {
  const size = useThree((state) => state.size)
  const element = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const target = useRef<View | null>(null)
  const current = useRef<View | null>(null)
  const fitted = useRef<View | null>(null)
  const started = useRef<number | null>(null)
  const landed = useRef(false)
  const follow = useRef(false)
  const returning = useRef<View | null>(null)
  const travel = useRef<{ from: View; at: number } | null>(null)
  const interactive = ready && !opening
  useLayoutEffect(() => {
    element.style.removeProperty('scale')
  }, [element, size])
  const maw = useMemo(() => {
    const outline = meta.tumors[TUMORS.findIndex((t) => t.id === 'maw')]
    return outline?.length && size.width && size.height
      ? blightView(outline, size)
      : null
  }, [meta, size])
  const stop = useCallback(() => {
    follow.current = false
    if (!travel.current) return false
    travel.current = null
    if (current.current) target.current = { ...current.current }
    return true
  }, [])
  useEffect(() => {
    if (!size.width || !size.height) return
    if ((visiting || returning.current) && current.current && !reduced)
      travel.current = { from: { ...current.current }, at: performance.now() }
    else travel.current = null
    if (visiting) {
      follow.current = false
      returning.current ??= target.current
      target.current = landmarkView(visiting, size)
    } else if (returning.current) {
      target.current = returning.current
      returning.current = null
    }
    invalidate()
  }, [visiting, size, invalidate, reduced])
  useImperativeHandle(
    zoom,
    () => (action) => {
      if (!interactive) return
      if (action === 'frontier') {
        if (!follow.current || visiting || !capital || !maw || !current.current)
          return
        follow.current = false
        if (!reduced)
          travel.current = {
            from: { ...current.current },
            at: performance.now(),
          }
        target.current = frontierView(capital, maw, size)
        invalidate()
        return
      }
      stop()
      const view = target.current
      if (!view || !size.width || !size.height) return
      target.current =
        action === 'fit'
          ? visiting
            ? landmarkView(visiting, size)
            : fitView(meta, size.width, size.height)
          : clampView(
              meta,
              { ...view, scale: view.scale * (action === 'in' ? 2 : 0.5) },
              minScale(meta, size.width, size.height),
            )
      invalidate()
    },
    [
      meta,
      size,
      invalidate,
      stop,
      visiting,
      interactive,
      capital,
      maw,
      reduced,
    ],
  )
  const tapped = useRef(onTap)
  const held = useRef(onHold)

  useEffect(() => {
    tapped.current = onTap
    held.current = onHold
  }, [onTap, onHold])

  useEffect(() => {
    const previous = fitted.current
    const next = fitView(meta, size.width, size.height)
    if (size.width > 0 && size.height > 0) {
      fitted.current = next
      const view = target.current
      if (
        previous &&
        view &&
        view.scale === previous.scale &&
        view.x === previous.x &&
        view.y === previous.y
      ) {
        target.current = next
        invalidate()
      }
    }
    if (!interactive) return
    const pointers = new Map<number, { x: number; y: number }>()
    let press: { x: number; y: number; at: number; far: number } | null = null
    let last = { x: 0, y: 0, at: -Infinity }
    let timer = 0
    let lastHold = -Infinity
    const hold = (p: { x: number; y: number }) => {
      const view = current.current
      if (!view || performance.now() - lastHold < HOLD_MS * 2) return
      lastHold = performance.now()
      press = null
      held.current?.(
        view.x + (p.x - size.width / 2) / view.scale,
        view.y + (p.y - size.height / 2) / view.scale,
      )
    }
    const min = () => minScale(meta, size.width, size.height)
    const local = (event: { clientX: number; clientY: number }) => {
      const rect = element.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }
    const zoomAt = (
      px: number,
      py: number,
      factor: number,
      endX = px,
      endY = py,
    ) => {
      const view = target.current
      if (!view) return
      const scale = Math.min(MAX_SCALE, Math.max(min(), view.scale * factor))
      const wx = view.x + (px - size.width / 2) / view.scale
      const wy = view.y + (py - size.height / 2) / view.scale
      target.current = clampView(
        meta,
        {
          scale,
          x: wx - (endX - size.width / 2) / scale,
          y: wy - (endY - size.height / 2) / scale,
        },
        min(),
      )
      invalidate()
    }
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      stop()
      const p = local(event)
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY
      zoomAt(p.x, p.y, Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.0022)))
    }
    const onDown = (event: PointerEvent) => {
      const cancelled = stop()
      element.setPointerCapture(event.pointerId)
      const p = local(event)
      pointers.set(event.pointerId, p)
      press =
        !cancelled && pointers.size === 1 && event.button === 0
          ? { ...p, at: event.timeStamp, far: 0 }
          : null
      window.clearTimeout(timer)
      if (press) timer = window.setTimeout(() => hold(p), HOLD_MS)
    }
    const onMove = (event: PointerEvent) => {
      const before = pointers.get(event.pointerId)
      const view = target.current
      if (!before || !view) return
      const now = local(event)
      pointers.set(event.pointerId, now)
      if (press)
        press.far = Math.max(
          press.far,
          Math.hypot(now.x - press.x, now.y - press.y),
        )
      if (!press || press.far > TAP_PX) window.clearTimeout(timer)
      if (pointers.size === 1) {
        target.current = clampView(
          meta,
          {
            ...view,
            x: view.x - (now.x - before.x) / view.scale,
            y: view.y - (now.y - before.y) / view.scale,
          },
          min(),
        )
        if (current.current) {
          current.current.x = target.current.x
          current.current.y = target.current.y
        }
        invalidate()
        return
      }
      if (pointers.size !== 2) return
      const [a, b] = pointers.values()
      const other = a === now ? b : a
      const span = Math.hypot(before.x - other.x, before.y - other.y)
      if (span < 1) return
      zoomAt(
        (before.x + other.x) / 2,
        (before.y + other.y) / 2,
        Math.hypot(now.x - other.x, now.y - other.y) / span,
        (now.x + other.x) / 2,
        (now.y + other.y) / 2,
      )
      if (current.current) Object.assign(current.current, target.current)
    }
    const onUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId)
      window.clearTimeout(timer)
      const view = current.current
      const tap = press
      press = null
      if (!tap || !view || pointers.size || event.type !== 'pointerup') return
      if (tap.far > TAP_PX || event.timeStamp - tap.at > TAP_MS) return
      const again =
        event.timeStamp - last.at < TAP_MS &&
        Math.hypot(tap.x - last.x, tap.y - last.y) < TAP_PX * 2
      last = { x: tap.x, y: tap.y, at: event.timeStamp }
      if (again) return
      tapped.current?.(
        view.x + (tap.x - size.width / 2) / view.scale,
        view.y + (tap.y - size.height / 2) / view.scale,
        view.scale,
      )
    }
    const onMenu = (event: MouseEvent) => {
      event.preventDefault()
      hold(local(event))
    }
    const onDouble = (event: MouseEvent) => {
      if (tapped.current) return
      const p = local(event)
      zoomAt(p.x, p.y, event.shiftKey ? 0.5 : 2)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    element.addEventListener('pointerdown', onDown)
    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerup', onUp)
    element.addEventListener('pointercancel', onUp)
    element.addEventListener('dblclick', onDouble)
    element.addEventListener('contextmenu', onMenu)
    return () => {
      window.clearTimeout(timer)
      element.removeEventListener('contextmenu', onMenu)
      element.removeEventListener('wheel', onWheel)
      element.removeEventListener('pointerdown', onDown)
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerup', onUp)
      element.removeEventListener('pointercancel', onUp)
      element.removeEventListener('dblclick', onDouble)
    }
  }, [element, meta, size, invalidate, stop, interactive])

  useFrame((state, delta) => {
    const { width, height } = state.size
    if (!width || !height) return
    if (!target.current || !current.current || (opening && !ready)) {
      target.current = fitView(meta, width, height)
      current.current = { ...target.current }
    }
    let shot = ''
    if (!ready) {
      landed.current = false
      started.current = null
    } else if (!landed.current) {
      started.current ??= state.clock.elapsedTime
      const t = state.clock.elapsedTime - started.current
      const fit = fitView(meta, width, height)
      if (opening && !reduced && capital && maw && t < DURATION) {
        target.current = openingView(fit, capital, maw, state.size, t)
        shot = openingShot(t)
      } else {
        target.current = capital ? startingView(capital, state.size) : fit
        landed.current = true
        follow.current = true
        if (opening) onLand()
      }
      current.current = { ...target.current }
    }
    const view = current.current
    const goal = target.current
    const camera = state.camera as THREE.OrthographicCamera
    if (
      camera.zoom === goal.scale &&
      camera.position.x === goal.x &&
      camera.position.y === -goal.y
    )
      return
    const k = reduced ? 1 : 1 - Math.exp(-Math.min(delta, 1 / 30) * 14)
    if (travel.current) {
      const { from, at } = travel.current
      const progress = (performance.now() - at) / 950
      Object.assign(view, passage(from, goal, size, progress))
      if (progress >= 1) travel.current = null
    } else Object.assign(view, between(view, goal, k))
    const settled =
      Math.abs(view.scale / goal.scale - 1) < 1e-4 &&
      Math.abs(view.x - goal.x) * view.scale < 0.1 &&
      Math.abs(view.y - goal.y) * view.scale < 0.1
    if (settled) {
      view.scale = goal.scale
      view.x = goal.x
      view.y = goal.y
    }
    camera.position.set(view.x, -view.y, EYE)
    camera.zoom = view.scale
    camera.updateProjectionMatrix()
    onView(view, shot)
    if (!settled) state.invalidate()
  }, -1)

  return opening && !reduced ? <Dive started={started} /> : null
}
