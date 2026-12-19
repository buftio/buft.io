import type { Tuning } from '../../travel/tuning.ts'

const desk = '.hiring-brief, .hiring-file'

export const travel: Tuning = {
  matchShot: { target: '.hiring-cat', zoom: 2.86 },
  sceneTarget: (crossing) =>
    crossing === 'paper' ? desk : '.hiring-office figure',
  landmark: (flight) => (flight === 'mail' ? desk : '.hiring-cat'),
  aperture: [0, 0.16, 0.74, 1.22],
}
