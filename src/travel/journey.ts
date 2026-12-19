import { projects } from '@/lib/projects'
import { followBall } from '../kit/memory'
import { projectPath } from '../kit/project-link'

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

const desk = '.hiring-brief, .hiring-file'
export function sceneTarget(id: string, crossing?: string) {
  if (id === 'yandex')
    return crossing === 'paper' ? desk : '.hiring-office figure'
  if (id === 'akts') return '.rug-preview'
  if (id === 'epam') return '.e-scan'
}

// Follow a real control, when present, as the destination opens.
export function landmark(root: HTMLElement, id: string) {
  const frame: Record<string, string> = {
    glite: '.glite-cafe',
    epam: root.dataset.flight === 'yarn' ? '.e-spool' : '.e-scan svg',
    sperasoft: '.spera-field',
    yandex: root.dataset.flight === 'mail' ? desk : '.hiring-cat',
    lumiprobe: '.lumi-moth',
    akts: '.mill-yarn',
  }
  const selector = frame[id]
  return selector ? root.querySelector(selector) : null
}

// Start with a framing estimate until any projected 3D target is ready.
export function arrivalShot(
  id: string,
  root: HTMLElement,
  target: Element | null,
) {
  if (target) {
    const rect = target.getBoundingClientRect()
    if (rect.width > 0 && rect.top < innerHeight && rect.bottom > 0) return rect
  }
  const portrait = innerHeight > innerWidth
  const targets: Record<string, [number, number]> = {
    akts: portrait ? [0.43, 0.4] : [0.28, 0.58],
    quantori: portrait ? [0.87, 0.43] : [0.87, 0.7],
    kontur: portrait ? [0.44, 0.42] : [0.79, 0.35],
    marketdata: portrait ? [0.33, 0.42] : [0.555, 0.55],
  }
  if (id === 'marketdata' && root.dataset.through === 'quantori') {
    targets.marketdata = portrait ? [0.73, 0.405] : [0.79, 0.472]
  }
  const [x, y] = targets[id] ?? (portrait ? [0.5, 0.39] : [0.66, 0.52])
  return new DOMRect(innerWidth * x, innerHeight * y)
}
