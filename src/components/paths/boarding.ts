export const coverMs = 150
export const openingMs = 373

export type Voyage = {
  readonly progress: number
  ready(reveal: () => void): void
  stop(): void
}

type Launch = (
  link: HTMLAnchorElement,
  swap: () => void,
  finish: () => void,
) => Voyage | undefined

// Keep the optional Three.js set out of the reading and index bundles.
const boats = new WeakMap<Element, Launch>()

export function moor(bank: HTMLElement, launch: Launch) {
  boats.set(bank, launch)
  return () => boats.delete(bank)
}

export function embark(
  link: HTMLAnchorElement,
  swap: () => void,
  finish: () => void,
) {
  const wharf = link.closest('.river[data-live]')
  return wharf ? boats.get(wharf)?.(link, swap, finish) : undefined
}
