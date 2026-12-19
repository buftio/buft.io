import { workshopKey, type Carpet } from '../marketdata/design.ts'
import { readWorkshop } from '../marketdata/workshop-save.ts'

// The weaver sets aside a sample for the children as soon as the order is
// placed. This doesn't move the full-size rug ahead of the truck or the loom.
let sample: Carpet | undefined

export function keepSwatch(carpet: Carpet) {
  if (typeof window === 'undefined') return
  sample = carpet
  window.dispatchEvent(new Event('buft:order'))
}

export function swatch(id?: string) {
  let newest = sample
  try {
    const { carpets, queue } = readWorkshop(localStorage.getItem(workshopKey))
    for (const group of [carpets, queue])
      for (const rug of group) {
        if (id && rug.id === id) return rug.design
        if (!newest || rug.createdAt > newest.createdAt) newest = rug
      }
  } catch {}
  return newest?.design ?? null
}
