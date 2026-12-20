import { ivory } from '../../three/clay/finishes'
import { glaze, join, oval, turned } from '@/cameos/lampwork/pottery'
import { SHELF_Y, type View } from './projection'

function pencil(color: string, length: number, tilt: number, offset: number) {
  return turned(
    [
      [0.056, 0, color],
      [0.056, length, color],
      [0.056, length + 0.01, '#f5c887'],
      [0.018, length + 0.15, ivory],
      [0.018, length + 0.155, '#342341'],
      [0, length + 0.22, '#342341'],
    ],
    8,
  )
    .rotateZ(tilt)
    .translate(offset, 0.37, 0)
}

const tools = join(
  turned([
    [0, 0, '#223b57'],
    [0.27, 0, '#223b57'],
    [0.32, 0.06, '#34737d'],
    [0.35, 0.44, '#4fada8'],
    [0.35, 0.47, ivory],
    [0.35, 0.54, ivory],
    [0.35, 0.56, '#357787'],
    [0.36, 0.7, '#337483'],
    [0.37, 0.74, '#ffc474'],
    [0.34, 0.77, ivory],
    [0.29, 0.75, '#644048'],
    [0.27, 0.56, '#35223b'],
    [0, 0.49, '#35223b'],
  ]),
  pencil('#ec5837', 0.89, 0.32, -0.085),
  pencil('#ffb32c', 1.09, 0.02, 0).translate(0, 0, -0.11),
  pencil('#a38acc', 0.81, -0.35, 0.085),
  oval(ivory, 0.033, 0.079, 0.022).translate(0.19, 0.32, 0.28),
)

const leaves = Array.from({ length: 15 }, (_, i) => {
  const a = i * 2.4
  const h = i / 15
  return oval(
    ['#397965', '#94c45b', '#51b087', '#76c191'][i % 4],
    0.142,
    0.39,
    0.1,
  )
    .rotateX(0.1 + h * 1.28)
    .translate(0, 1.06 - h * 0.25, 0.05 + h * 0.29)
    .rotateY(a)
})

const succulent = join(
  turned([
    [0, 0, '#842e37'],
    [0.25, 0, '#842e37'],
    [0.3, 0.04, '#c14839'],
    [0.39, 0.47, '#f27744'],
    [0.42, 0.49, '#a73430'],
    [0.44, 0.51, '#e59656'],
    [0.44, 0.59, ivory],
    [0.42, 0.63, ivory],
    [0.35, 0.62, '#572d39'],
    [0, 0.57, '#381d30'],
  ]),
  ...leaves,
  ...Array.from({ length: 5 }, (_, i) =>
    oval('#ff9368', 0.064, 0.063, 0.106)
      .translate(0, 1.43, 0.085)
      .rotateY(i * Math.PI * 0.4)
      .translate(0.1, 0, 0.03),
  ),
  oval('#ffde73', 0.08, 0.07, 0.08).translate(0.1, 1.47, 0.03),
)

export function ShelfProps({ view }: { view: View }) {
  const edge = view.span * 0.45
  return (
    <group position={[0, SHELF_Y, view.layout.shelfZ]} dispose={null}>
      <mesh
        geometry={tools}
        material={glaze}
        position={[-edge, 0, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={succulent}
        material={glaze}
        position={[edge, 0, 0]}
        castShadow
        receiveShadow
      />
    </group>
  )
}
