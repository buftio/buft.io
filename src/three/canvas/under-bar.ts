// Frosting a live scene makes the compositor blur it again on every frame.
// The project bar frosts only the page; while a canvas sits under it, the
// dialog gets data-over-scene and the bar uses a denser tint instead.
const canvases = new Set<Element>()
let observer: IntersectionObserver | null = null

export function sitUnderBar(canvas: Element) {
  canvases.add(canvas)
  observer?.observe(canvas)
  return () => {
    canvases.delete(canvas)
    observer?.unobserve(canvas)
  }
}

export function watchBar(dialog: HTMLElement, bar: HTMLElement) {
  const covered = new Set<Element>()
  const band = new ResizeObserver(() => {
    observer?.disconnect()
    covered.clear()
    const below = Math.max(0, dialog.clientHeight - bar.offsetHeight)
    observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting) covered.add(target)
          else covered.delete(target)
        dialog.toggleAttribute('data-over-scene', covered.size > 0)
      },
      { root: dialog, rootMargin: `0px 0px -${below}px 0px` },
    )
    for (const canvas of canvases) observer.observe(canvas)
  })
  band.observe(dialog)
  band.observe(bar)
  return () => {
    band.disconnect()
    observer?.disconnect()
    observer = null
  }
}
