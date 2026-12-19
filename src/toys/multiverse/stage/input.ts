import * as T from 'three'
import type { Run } from '../run'

export function input(run: Run, canvas: HTMLCanvasElement, camera: T.Camera) {
  const ray = new T.Raycaster()
  const plane = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const pos = new T.Vector3()
  const points = new Map<number, T.Vector2>()
  let moved = false
  let travelled = 0
  const on = () => run.view.mode === 'play' && !run.view.panel && !run.view.beat
  const down = (e: PointerEvent) => {
    if (!on()) return
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
    moved = e.button !== 0 || points.size > 1
    travelled = 0
  }
  const move = (e: PointerEvent) => {
    const a = points.get(e.pointerId)
    if (!a || !on()) return
    const b = [...points.values()].find((v) => v !== a)
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y
    travelled += Math.hypot(dx, dy)
    if (travelled > 7) moved = true
    if (b) {
      const old = a.distanceTo(b)
      a.set(e.clientX, e.clientY)
      run.hero.zoom(Math.log(Math.max(1, old) / Math.max(1, a.distanceTo(b))))
    } else {
      if (moved) run.hero.turn(-dx * 0.006, dy * 0.0045)
      a.set(e.clientX, e.clientY)
    }
  }
  const release = (e: PointerEvent) => {
    if (
      !points.delete(e.pointerId) ||
      moved ||
      e.type === 'pointercancel' ||
      !on()
    )
      return
    const r = canvas.getBoundingClientRect()
    const ndc = new T.Vector2(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      1 - ((e.clientY - r.top) / r.height) * 2,
    )
    ray.setFromCamera(ndc, camera)
    let distance = Infinity,
      hit = ''
    const sphere = new T.Sphere()
    for (const spot of run.area.spots) {
      if (spot.hidden) continue
      sphere.center.set(spot.at[0], spot.height * 0.48, spot.at[1])
      sphere.radius = Math.max(0.44, spot.radius, spot.height * 0.45)
      if (ray.ray.intersectSphere(sphere, pos)) {
        const d = ray.ray.origin.distanceTo(pos)
        if (d < distance) {
          distance = d
          hit = spot.id
        }
      }
    }
    if (hit) run.seek(hit)
    else if (ray.ray.intersectPlane(plane, pos)) {
      const [w, d] = run.area.bounds
      run.hero.go([
        T.MathUtils.clamp(pos.x, -w, w),
        T.MathUtils.clamp(pos.z, -d, d),
      ])
    }
  }
  const wheel = (e: WheelEvent) => {
    if (!on()) return
    e.preventDefault()
    run.hero.zoom(T.MathUtils.clamp(e.deltaY * 0.00135, -0.2, 0.2))
  }
  const menu = (e: MouseEvent) => e.preventDefault()
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', release)
  canvas.addEventListener('contextmenu', menu)
  canvas.addEventListener('wheel', wheel, { passive: false })
  return () => {
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', release)
    canvas.removeEventListener('pointercancel', release)
    canvas.removeEventListener('contextmenu', menu)
    canvas.removeEventListener('wheel', wheel)
  }
}
