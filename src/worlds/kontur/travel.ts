import type { Tuning } from '../../travel/tuning.ts'

export const travel: Tuning = {
  aim: (mobile) => (mobile ? [0.5, 0.34] : [0.52, 0.57]),
  matchShot: { zoom: 1.79 },
  arrival: (portrait) => (portrait ? [0.44, 0.42] : [0.79, 0.35]),
  aperture: [0, 0, 1.36, 0.91],
}
