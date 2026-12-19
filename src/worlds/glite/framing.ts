import { MathUtils } from 'three'

// The transparent previews contain just the diorama. Its sky, lighting
// and the rest of the page can stay in place when the model is ready.
export const cafePlate = { width: 8, height: 7 }

export function cafeFrame(w: number, h: number) {
  const landscape = h <= 500
  const portrait = w / h < 1.1 && !landscape
  const narrow = portrait && (h < 730 || w > 500)
  const zoom = Math.min(
    (w * (portrait ? 1 : landscape ? 0.575 : 0.686)) / 6.65,
    (h * (portrait ? (narrow ? 0.52 : 0.59) : landscape ? 0.736 : 0.87)) / 4.85,
  )
  const left = portrait ? 0 : (landscape ? -0.198 : -0.155) * w
  const lift = portrait
    ? w > 500
      ? 0.145
      : narrow
        ? 0.17
        : 0.14
    : landscape
      ? -0.068
      : -0.043 * MathUtils.smoothstep(w / h, 1.586, 1.79)
  return { zoom, left, top: h * lift }
}

export function framePreview(stage: HTMLElement | null) {
  if (!stage) return
  const resize = new ResizeObserver(([{ contentRect }]) => {
    const { width, height } = contentRect
    const { left, top, zoom } = cafeFrame(width, height)
    stage.style.setProperty('--still-width', zoom * cafePlate.width + 'px')
    stage.style.setProperty(
      '--still-center',
      `translate(${width / 2 - left}px, ${height / 2 - top}px)`,
    )
  })
  resize.observe(stage)
  return () => resize.disconnect()
}
