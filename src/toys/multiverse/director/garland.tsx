import type { Model } from '@/three/clay/shaded/model'
import { SetPiece } from '../stage/craft'
import { cable } from '../stage/ground'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { arc, ease, type Cue, type V } from './take'

export function festoon(left: V, right: V, count: number, drop: number): V[] {
  return Array.from({ length: count - 1 }, (_, i) => {
    const u = (i + 1) / count
    const p = arc(left, right, u)
    p[1] -= drop * 4 * u * (1 - u) + 0.21
    return p
  })
}
export function Garland({
  take,
  points,
  at,
  travel = 0.82,
  radius = 0.077,
}: Cue & {
  points: V[]
  at: number
  travel?: number
  radius?: number
}) {
  const bulbs = useRef<T.InstancedMesh>(null)
  const glow = useRef<T.InstancedMesh>(null)
  const lamp = useMemo(() => new T.Object3D(), [])
  const hue = useMemo(() => new T.Color(), [])
  useFrame(({ camera }) => {
    const lights = bulbs.current!,
      halos = glow.current!
    lamp.quaternion.copy(camera.quaternion)
    points.forEach((p, i) => {
      const age = take.s - at - (travel * i) / points.length
      const light =
        ease(age, -0.037, 0.095) *
        (1 + 0.808 * Math.exp(-Math.max(0, age - 0.09) * 5.69))
      lamp.position.set(...p)
      lamp.scale.setScalar(radius)
      lamp.updateMatrix()
      lights.setMatrixAt(i, lamp.matrix)
      hue.setRGB(
        0.033 + 6.9 * light,
        0.017 + 3.29 * light,
        0.034 + (i % 4 === 0 ? 1.3 : 0.54) * light,
      )
      lights.setColorAt(i, hue)
      lamp.scale.setScalar(radius * 10.97 * light)
      lamp.updateMatrix()
      halos.setMatrixAt(i, lamp.matrix)
    })
    lights.instanceMatrix.needsUpdate = halos.instanceMatrix.needsUpdate = true
    lights.instanceColor!.needsUpdate = true
  })
  return (
    <>
      <instancedMesh
        ref={bulbs}
        args={[undefined, undefined, points.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 14, 10]} />
        <meshBasicMaterial />
      </instancedMesh>
      <instancedMesh
        ref={glow}
        args={[undefined, undefined, points.length]}
        frustumCulled={false}
        renderOrder={36}
      >
        <planeGeometry />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={T.AdditiveBlending}
          vertexShader="varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}"
          fragmentShader="varying vec2 p;void main(){float d=dot(p,p);gl_FragColor=vec4(1.,.44,.109,.154*exp(-d*19.)+.23*exp(-d*73.));}"
        />
      </instancedMesh>
    </>
  )
}

const lines: [V, V][] = [
  [
    [-12.7, 6.14, -7.942],
    [12.7, 6.14, -7.942],
  ],
  [
    [-12.7, 6.78, -12],
    [0, 6.95, -12],
  ],
  [
    [0, 6.95, -12],
    [12.7, 6.78, -12],
  ],
  [
    [-12.7, 6.14, -7.942],
    [-12.7, 6.78, -12],
  ],
  [
    [12.7, 6.14, -7.942],
    [12.7, 6.78, -12],
  ],
]
function lighting(m: Model) {
  for (const d of [-1, 1]) {
    m.rod('#52384b', [d * 12.7, 0, -7.942], [d * 12.7, 6.14, -7.942], 0.083)
    m.rod('#52384b', [d * 12.7, 0, -12], [d * 12.7, 6.78, -12], 0.083)
  }
  lines.forEach(([a, b], i) =>
    cable(m, a, b, i ? 16 : 29, i ? 1.19 : 1.486, false),
  )
}
export function PitchLights({ take }: Cue) {
  return (
    <>
      <SetPiece build={lighting} />
      {lines.map(([a, b], i) => (
        <Garland
          key={i}
          take={take}
          at={-3}
          points={festoon(a, b, i ? 16 : 29, i ? 1.19 : 1.486)}
          radius={i ? 0.091 : 0.132}
        />
      ))}
    </>
  )
}
