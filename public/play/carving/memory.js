const key = 'buft.stone.v1'
const edge = 80

// Keep the depth field for the chisel and a tiny relief for the lake.
export function keepStone(c, complete) {
  const { W, H, cur, start, target, seed } = c
  const rows = []
  const relief = new Uint8Array(edge * edge)
  for (let y = 0; y < H; y++) {
    const row = new Uint8Array(W)
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      const cut = start[i] - cur[i]
      row[x] = Math.round((255 * cut) / (start[i] - target[i]))
      const k = Math.floor((y * edge) / H) * edge + Math.floor((x * edge) / W)
      relief[k] = Math.max(relief[k], Math.round(220 * cut))
    }
    rows.push(String.fromCharCode(...row))
  }
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        seed,
        complete,
        depth: btoa(rows.join('')),
        relief: btoa(String.fromCharCode(...relief)),
      }),
    )
  } catch {}
}

function readStone() {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

export function stoneRelief() {
  try {
    const pixels = atob(readStone()?.relief ?? '')
    return pixels.length === edge * edge
      ? Uint8Array.from(pixels, (c) => c.charCodeAt(0))
      : null
  } catch {
    return null
  }
}

export function resumeStone() {
  try {
    const saved = readStone()
    if (
      !Number.isSafeInteger(saved?.seed) ||
      saved.seed < 1 ||
      typeof saved.depth !== 'string' ||
      typeof saved.complete !== 'boolean'
    )
      return null
    const depth = atob(saved.depth)
    return { seed: saved.seed, complete: saved.complete, depth }
  } catch {
    return null
  }
}

export function restoreCuts(c, saved) {
  if (saved?.depth.length !== c.n) return
  c.removed = 0
  for (let i = 0; i < c.n; i++) {
    const cut = (c.start[i] - c.target[i]) * (saved.depth.charCodeAt(i) / 255)
    c.cur[i] = c.start[i] - cut
    if (c.zone[i]) c.removed += cut
  }
}

export function forgetStone() {
  try {
    localStorage.removeItem(key)
  } catch {}
}
