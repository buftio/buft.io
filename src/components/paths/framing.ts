// Keep a ferry shot inside the water even when the whole panorama is only
// a quarter of a portrait screen tall. Aim for the subject where possible.
export function frameShot(
  width: number,
  height: number,
  x: number,
  y: number,
  zoom: number,
  river?: Pick<DOMRect, 'top' | 'height'>,
) {
  const strip = river && river.height > 0 ? river : null
  const scale = strip ? Math.max(zoom, (height + 2) / strip.height) : zoom
  const shift = (p: number, screen: number, top = 0, length = screen) => {
    const pivot = p * screen
    const edge = pivot + (top - pivot) * scale
    return Math.max(
      screen - edge - length * scale,
      Math.min(-edge, screen / 2 - pivot),
    )
  }
  const dx = shift(x, width)
  const dy = shift(y, height, strip?.top, strip?.height)
  return { scale, dx, dy }
}

// Move the live object first, then let the browser carry the same shot
// while the next set is built. Snapshot transforms pivot at screen center.
export function splitShot(
  shot: ReturnType<typeof frameShot>,
  offsetX: number,
  offsetY: number,
) {
  const { scale, dx, dy } = shot
  const cut = 0.19
  const start = 1 + (scale - 1) * cut
  const carry = (1 - cut) / start
  return {
    first: { scale: start, dx: dx * cut, dy: dy * cut },
    rest: {
      scale: scale / start,
      dx: ((1 - scale) * offsetX + dx) * carry,
      dy: ((1 - scale) * offsetY + dy) * carry,
    },
  }
}

export const matchShots: Record<string, { target?: string; zoom: number }> = {
  yandex: { target: '.hiring-cat', zoom: 2.86 },
  akts: { target: '.rug-preview', zoom: 1.91 },
  sperasoft: { target: '.spera-planet', zoom: 2.51 },
  lumiprobe: { target: '.lumi-label:first-child', zoom: 3.36 },
  kontur: { zoom: 1.79 },
}

export const crossings: Record<string, string> = {
  'glite/akts': 'thread',
  'glite/sperasoft': 'dawn',
  'akts/sperasoft': 'thread',
  'marketdata/kontur': 'town',
  'yandex/marketdata': 'sky',
  'quantori/lumiprobe': 'glass',
  'epam/lumiprobe': 'lens',
  'akts/epam': 'thread',
  'glite/quantori': 'light',
  'quantori/yandex': 'sky',
  'yandex/akts': 'paper',
  'akts/marketdata': 'thread',
  'marketdata/epam': 'lens',
  'epam/sperasoft': 'dawn',
  'sperasoft/kontur': 'town',
  'kontur/lumiprobe': 'glass',
}
