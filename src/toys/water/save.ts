import { height, width, type Channels } from './channels.ts'

const key = 'buft.spring.v1'
const size = 80
const count = width * height

export function storeCuts({ cuts, arrival, surface }: Channels) {
  try {
    if (!cuts.some(Boolean)) {
      localStorage.removeItem(key)
      return true
    }
    const relief = new Uint8Array(size * size)
    for (let i = 0; i < count; i++) {
      const pool = Number.isFinite(arrival[i])
      if (cuts[i] === 0 && !pool) continue
      const x = Math.floor(((i % width) * size) / width)
      const y = Math.floor((Math.floor(i / width) * size) / height)
      const k = x + size * y
      relief[k] = Math.max(
        relief[k],
        pool
          ? Math.round(128 + 127 * surface[i * 3])
          : Math.round(cuts[i] * 0.48),
      )
    }
    localStorage.setItem(
      key,
      JSON.stringify({
        depth: btoa(String.fromCharCode(...cuts)),
        relief: btoa(String.fromCharCode(...relief)),
        flowing: arrival.some((t, i) => cuts[i] > 70 && Number.isFinite(t)),
        saved: Date.now(),
      }),
    )
    return true
  } catch {
    return false
  }
}

export function readCuts() {
  try {
    const record = JSON.parse(localStorage.getItem(key) || 'null')
    if (
      typeof record?.depth !== 'string' ||
      record.depth.length !== Math.ceil(count / 3) * 4
    )
      return null
    const raw = atob(record.depth)
    if (raw.length !== count) return null
    return Uint8Array.from(raw, (c) => c.charCodeAt(0))
  } catch {
    return null
  }
}
