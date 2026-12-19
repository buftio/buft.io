export type SlideMeta = {
  width: number
  height: number
  tile: number
  zmax: number
  fmt: string
  mpp: number
  capZ: number
  deep: [number, number, number, number][]
  blank: string[]
  files: number
  bytes: number
  tumors: [number, number][][]
  source: string
}

const version = 'tumor_091/v3'
export const SLIDE_URL = '/slides/' + version
const detail = 'https://slides.buft.io/' + version
const overview = 3
export const GLASS = '#dedae0'
export const EYE = 100_000

let slide: Promise<SlideMeta> | undefined

export function loadSlide(): Promise<SlideMeta> {
  return (slide ??= fetch(`${SLIDE_URL}/slide.json`)
    .then((response) => {
      if (!response.ok) throw new Error(`slide.json ${response.status}`)
      return response.json()
    })
    .catch((error) => {
      slide = undefined
      throw error
    }))
}

export const tileUrl = (meta: SlideMeta, z: number, x: number, y: number) =>
  `${z <= overview ? SLIDE_URL : detail}/${z}/${x}_${y}.${meta.fmt}`

const blanks = new WeakMap<SlideMeta, Set<string>>()

export function tileExists(meta: SlideMeta, z: number, x: number, y: number) {
  let blank = blanks.get(meta)
  if (!blank) blanks.set(meta, (blank = new Set(meta.blank)))
  if (blank.has(`${z}/${x}_${y}`)) return false
  if (z <= meta.capZ) return true
  const size = 2 ** (meta.zmax - z) * meta.tile
  const [x0, y0] = [x * size, y * size]
  return meta.deep.some(
    ([left, top, right, bottom]) =>
      x0 + size >= left && x0 <= right && y0 + size >= top && y0 <= bottom,
  )
}

export type View = { x: number; y: number; scale: number }

export function fitView(meta: SlideMeta, width: number, height: number): View {
  const scale = Math.min(width / meta.width, height / meta.height) * 0.92
  return { x: meta.width / 2, y: meta.height / 2, scale }
}

export function tileLevel(meta: SlideMeta, scale: number, dpr: number) {
  const level = Math.max(0, Math.floor(Math.log2(1 / (scale * dpr * 0.9))))
  return Math.max(0, meta.zmax - level)
}

export const TERRAIN_LEVEL = 2
export const TILE_BATCH = 16
const preview = new Map<string, Promise<Blob>>()

async function download(url: string, signal?: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(String(response.status))
  return response.blob()
}

function warmTile(url: string) {
  const existing = preview.get(url)
  if (existing) return existing
  const image = download(url)
  preview.set(url, image)
  image.catch(() => {
    if (preview.get(url) === image) preview.delete(url)
  })
  return image
}

export function warmLens(
  meta: SlideMeta,
  aperture: number,
  pixelRatio: number,
  tentative = false,
) {
  const size = Math.round(aperture)
  if (!(size > 0)) return
  const dpr = Math.min(2, Math.max(1, pixelRatio))
  const z = tileLevel(meta, fitView(meta, size, size).scale, dpr)
  const span = meta.tile * 2 ** (meta.zmax - z)
  const cols = Math.ceil(meta.width / span)
  const rows = Math.ceil(meta.height / span)
  // One overview tile fills the entire glass. Keep the full desktop grid
  // off the wire until a visitor commits to the trip.
  if (z >= TERRAIN_LEVEL) {
    warmTile(tileUrl(meta, 0, 0, 0))
    if (tentative) return
  }
  if (cols * rows > TILE_BATCH) return
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      if (!tileExists(meta, z, x, y)) continue
      warmTile(tileUrl(meta, z, x, y))
    }
}

// A successful response can still be an unreadable image. The worker
// decodes the grid as a whole, so its retry needs a fresh grid.
export function forgetPreview(url?: string) {
  if (url) preview.delete(url)
  else preview.clear()
}

export function loadTile(url: string, signal: AbortSignal) {
  // Only nine immutable blobs (about 420 KiB) are shared by the lens and
  // the terrain worker. Each consumer decodes with its own orientation.
  if (url.startsWith(`${SLIDE_URL}/${TERRAIN_LEVEL}/`)) return warmTile(url)
  const image = preview.get(url)
  if (!image) return download(url, signal)
  preview.delete(url)
  return image
}

export const minScale = (meta: SlideMeta, width: number, height: number) =>
  fitView(meta, width, height).scale * 0.6

export const MAX_SCALE = 2

export const mb = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`

const NICE = [1, 2, 5]

export function scaleBar(mpp: number, scale: number, targetPx = 110) {
  const micronsPerPx = mpp / scale
  const raw = micronsPerPx * targetPx
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = NICE.map((n) => n * power).findLast((n) => n <= raw) ?? power
  const px = step / micronsPerPx
  const label = step >= 1000 ? `${step / 1000} mm` : `${step} µm`
  return { px, label }
}
