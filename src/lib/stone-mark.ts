const edge = 80

export type StoneMark = {
  relief: Uint8Array
  spring: boolean
  free: boolean
  flowing: boolean
  saved: number
}

type Saved = { relief?: unknown; flowing?: unknown; saved?: unknown }

function read(key: string): Saved | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function engraving(
  data: Saved | null,
  spring: boolean,
  free = false,
): StoneMark | null {
  try {
    if (
      typeof data?.relief !== 'string' ||
      data.relief.length > edge * edge * 2
    )
      return null
    const raw = atob(data.relief)
    if (raw.length !== edge * edge) return null
    return {
      relief: Uint8Array.from(raw, (c) => c.charCodeAt(0)),
      spring,
      free,
      flowing: spring && data.flowing === true,
      saved: Number(data.saved) || 0,
    }
  } catch {
    return null
  }
}

const savedAt = (data: { saved?: unknown } | null) =>
  typeof data?.saved === 'number' || typeof data?.saved === 'string'
    ? Number(data.saved) || 0
    : 0

export function stoneMark() {
  let latest = engraving(read('buft.stone.v1'), false)
  for (const name of ['buft.spring.v1', 'buft.carving.v1']) {
    const data = read(name)
    if (savedAt(data) > (latest?.saved ?? 0)) {
      const mark = engraving(
        data,
        name === 'buft.spring.v1',
        name === 'buft.carving.v1',
      )
      if (mark) latest = mark
    }
  }
  return latest
}
