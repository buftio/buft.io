import { projects } from '@/lib/projects'
import { followBall } from '../kit/memory'
import { projectPath } from '../kit/project-link'
import type { Tuning } from './tuning'

// The project strip switches chapters in place. Following someone into a
// neighboring scene is a real trip, so Back can take the reader to that spot.
export function changePlace(
  index: number,
  anchor: string,
  door?: HTMLAnchorElement,
) {
  const { dialog, hops = 0, via } = history.state ?? {}
  const href = projectPath(index) + anchor
  if (!door) {
    history.replaceState({ dialog, hops }, '', href)
    return
  }
  const page = door.closest('dialog')
  const source = projects.find((p) => p.slug === page?.dataset.project)
  if (anchor === '#pitch' && (source?.id === 'glite' || source?.id === 'akts'))
    followBall()
  history.replaceState({ dialog, hops, via, returnTop: page?.scrollTop }, '')
  history.pushState({ dialog, hops: hops + 1, via: source?.id }, '', href)
}

export function placeReader(page: HTMLElement) {
  const { returnTop, via } = history.state ?? {}
  if (Number.isFinite(returnTop)) {
    page.scrollTo({ top: returnTop, behavior: 'instant' })
    return
  }
  const wanted =
    location.hash === '#pitch'
      ? '.spera-pitch-zone'
      : via && projects.some((p) => p.id === via)
        ? `[data-arrival~="${via}"]`
        : null
  const spot = wanted && page.querySelector(wanted)
  if (!spot) return
  const box = spot.getBoundingClientRect()
  const inset = page.querySelector('.project-window-bar')?.clientHeight ?? 0
  page.scrollTo({
    top:
      page.scrollTop +
      box.top +
      box.height / 2 -
      (page.clientHeight + inset) / 2,
    behavior: 'instant',
  })
}

// Follow a real control, when present, as the destination opens.
export function landmark(root: HTMLElement, world?: Tuning) {
  const selector = world?.landmark?.(root.dataset.flight)
  return selector ? root.querySelector(selector) : null
}

// Start with a framing estimate until any projected 3D target is ready.
export function arrivalShot(
  world: Tuning | undefined,
  root: HTMLElement,
  target: Element | null,
) {
  if (target) {
    const rect = target.getBoundingClientRect()
    if (rect.width > 0 && rect.top < innerHeight && rect.bottom > 0) return rect
  }
  const portrait = innerHeight > innerWidth
  const [x, y] =
    world?.arrival?.(portrait, root.dataset.through) ??
    (portrait ? [0.5, 0.39] : [0.66, 0.52])
  return new DOMRect(innerWidth * x, innerHeight * y)
}
