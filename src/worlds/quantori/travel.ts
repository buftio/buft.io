import type { Tuning } from '../../travel/tuning.ts'

export const travel: Tuning = {
  bridgeLimit: () => 0.31,
  arrival: (portrait) => (portrait ? [0.87, 0.43] : [0.87, 0.7]),
  aperture: [0, 0.084, 1, 1],
}
