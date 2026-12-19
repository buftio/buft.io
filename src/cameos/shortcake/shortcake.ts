import { ivory, jam, Miniature } from '../../three/clay/sculpture'

const pine = '#276569'

export function shortcake() {
  const m = new Miniature()
  m.disc('#efad66', [0, 0.073, 0], 0.292, 0.085)
  m.disc(jam, [0, 0.151, 0], 0.295, 0.077)
  m.disc('#ffd294', [0, 0.226, 0], 0.293, 0.075)
  m.disc(ivory, [0, 0.277, 0], 0.302, 0.059)
  m.rim(ivory, [0, 0.277, 0], 0.287, 0.027)
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7
    const x = Math.sin(a),
      z = Math.cos(a)
    m.oval(
      ivory,
      [x * 0.253, 0.312, z * 0.253],
      [0.064, i % 2 ? 0.06 : 0.046, 0.064],
    )
    if (i % 2 === 0)
      m.oval(
        '#ff9580',
        [x * 0.284, 0.151, z * 0.284],
        [0.042, 0.035, 0.023],
        0,
        a,
      )
  }
  for (const [x, z] of [
    [-0.095, 0.042],
    [0.092, 0.061],
  ]) {
    m.oval('#eb3049', [x, 0.396, z], [0.097, 0.124, 0.09], x * 2)
    m.oval(ivory, [x + 0.02, 0.445, z + 0.079], [0.019, 0.022, 0.012])
    m.oval(pine, [x + 0.012, 0.508, z], [0.095, 0.021, 0.047], 0.34, x * 5)
    m.oval('#6fab60', [x - 0.021, 0.508, z], [0.07, 0.02, 0.053], -0.42)
  }
  return m.finish()
}
