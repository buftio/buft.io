'use client'

import { useEffect, useMemo } from 'react'
import {
  AdditiveBlending,
  Color,
  InstancedBufferGeometry,
  InstancedBufferAttribute,
  BufferAttribute,
} from 'three'

export type Glow = {
  position: [number, number, number]
  color: string
  radius: number
  strength: number
  bias?: number
}

// A moving object can slice a flat halo in two. Spread the same light
// through a shallow volume in the existing instanced draw, keeping the
// depth test so that a wall in front still hides all three layers.
function diffuseGlow(light: Glow) {
  const { radius, strength, bias = radius * 0.22 } = light
  return [0.08, 0.32, 0.57].map((depth, i) => ({
    ...light,
    bias: bias + depth * radius,
    strength: strength * (i === 1 ? 0.5 : 0.25),
  }))
}

function emitters(lights: Glow[]) {
  const centers = new Float32Array(lights.length * 3)
  const halos = new Float32Array(lights.length * 2)
  const colors = new Float32Array(lights.length * 3)
  const tint = new Color()
  lights.forEach(({ position, radius, bias, color, strength }, i) => {
    centers.set(position, i * 3)
    halos.set([radius, bias ?? radius * 0.22], i * 2)
    tint
      .set(color)
      .convertLinearToSRGB()
      .multiplyScalar(strength)
      .toArray(colors, i * 3)
  })
  const geometry = new InstancedBufferGeometry()
  geometry.instanceCount = lights.length
  geometry.setAttribute('position', new BufferAttribute(corners, 3))
  geometry.setIndex(new BufferAttribute(indices, 1))
  geometry.setAttribute('center', new InstancedBufferAttribute(centers, 3))
  geometry.setAttribute('halo', new InstancedBufferAttribute(halos, 2))
  geometry.setAttribute('tint', new InstancedBufferAttribute(colors, 3))
  return geometry
}

// One batch of soft, depth-tested halos. Shift the billboard just past
// its bulb in depth only, so even off-axis lights stay on their fixtures.
export function Practicals({
  lights,
  diffuse,
}: {
  lights: Glow[]
  diffuse?: boolean
}) {
  const geometry = useMemo(
    () => emitters(diffuse ? lights.flatMap(diffuseGlow) : lights),
    [lights, diffuse],
  )
  useEffect(() => () => geometry.dispose(), [geometry])
  if (!lights.length) return null
  return (
    <mesh
      geometry={geometry}
      frustumCulled={false}
      raycast={() => {}}
      renderOrder={5}
    >
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        premultipliedAlpha
        toneMapped={false}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}

const corners = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0])
const indices = new Uint16Array([0, 1, 2, 0, 2, 3])

const vertexShader = `
  attribute vec3 center, tint;
  attribute vec2 halo;
  varying vec2 offset;
  varying vec3 light;
  void main() {
    light = tint;
    offset = position.xy;
    float scale = length(modelViewMatrix[0].xyz);
    vec4 view = modelViewMatrix * vec4(center, 1.);
    view.xy += position.xy * scale * halo.x;
    gl_Position = projectionMatrix * view;
    view.z += halo.y * scale;
    vec4 front = projectionMatrix * view;
    gl_Position.z = front.z * gl_Position.w / max(.001, front.w);
  }
`

const fragmentShader = `
  varying vec2 offset;
  varying vec3 light;
  void main() {
    float falloff = max(0., 1. - length(offset));
    float cone = falloff * falloff;
    // A dim bulb over a transparent sky mustn't occlude that sky.
    vec3 radiance=light*cone*(.44+.56*cone*cone);
    gl_FragColor=vec4(radiance,.36*max(radiance.r,max(radiance.g,radiance.b)));
  }
`
