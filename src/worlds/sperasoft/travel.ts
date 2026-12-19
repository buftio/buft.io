import type { Tuning } from '../../travel/tuning.ts'

export const travel: Tuning = {
  aim: (mobile) => [0.55, mobile ? 0.7 : 0.62],
  matchShot: { target: '.spera-planet', zoom: 2.51, mobileZoom: 2.98 },
  passZoom: 1.62,
  landmark: () => '.spera-field',
}
