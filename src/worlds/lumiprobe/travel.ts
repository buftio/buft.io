import type { Tuning } from '../../travel/tuning.ts'

export const travel: Tuning = {
  aim: (mobile) => (mobile ? [0.82, 0.13] : [0.77, 0.19]),
  aimLift: 0.27,
  matchShot: { target: '.lumi-label:first-child', zoom: 3.36 },
  landmark: () => '.lumi-moth',
  aperture: [0, 0.35, 1, 1.6],
}
