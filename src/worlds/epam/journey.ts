import type { Land } from './lands/registry'
import type { View } from './slide-data'

export const SWEEP = 0.94
export const CASTLE = SWEEP + 1.05
export const CROSS = CASTLE + 0.94
const MAW = CROSS + 1.14
const RETURN = MAW + 0.92
export const DURATION = RETURN + 1.09

export function openingShot(t: number) {
  if (t >= CASTLE - 0.38 && t < CROSS + 0.04) return 'castle'
  if (t >= MAW - 0.34 && t < RETURN + 0.04) return 'blight'
  return ''
}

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

export function startingView(
  castle: { x: number; y: number },
  { width, height }: Size,
): View {
  return {
    x: castle.x,
    y: castle.y + 350,
    scale: Math.min(width / 10800, height / 10300, 0.11),
  }
}

export function frontierView(
  capital: { x: number; y: number },
  maw: View,
  { width, height }: Size,
): View {
  const cy = maw.y - (height * 0.064) / maw.scale
  return {
    x: (capital.x + maw.x) / 2,
    y: (capital.y + cy) / 2,
    scale: Math.min(width / 27000, height / 30600),
  }
}

export function blightView(outline: [number, number][], size: Size): View {
  const xs = outline.map(([x]) => x)
  const ys = outline.map(([, y]) => y)
  const left = Math.min(...xs),
    right = Math.max(...xs)
  const top = Math.min(...ys),
    bottom = Math.max(...ys)
  const scale = Math.min(
    (size.width * 0.74) / (right - left),
    (size.height * 0.59) / (bottom - top),
    0.18,
  )
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2 + (size.height * 0.064) / scale,
    scale,
  }
}

export function openingView(
  fit: View,
  capital: { x: number; y: number },
  blight: View,
  size: Size,
  seconds: number,
) {
  if (seconds <= SWEEP) return { ...fit }
  const start = startingView(capital, size)
  const close = capitalView(capital, size)
  if (seconds >= DURATION) return start
  const drift = Math.min(1, (seconds - SWEEP) / (CROSS - SWEEP))
  const castle = {
    ...close,
    x: close.x + 260 * (drift - 0.5),
    scale: close.scale * (0.91 + 0.09 * drift),
  }
  if (seconds < CROSS)
    return between(
      fit,
      castle,
      ease(Math.min(1, (seconds - SWEEP) / (CASTLE - SWEEP))),
    )
  if (seconds < MAW)
    return passage(castle, blight, size, (seconds - CROSS) / (MAW - CROSS))
  const pulse = Math.min(1, (seconds - MAW) / (RETURN - MAW))
  const maw = { ...blight, scale: blight.scale * (1 + 0.085 * ease(pulse)) }
  return passage(
    maw,
    start,
    size,
    Math.max(0, (seconds - RETURN) / (DURATION - RETURN)),
  )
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
