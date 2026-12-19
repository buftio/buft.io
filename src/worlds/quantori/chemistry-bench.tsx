import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { type Group } from 'three'
import { Clay, clay } from '../../three/clay/primitives'
import { brass, ivory, plum } from '../../three/clay/finishes'

function Clipboard() {
  return (
    <group position={[0.315, 0.38, -0.08]} rotation={[-0.28, 0.26, -0.08]}>
      <Clay color="#a14f37" size={[0.53, 0.72, 0.065]} />
      <Clay color={ivory} size={[0.48, 0.66, 0.025]} position={[0, 0, 0.04]} />
      <Clay
        shape="torus"
        color={brass}
        size={[0.115, 0.135, 0.12]}
        position={[0, 0.347, 0.045]}
      />
      <Clay
        color={plum}
        size={[0.23, 0.073, 0.023]}
        position={[0, 0.296, 0.063]}
      />
      <Clay
        color={brass}
        size={[0.178, 0.031, 0.023]}
        position={[0, 0.296, 0.077]}
      />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.127, 0.04, 0.076]}>
          <Clay
            size={[0.16, 0.02, 0.016]}
            color="#80585d"
            position={[-s * 0.068, 0.041, 0]}
            rotation={[0, 0, -s * 0.55]}
          />
          <Clay
            shape="sphere"
            color={s === 1 ? '#db4938' : plum}
            size={0.092}
          />
        </group>
      ))}
      <Clay
        shape="sphere"
        color={plum}
        size={0.099}
        position={[0, 0.126, 0.078]}
      />
      <Clay
        color="#a2715c"
        size={[0.31, 0.015, 0.012]}
        position={[0, -0.122, 0.057]}
      />
      <Clay
        color="#a2715c"
        size={[0.23, 0.015, 0.012]}
        position={[-0.04, -0.189, 0.057]}
      />
    </group>
  )
}

function Fizz({ reduced }: { reduced: boolean }) {
  const stream = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!stream.current) return
    const t = reduced ? 0.6 : clock.elapsedTime
    for (const bubble of stream.current.children) {
      const seed = bubble.userData.seed
      const age = (t * 0.44 + seed * 0.29) % 1
      bubble.position.x = Math.sin(seed + age * 6) * age * 0.16
      bubble.position.y = age * 0.87
      bubble.scale.setScalar(
        Math.sin(age * Math.PI) * (seed % 2 ? 0.075 : 0.11),
      )
    }
  })
  return (
    <group ref={stream} position={[0, 0.89, 0]}>
      {[0, 1, 2, 3].map((seed) => (
        <group key={seed} userData={{ live: true, seed }}>
          <Clay
            shape="sphere"
            color={seed % 2 ? '#eec8ff' : '#75ffdf'}
            castShadow={false}
          />
        </group>
      ))}
    </group>
  )
}

export function ChemistryBench({
  filled,
  reduced,
  staffed,
}: {
  filled: boolean
  reduced: boolean
  staffed: boolean
}) {
  return (
    <group position={[0, 1.33, 0]}>
      {!staffed && <Clipboard />}
      <group position={[-0.23, 0, 0.09]} rotation={[0, 0.34, 0]}>
        <mesh material={clay('#d0f7ee')} position-y={0.298} castShadow>
          <cylinderGeometry args={[0.112, 0.348, 0.57, 24]} />
        </mesh>
        <Clay
          shape="cylinder"
          color="#d0f7ee"
          size={[0.22, 0.32, 0.22]}
          position={[0, 0.725, 0]}
        />
        <Clay
          shape="cylinder"
          color={brass}
          size={[0.297, 0.073, 0.297]}
          position={[0, 0.874, 0]}
        />
        <Clay
          shape="cylinder"
          color="#5c3433"
          size={[0.2, 0.02, 0.2]}
          position={[0, 0.91, 0]}
        />
        <mesh position-y={filled ? 0.229 : 0.128}>
          <cylinderGeometry
            args={[filled ? 0.175 : 0.255, 0.352, filled ? 0.426 : 0.224, 24]}
          />
          <meshStandardMaterial
            color={filled ? '#aa6df5' : '#25bdae'}
            roughness={0.19}
            emissive={filled ? '#8639bb' : '#117c86'}
          />
        </mesh>
        <Clay
          shape="cylinder"
          color="#aeebdd"
          size={[0.706, 0.052, 0.706]}
          position={[0, 0.032, 0]}
        />
        {[0.12, 0.24, 0.36].map((y) => (
          <Clay
            key={y}
            size={[0.095, 0.019, 0.015]}
            color={ivory}
            position={[0, y, 0.362 - y * 0.415]}
          />
        ))}
        <Clay
          shape="sphere"
          color="#f4ffe8"
          size={[0.041, 0.27, 0.044]}
          position={[-0.131, 0.282, 0.206]}
          rotation={[-0.38, 0, -0.24]}
        />
        {filled ? (
          <Fizz reduced={reduced} />
        ) : (
          <Clay
            shape="cylinder"
            color="#a95533"
            size={[0.194, 0.128, 0.194]}
            position={[0, 0.969, 0]}
          />
        )}
      </group>
    </group>
  )
}
