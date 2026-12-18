// Keep the props and their renderer out of the garden and the reading view.
export type Prop =
  | 'cat'
  | 'mail'
  | 'pig'
  | 'boat'
  | 'telescope'
  | 'moth'
  | 'beacon'
  | 'lens'
  | 'cart'
  | 'yarn'
  | 'rug'
  | 'cake'
  | 'fruit'
  | 'train'
  | 'bags'

export type Flight = {
  readonly prop: Prop
  readonly progress: number
  readonly lead: number
  readonly revealAt: number
  readonly descent: number
  aim(x: number, y: number): void
  land(box: DOMRect, target: Element | null): void
  stop(): void
}

let company: typeof import('./stage') | undefined

// The tour can reveal a new exit long after the first room was drawn.
const links = new Set<HTMLAnchorElement>()
let observer: IntersectionObserver | undefined
export function registerFlight(link: HTMLAnchorElement) {
  links.add(link)
  observer?.observe(link)
  return () => {
    links.delete(link)
    observer?.unobserve(link)
  }
}

export function prepareFlight(root: HTMLElement | null) {
  let cancelled = false
  let stop: (() => void) | undefined
  void import('./stage')
    .then((stage) => {
      company = stage
      if (!root || cancelled) return
      const active = stage.prepare(root)
      observer = active.observer
      for (const link of links) observer.observe(link)
      stop = () => {
        observer = undefined
        active.stop()
      }
    })
    .catch(() => {})
  return () => {
    cancelled = true
    stop?.()
  }
}

export function follow(link: HTMLAnchorElement) {
  const prop = link.dataset.carry as Prop | undefined
  const screen = link
    .closest('dialog')
    ?.querySelector<HTMLElement>(':scope > .crossing')
  if (!company || !prop || !screen) return
  const subject = link.querySelector('.q-wings, .e-spool')
  const box = (subject ?? link).getBoundingClientRect()
  if (!box.width || box.bottom < 0 || box.top > innerHeight) return
  return company.start(screen, prop, box)
}
