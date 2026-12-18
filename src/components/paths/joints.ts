export const parts = ['pier', 'west', 'east', 'roof', 'front', 'sign'] as const
export type Part = (typeof parts)[number]

export function ease(t: number) {
  t = Math.min(1, Math.max(0, t))
  return t * t * (3 - 2 * t)
}
