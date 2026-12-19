import type { Tuning } from '../../travel/tuning.ts'

export const travel: Tuning = {
  bridgeLimit: () => 0.747,
  arrival: (portrait, through) =>
    through === 'quantori'
      ? portrait
        ? [0.73, 0.405]
        : [0.79, 0.472]
      : portrait
        ? [0.33, 0.42]
        : [0.555, 0.55],
  aperture: [0, 0.37, 0.55, 1.67],
  beacon: true,
  // Match the port's beacon above the center of the miniature tower.
  lakeFocus: 1.16,
}
