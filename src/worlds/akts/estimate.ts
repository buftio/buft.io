import type { RugDesign } from '../../components/marketdata/design'

export function workshopCosts(design: RugDesign) {
  const stitches = design.pixels.filter((p) => p !== 0).length
  const yarns = new Set(design.pixels).size
  const yarnCents = 2400 + stitches * 16
  const yarn = yarnCents / 100
  const weaving = 12 + yarns * 3
  const freight = 8
  const total = (yarnCents + 100 * (weaving + freight)) / 100
  return { stitches, yarns, yarn, weaving, freight, total }
}
