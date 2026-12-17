import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  MathUtils,
  Object3D,
  type InstancedMesh,
  type ShaderMaterial,
} from 'three'
import { enginePosition, track } from './railway'
import type { ModelProps } from './kit'

type Pools = [number, number, number, number][]

// Keep the rails and the pavement under the lamps bright with one draw.
// Only the reflection on the metal rails moves with the engine.
export function Lamplight({
  game,
  reduced,
  pools,
}: ModelProps & { pools: Pools }) {
  const spots = useRef<InstancedMesh>(null)
  const shader = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ train: { value: 0 }, night: { value: 1 } }),
    [],
  )
  useLayoutEffect(() => {
    const mesh = spots.current!
    const plane = new Object3D()
    plane.rotation.x = -Math.PI / 2
    function place(
      i: number,
      x: number,
      y: number,
      z: number,
      w: number,
      d: number,
    ) {
      plane.position.set(x, y, z)
      plane.scale.set(w, d, 1)
      plane.updateMatrix()
      mesh.setMatrixAt(i, plane.matrix)
    }
    place(0, 2.35, 0.116, track, 3.32, 1.48)
    pools.forEach(([x, z, w, d], i) => place(i + 1, x, -0.041, z, w, d))
    mesh.instanceMatrix.needsUpdate = true
  }, [pools])
  useFrame((_, dt) => {
    if (!shader.current || !spots.current) return
    const u = shader.current.uniforms
    const goal = game.current.registered ? 0 : 1
    const level = reduced
      ? goal
      : MathUtils.damp(u.night.value, goal, 5, Math.min(0.05, dt))
    spots.current.visible = level > 0.01
    u.night.value = level
    u.train.value = enginePosition(reduced ? 0 : game.current.time)
  })
  return (
    <instancedMesh
      ref={spots}
      args={[undefined, undefined, pools.length + 1]}
      frustumCulled={false}
      raycast={() => {}}
    >
      <planeGeometry />
      <shaderMaterial
        ref={shader}
        uniforms={uniforms}
        depthWrite={false}
        premultipliedAlpha
        transparent
        vertexShader={`
          uniform float train;
          varying vec2 p;
          varying float moving;
          void main(){
            moving=float(gl_InstanceID==0);
            p=uv*2.-1.;
            vec4 at=instanceMatrix*vec4(position,1.);
            at.x+=train*moving;
            gl_Position=projectionMatrix*modelViewMatrix*at;
          }`}
        fragmentShader={`
          uniform float night;
          varying float moving;
          varying vec2 p;
          void main(){
            float a=1.-smoothstep(.02,.99,dot(p,p));
            float rail=moving*exp(-41.*abs(abs(p.y)-.39));
            float glow=(.21+.23*moving+.29*rail)*a*a*night;
            gl_FragColor=vec4(vec3(1.,.55,.16)*glow,.52*glow);
          }`}
      />
    </instancedMesh>
  )
}
