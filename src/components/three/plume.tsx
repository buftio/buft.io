import { useMemo } from 'react'
import type { MeshLambertMaterial } from 'three'

const diffuse: MeshLambertMaterial['onBeforeCompile'] = (shader) => {
  shader.vertexShader =
    'attribute float density; varying float vapor;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvapor=density;',
    )
  shader.fragmentShader =
    'varying float vapor;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `diffuseColor.a*=vapor*smoothstep(.13,.86,normal.z);
       #include <opaque_fragment>`,
    )
}

// One batch per set. Each puff grows as it thins, lit by the same lights
// as the roof or the train under it.
export function Plume({ count }: { count: number }) {
  const density = useMemo(() => new Float32Array(count), [count])
  return (
    <>
      <sphereGeometry args={[0.5, 10, 7]}>
        <instancedBufferAttribute
          attach="attributes-density"
          args={[density, 1]}
        />
      </sphereGeometry>
      <meshLambertMaterial
        color="#fff5ef"
        emissive="#634e60"
        emissiveIntensity={0.27}
        transparent
        depthWrite={false}
        onBeforeCompile={diffuse}
      />
    </>
  )
}
