import type { Land } from './lands/registry'
import type { View } from './slide-data'

export const SWEEP = 1.35
const ARRIVE = SWEEP + 1.48
const DEPART = ARRIVE + 1.15
export const DURATION = DEPART + 1.35

const ease = (t: number) => t * t * (3 - 2 * t)

// Interpolate the projected position too, so a steep zoom keeps its subject in frame.
export function between(a: View, b: View, t: number): View {
  if (t <= 0) return { ...a }
  if (t >= 1) return { ...b }
  const scale = a.scale * (b.scale / a.scale) ** t
  const k =
    Math.abs(a.scale - b.scale) < 1e-9
      ? t
      : (1 - a.scale / scale) / (1 - a.scale / b.scale)
  return { scale, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }
}

type Size = { width: number; height: number }

export function capitalView(
  castle: { x: number; y: number },
  { width, height }: Size,
): View {
  const scale = Math.min(width / 4500, height / 6600, 0.215)
  return {
    x: castle.x - 140,
    y: castle.y - 640 + (height * 0.035) / scale,
    scale,
  }
}

export function openingView(fit: View, close: View, seconds: number) {
  if (seconds <= SWEEP || seconds >= DURATION) return { ...fit }
  const enter = Math.min(1, (seconds - SWEEP) / (ARRIVE - SWEEP))
  const leave = Math.max(0, (seconds - DEPART) / (DURATION - DEPART))
  const drift = (seconds - SWEEP) / (DURATION - SWEEP)
  const focus = {
    ...close,
    x: close.x + 380 * (drift - 0.5),
    scale: close.scale * (0.94 + 0.12 * drift),
  }
  return between(fit, focus, ease(enter) * (1 - ease(leave)))
}

// Frame the action within sites whose simulation radius includes long travel routes.
const framing: Record<string, [radius: number, dx: number, dy: number]> = {
  'sky-serpent': [1160, 90, 0],
  'cloud-sea': [1080, -370, 420],
  'north-atolls': [990, 280, -170],
  'red-aqueduct': [1360, 0, 0],
  academy: [1680, -100, -650],
}

export function landmarkView(place: Land, { width, height }: Size): View {
  if (place.id === 'villagers') return { x: place.x, y: place.y, scale: 1.15 }
  const [radius, dx, dy] = framing[place.id] ?? [place.radius, 0, 0]
  const vertical = place.id === 'academy' ? 0.325 : 0.43
  const scale = Math.min(
    0.48,
    Math.min(width * 0.52, height * vertical) / radius,
  )
  return {
    x: place.x + dx,
    y: place.y + dy + (0.035 * height) / scale,
    scale,
  }
}

// A circular arc in (distance, field of view) pulls up between distant sites.
export function passage(a: View, b: View, size: Size, progress: number): View {
  if (progress <= 0) return { ...a }
  if (progress >= 1) return { ...b }
  const t = ease(progress)
  const span = Math.min(size.width, size.height)
  const w = span / a.scale
  const end = span / b.scale
  const distance = Math.hypot(a.x - b.x, a.y - b.y)
  if (distance < Math.max(w, end) * 0.35) return between(a, b, t)
  const center = (distance * distance + end * end - w * w) / (2 * distance)
  const r = Math.hypot(w, center)
  const angle =
    (1 - t) * Math.asinh(-center / w) +
    t * Math.asinh((distance - center) / end)
  const k = (center + r * Math.tanh(angle)) / distance
  return {
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
    scale: (span * Math.cosh(angle)) / r,
  }
}
