import type { Tuning } from '../../travel/tuning.ts'

export const travel: Tuning = {
  bridgeLimit: (portrait) => (portrait ? 0.831 : 0.605),
  landmark: () => '.glite-cafe',
}
