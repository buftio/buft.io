import { brass } from '../../three/clay/finishes'
import { painted, light } from '../../three/clay/painted'
export const amber = light('#ffba66')
export const lamp = light('#fff0c4', {
  color: '#ff9139',
  radius: 0.49,
  strength: 0.68,
})
export const red = light('#ff735d', {
  color: '#ff3f34',
  radius: 0.28,
  strength: 0.61,
})
export const iron = '#27344e'
export const paint = '#fff0ce'
export const rail = 1.939
export const deck = -0.117
export function freighter(p: number) {
  const model = painted()
  const { soft, box, drum, oval, slab, tire } = model
  const teal = '#1e5470'
  const marine = '#408394'
  soft(p, -0.303, 2.01, 0.752, 0.314, 1.532, teal)
  soft(p, -0.235, 2.01, 0.761, 0.053, 1.55, '#d76145')
  slab(p, deck - 0.025, 2.01, 0.761, 0.05, 1.56, '#d9a475')
  for (let i = 0; i < 10; i++)
    box(p, deck + 0.001, 1.285 + 0.149 * i, 0.68, 0.004, 0.014, '#825044')
  for (const k of [-1, 1]) {
    box(p + k * 0.361, deck + 0.024, 2.01, 0.036, 0.064, 1.521, paint)
    box(p + k * 0.264, deck + 0.009, rail, 0.019, 0.019, 0.592, brass)
    for (let i = 0; i < 3; i++)
      tire(
        p + 0.394 * k,
        -0.201,
        1.55 + 0.52 * i,
        0.17,
        0.17,
        0.17,
        iron,
        0,
        Math.PI / 2,
      )
    drum(p + k * 0.282, deck + 0.055, 2.675, 0.026, 0.032, 0.105, iron, 8)
    oval(
      p + k * 0.282,
      deck + 0.108,
      2.675,
      0.049,
      0.05,
      0.049,
      k === 1 ? light('#78f3cd') : red,
    )
  }
  soft(p, 0.014, 1.511, 0.558, 0.28, 0.45, marine)
  soft(p, 0.173, 1.511, 0.495, 0.196, 0.397, paint)
  soft(p, 0.178, 1.511, 0.501, 0.106, 0.408, amber)
  for (const dx of [-1, 0, 1])
    box(p + dx * 0.14, 0.175, 1.718, 0.02, 0.128, 0.016, iron)
  slab(p, 0.282, 1.511, 0.59, 0.069, 0.495, teal)
  drum(p + 0.178, 0.382, 1.475, 0.05, 0.055, 0.166, iron, 10)
  drum(p + 0.178, 0.438, 1.475, 0.052, 0.053, 0.045, paint, 10)
  drum(p - 0.094, 0.416, 1.46, 0.013, 0.015, 0.234, iron, 8)
  oval(p - 0.094, 0.533, 1.46, 0.062, 0.068, 0.062, lamp)
  for (const k of [-1, 1])
    tire(p + k * 0.176, -0.216, 2.801, 0.16, 0.16, 0.16, iron)
  return { hull: model.finish(), lights: model.lights }
}
