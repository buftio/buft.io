import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Run } from '../run'
import { Traveller } from '../stage/cast'
import type { V } from './take'

export function Pilgrim({
  at,
  facing = Math.PI,
  size = 1,
  bow = 0,
}: {
  at: V
  facing?: number
  size?: number
  bow?: number
}) {
  const rig = useRef<T.Group>(null)
  const still = useMemo(() => new Run(), [])
  useLayoutEffect(() => {
    const blue = new T.ShaderMaterial({
      vertexShader: `
        varying float rim;
        #include <skinning_pars_vertex>
        void main(){
          #include <skinbase_vertex>
          #include <beginnormal_vertex>
          #include <skinnormal_vertex>
          #include <begin_vertex>
          #include <skinning_vertex>
          #include <project_vertex>
          vec3 n=normalize(normalMatrix*objectNormal);
          rim=1.-abs(dot(n,normalize(mvPosition.xyz)));
        }`,
      fragmentShader: `
        varying float rim;
        void main(){
          gl_FragColor=vec4(vec3(.001,.002,.009)+vec3(.29,.98,2.69)*pow(clamp(rim,0.,1.),3.),1.);
        }`,
    })
    rig.current!.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.material.dispose()
        o.material = blue
        o.castShadow = false
      }
    })
    return () => blue.dispose()
  }, [])
  useFrame(() => {
    if (bow) rig.current!.getObjectByName('Head')!.rotateX(bow)
  }, 3)
  return (
    <group ref={rig} position={at} scale={size} rotation-y={facing}>
      <Traveller run={still} other />
    </group>
  )
}
