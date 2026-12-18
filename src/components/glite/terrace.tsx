import { Miniature, StillLife, honey, ivory } from './miniature'
import { BaseShadow } from '../three/base-shadow'
import { Kickabout } from '../paths/kickabout'
import type { PathPin } from '../paths/pin'
import type { RugDesign } from '../marketdata/design'

function terrace() {
  const m = new Miniature()
  m.block('#66364a', [0, -0.226, 0], [3.35, 0.148, 1.73], 0.09)
  m.block('#bc6e44', [0, -0.134, 0], [3.44, 0.118, 1.79], 0.045)
  m.block('#e6a057', [0, -0.098, 0], [3.48, 0.045, 1.8], 0.018)
  for (let i = -3; i <= 3; i++)
    m.block(
      i % 2 ? '#d99770' : '#efaf87',
      [i * 0.49, -0.063, 0],
      [0.483, 0.055, 1.77],
      0.015,
    )
  for (let i = -4; i <= 4; i++) {
    m.block(
      i % 2 ? '#357771' : '#ab4052',
      [0.36 * i, -0.202, 0.887],
      [0.344, 0.113, 0.035],
      0.016,
    )
    m.oval(
      i % 2 ? honey : ivory,
      [0.36 * i, -0.202, 0.91],
      [0.033, 0.033, 0.024],
    )
  }
  return m.finish()
}

export function Terrace({
  link,
  paused,
  design,
}: {
  link: PathPin
  paused: boolean
  design: RugDesign
}) {
  return (
    <group position={[0.555, 0.028, 2.496]}>
      <StillLife build={terrace} />
      <BaseShadow width={4.32} depth={2.78} height={-0.43} />
      <Kickabout link={link} look={0.47} paused={paused} design={design} />
    </group>
  )
}
