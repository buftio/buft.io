import { CatmullRomCurve3, Vector3 } from 'three'

export const GROUND_SINE = 30 / Math.hypot(30, 44)
export type GroundPoint = [number, number, number]
export function journeyLayout(width: number, height: number, narrow: boolean) {
  const point = (x: number, y: number, elevation = 0): GroundPoint => [
    (x - 0.5) * width,
    elevation,
    ((y - 0.5) * height) / GROUND_SINE,
  ]
  const curve = (points: [number, number][]) =>
    new CatmullRomCurve3(
      points.map(([x, y]) => new Vector3(...point(x, y, 0.02))),
    )
  const aspect = width / Math.max(height, 1)
  const millY = narrow ? 0.5 * aspect : 0.175
  return {
    mill: point(narrow ? 0.45 : 0.23, millY),
    storage: point(narrow ? 0.49 : 0.77, narrow ? 0.555 : 0.47),
    shop: point(narrow ? 0.32 : 0.25, narrow ? 0.719 : 0.725),
    owner: point(narrow ? 0.67 : 0.75, 0.95),
    sheet: point(0.22, narrow ? 0.473 : 0.46, 0.65),
    roads: {
      truck: curve(
        narrow
          ? [
              [0.629, millY + 0.091 * aspect],
              [0.86, millY + 0.14 * aspect],
              [0.934, millY + 0.257 * aspect],
              [0.937, 0.27],
              [0.935, 0.395],
              [0.91, 0.47],
              [0.925, 0.555],
              [0.842, 0.555 + 0.115 * aspect],
              [0.62, 0.555 + 0.086 * aspect],
            ]
          : [
              [0.318, 0.209],
              [0.48, 0.31],
              [0.53, 0.41],
              [0.56, 0.497],
              [0.659, 0.52],
              [0.76, 0.501],
            ],
      ),
      flight: curve(
        narrow
          ? [
              [0.49, 0.573],
              [0.84, 0.624],
              [0.25, 0.673],
              [0.33, 0.74],
            ]
          : [
              [0.77, 0.505],
              [0.63, 0.56],
              [0.39, 0.55],
              [0.27, 0.76],
            ],
      ),
      home: curve(
        narrow
          ? [
              [0.35, 0.719 + 0.093 * aspect],
              [0.76, 0.78],
              [0.91, 0.88],
              [0.67, 0.94],
            ]
          : [
              [0.3, 0.756],
              [0.45, 0.82],
              [0.62, 0.88],
              [0.75, 0.925],
            ],
      ),
    },
  }
}
export type JourneyLayout = ReturnType<typeof journeyLayout>
