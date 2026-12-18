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
