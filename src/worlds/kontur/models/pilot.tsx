import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, type Group } from 'three'
import { Clay, type ModelProps } from './kit'

const fur = '#ba7d44'
export function Pilot({ game, reduced }: ModelProps) {
  const head = useRef<Group>(null)
  const paw = useRef<Group>(null)
  useFrame(() => {
    if (!paw.current || !head.current || reduced) return
    const g = game.current
    const t = g.launched ? g.time - g.at.launched : 0
    const wave =
      MathUtils.smootherstep(t, 1.59, 2.08) *
      (1 - MathUtils.smootherstep(t, 3.01, 3.29))
    paw.current.rotation.z =
      -0.31 + wave * (1.374 + 0.45 * Math.sin((t - 1.85) * 12))
    head.current.rotation.set(
      -0.19 * (1 - wave),
      -0.28 + wave * 0.28,
      0.15 * wave,
    )
  })
  return (
    <group name="pilot" position={[0, -0.1, 0.248]}>
      <Clay
        shape="cylinder"
        color="#31485d"
        size={[0.402, 0.072, 0.402]}
        rotation-x={Math.PI / 2}
      />
      <Clay
        shape="torus"
        color="#f8b641"
        size={[0.39, 0.39, 0.45]}
        position={[0, 0, 0.038]}
      />
      <Clay
        shape="torus"
        color="#88543a"
        size={0.337}
        position={[0, 0, 0.023]}
      />
      <Clay
        shape="sphere"
        size={[0.172, 0.122, 0.082]}
        color="#52a89b"
        position={[-0.02, -0.099, 0.048]}
      />
      <group
        ref={head}
        name="teddy"
        userData={{ live: true }}
        position={[-0.02, 0.008, 0.06]}
      >
        <Clay shape="sphere" color={fur} size={[0.21, 0.19, 0.12]} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Clay
              shape="sphere"
              color={fur}
              size={[0.084, 0.09, 0.062]}
              position={[s * 0.087, 0.066, 0]}
            />
            <Clay
              shape="sphere"
              color="#ffc487"
              size={[0.056, 0.053, 0.021]}
              position={[s * 0.087, 0.066, 0.024]}
            />
            <Clay
              shape="sphere"
              color="#241c23"
              size={[0.024, 0.032, 0.018]}
              position={[s * 0.04, 0.007, 0.057]}
            />
            <Clay
              shape="sphere"
              color="#fff2dc"
              size={0.009}
              position={[s * 0.04 - 0.004, 0.013, 0.065]}
            />
          </group>
        ))}
        <Clay
          shape="sphere"
          color="#ffdfae"
          size={[0.1, 0.066, 0.046]}
          position={[0, -0.033, 0.055]}
        />
        <Clay
          shape="sphere"
          color="#302122"
          size={[0.034, 0.026, 0.018]}
          position={[0, -0.02, 0.079]}
        />
      </group>
      <group
        ref={paw}
        userData={{ live: true }}
        name="paw"
        position={[0.045, -0.088, 0.106]}
      >
        <Clay
          shape="sphere"
          color={fur}
          size={[0.105, 0.056, 0.048]}
          position={[0.05, 0, 0]}
        />
        <Clay
          shape="sphere"
          color={fur}
          size={[0.077, 0.069, 0.052]}
          position={[0.1, 0, 0]}
        />
        <Clay
          shape="sphere"
          color="#ffce90"
          size={[0.04, 0.036, 0.028]}
          position={[0.1, 0, 0.02]}
        />
      </group>
    </group>
  )
}
