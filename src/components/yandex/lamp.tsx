import { ivory } from '../../three/clay/finishes'
import { Clay, Instanced, type Item } from '../../three/clay/primitives'

const ochre = '#d68b29'
const enamel = '#ffbc38'
const joint = '#633943'
const frame: Item[] = [
  { position: [0, 0.02, 0], scale: [0.73, 0.09, 0.73], color: joint },
  { position: [0, 0.08, 0], scale: [0.69, 0.09, 0.69], color: ochre },
  { position: [0, 0.133, 0], scale: [0.56, 0.04, 0.56], color: enamel },
  { position: [-0.15, 0.175, 0.1], scale: [0.086, 0.047, 0.086], color: joint },
]
for (const [x, y] of [
  [0, 0.19],
  [0.33, 0.89],
  [-0.32, 1.26],
]) {
  frame.push(
    {
      position: [x, y, 0],
      scale: [0.19, 0.15, 0.19],
      rotation: [Math.PI / 2, 0, 0],
      color: joint,
    },
    {
      position: [x, y, 0.08],
      scale: [0.12, 0.032, 0.12],
      rotation: [Math.PI / 2, 0, 0],
      color: enamel,
    },
    {
      position: [x, y, 0.1],
      scale: [0.054, 0.029, 0.054],
      rotation: [Math.PI / 2, 0, 0],
      color: ivory,
    },
  )
}
for (const side of [-1, 1]) {
  frame.push(
    {
      position: [0.165 + side * 0.048, 0.54, 0],
      scale: [0.052, 0.77, 0.052],
      rotation: [0, 0, -0.44],
      color: enamel,
    },
    {
      position: [0.005, 1.075 + side * 0.051, 0],
      scale: [0.052, 0.75, 0.052],
      rotation: [0, 0, 1.054],
      color: enamel,
    },
  )
}

export function DeskLamp({
  lit,
  toggle,
}: {
  lit: boolean
  toggle: () => void
}) {
  return (
    <group
      position={[3.4, 0.9, 1.14]}
      onClick={(event) => {
        event.stopPropagation()
        toggle()
      }}
    >
      <Instanced shape="cylinder" items={frame} />
      <group position={[-0.52, 0.89, 0.18]} rotation={[-0.49, 0, -0.47]}>
        <Clay
          shape="cylinder"
          color={ochre}
          size={[0.235, 0.19, 0.235]}
          position={[0, 0.349, 0]}
        />
        <mesh castShadow receiveShadow>
          <sphereGeometry
            args={[0.403, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshStandardMaterial color={enamel} roughness={0.87} />
        </mesh>
        <Clay
          shape="torus"
          color={ochre}
          size={[0.76, 0.76, 0.35]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.386, 24]} />
          <meshBasicMaterial
            color={lit ? '#ffce69' : '#915d39'}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, -0.016, 0]}>
          <sphereGeometry args={[0.15, 16, 10]} />
          <meshStandardMaterial
            color={ivory}
            emissive={lit ? '#ffedb6' : '#000000'}
            emissiveIntensity={2}
          />
        </mesh>
        <pointLight
          position={[0, -0.29, 0]}
          intensity={lit ? 3.6 : 0}
          color="#ffca76"
          distance={3.6}
        />
      </group>
    </group>
  )
}
