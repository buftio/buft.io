import type { Tuning } from '../../travel/tuning.ts'

export const travel: Tuning = {
  matchShot: { target: '.rug-preview', zoom: 1.91 },
  sceneTarget: () => '.rug-preview',
  landmark: () => '.mill-yarn',
  arrival: (portrait) => (portrait ? [0.43, 0.4] : [0.28, 0.58]),
  aperture: [0, 0, 1.37, 0.83],
}
