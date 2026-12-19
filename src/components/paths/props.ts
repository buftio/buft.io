// Columns of the one transparent strip shared by the two microscopes.
export const props = [
  'visitor',
  'blink',
  'pig',
  'mill',
  'wool',
  'wheel',
  'wagon',
  'bead',
] as const
export type Prop = (typeof props)[number]
