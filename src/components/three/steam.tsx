'use client'

import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Matrix4, type InstancedMesh, type ShaderMaterial } from 'three'

type Vent = readonly [x: number, y: number, z: number, rise: number]

// Each wisp follows world up from its spout. Only its width faces the lens.
const vertex = `
  varying vec2 at;
  varying float phase;
  void main() {
    at = uv;
    phase = dot(instanceMatrix[3].xyz, vec3(3., 1., 2.));
    mat4 frame = modelViewMatrix * instanceMatrix;
    vec4 center = frame * vec4(0., uv.y, 0., 1.);
    center.x += position.x * length(frame[0].xyz);
    gl_Position = projectionMatrix * center;
  }
`

const fragment = `
  varying vec2 at;
  varying float phase;
  uniform float seconds;
  void main() {
    float y = at.y;
    float wave = 9. * y - 2.35 * seconds + phase;
    float drift = y * (.11 + .12 * sin(wave) + .08 * cos(wave * .62));
    float x = at.x - .5 - drift;
    float width = .042 + .095 * y;
    float ribbon = 1. - smoothstep(.0, width, abs(x));
    float curl = 1. - smoothstep(.0, width * 1.28, abs(x + .07 + .084 * sin(wave + .8)));
    float mist = (ribbon + .56 * curl) * (.54 + .18 * cos(wave * .84));
    float fade = smoothstep(0., .09, y) * (1. - smoothstep(.36, 1., y));
    gl_FragColor = vec4(1., .968, .90, mist * fade);
  }
`

export function Steam({
  vents,
  paused,
}: {
  vents: readonly Vent[]
  paused: boolean
}) {
  const batch = useRef<InstancedMesh>(null)
  const vapor = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ seconds: { value: 0 } }), [])
  useLayoutEffect(() => {
    const mesh = batch.current
    if (!mesh) return
    const matrix = new Matrix4()
    vents.forEach(([x, y, z, rise], i) => {
      matrix.makeScale(rise * 0.68, rise, 1).setPosition(x, y, z)
      mesh.setMatrixAt(i, matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [vents])
  useFrame((_, delta) => {
    if (!paused && vapor.current)
      vapor.current.uniforms.seconds.value += Math.min(delta, 0.08)
  })
  return (
    <instancedMesh
      ref={batch}
      name="tea-steam"
      args={[undefined, undefined, vents.length]}
      frustumCulled={false}
      raycast={() => {}}
    >
      <planeGeometry />
      <shaderMaterial
        ref={vapor}
        transparent
        depthWrite={false}
        toneMapped={false}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </instancedMesh>
  )
}
