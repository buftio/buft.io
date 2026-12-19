import type { Tuning } from '../../travel/tuning.ts'

export const travel: Tuning = {
  aim: () => [0.5, 0.5],
  sceneTarget: () => '.e-scan',
  landmark: (flight) => (flight === 'yarn' ? '.e-spool' : '.e-scan svg'),
  aperture: [-0.17, -0.21, 1, 1],
}
