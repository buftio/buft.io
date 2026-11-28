// The figure hidden in the block, as a relief height field.
// Heights: 0 = deepest niche floor, FRAME = untouched face around the niche.

export const FRAME = 0.9

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const dome = (dx, dy, rx, ry) => {
  const q = (dx / rx) ** 2 + (dy / ry) ** 2
  return q < 1 ? Math.sqrt(1 - q) : -1
}

const roundedBox = (px, py, hx, hy, r) => {
  const qx = Math.abs(px) - hx + r
  const qy = Math.abs(py) - hy + r
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
}

const slab = (d, base, bevel) => (d < 0 ? base * smooth(0, bevel, -d) + base * 0.15 : -1)

// x in [-0.5, 0.5] across the figure box, y in [0, 1] top to bottom.
// Returns { h, zone } where zone marks the arched niche the player is meant to clear.
export function shrineAt(x, y) {
  const archTop = 0.06
  const archR = 0.36
  const archCy = archTop + archR
  const inArch =
    y > archTop && y < 0.985 && Math.abs(x) < archR &&
    (y > archCy || Math.hypot(x, y - archCy) < archR)
  if (!inArch) return { h: FRAME, zone: false }

  let h = 0.05 + 0.05 * smooth(0.1, 0.9, y) + 0.04 * Math.abs(x)

  const halo = Math.hypot(x, y - 0.33)
  if (halo < 0.175) h = Math.max(h, halo > 0.15 ? 0.34 : 0.26 - halo * 0.3)

  const roofY = 0.135 - 0.05 * (x * x) / 0.1
  const eave = Math.abs(x) > 0.27 ? (Math.abs(x) - 0.27) * 0.6 : 0
  if (Math.abs(x) < 0.33 && y > roofY - eave && y < roofY - eave + 0.045) {
    h = Math.max(h, 0.62 - 0.08 * smooth(0, 0.045, y - roofY + eave))
  }
  for (const px of [-0.29, 0.29]) {
    const d = roundedBox(x - px, y - 0.55, 0.022, 0.39, 0.01)
    if (d < 0) h = Math.max(h, 0.44 + 0.08 * Math.sqrt(Math.min(1, -d / 0.022)))
  }

  const base = slab(roundedBox(x, y - 0.9, 0.25, 0.055, 0.02), 0.5, 0.025)
  h = Math.max(h, base)
  for (let i = -2; i <= 2; i++) {
    const p = dome(x - i * 0.085, y - 0.835, 0.05, 0.035)
    if (p > 0 && y < 0.845) h = Math.max(h, 0.5 + 0.12 * p)
  }

  const lap = dome(x, y - 0.775, 0.2, 0.06)
  if (lap > 0) h = Math.max(h, 0.55 + 0.17 * lap)

  const body = dome(x, y - 0.66, 0.15 - 0.05 * smooth(0.8, 0.45, y), 0.2)
  if (body > 0 && y > 0.5) h = Math.max(h, 0.55 + 0.25 * body)

  const hands = dome(x, y - 0.63, 0.04, 0.06)
  if (hands > 0) h = Math.max(h, 0.78 + 0.08 * hands - (Math.abs(x) < 0.004 ? 0.03 : 0))

  const neck = dome(x, y - 0.465, 0.045, 0.04)
  if (neck > 0) h = Math.max(h, 0.62 + 0.1 * neck)

  const head = dome(x, y - 0.37, 0.085, 0.1)
  if (head > 0) {
    let hh = 0.62 + 0.26 * head
    for (const ex of [-0.035, 0.035]) {
      const ey = y - 0.385 + 6 * (x - ex) ** 2
      if (Math.abs(x - ex) < 0.022 && Math.abs(ey) < 0.005) hh -= 0.035
    }
    if (Math.abs(x) < 0.025 && Math.abs(y - 0.43 + 8 * x * x - 0.0) < 0.004) hh -= 0.02
    h = Math.max(h, hh)
  }
  const knot = dome(x, y - 0.26, 0.032, 0.028)
  if (knot > 0) h = Math.max(h, 0.7 + 0.12 * knot)

  return { h, zone: true }
}

// Places the figure box in a W×H grid: as large as fits with some margin.
export function layoutFigure(W, H) {
  const size = Math.min(H * 0.86, (W * 0.92) / 0.74)
  return { size, left: W / 2 - size / 2, top: (H - size) * 0.42 }
}
