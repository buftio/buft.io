import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as T from 'three'
import type { Model } from '@/three/clay/shaded/model'
import { ease, Halo, SetPiece, tau, type StageProps } from '../craft'

function crown(m: Model) {
  for (let j = 0; j < 24; j++) {
    const a = (j * tau) / 24
    const x = Math.sin(a),
      y = Math.cos(a)
    const r = j % 3 ? 0.301 : 0.39
    m.rod(
      '#ffaf3a',
      [x * 0.246, y * 0.246, 0.019],
      [x * r, y * r, 0.019],
      j % 3 ? 0.006 : 0.015,
      0.95,
    )
  }
  m.ring('#ffcf73', [0, 0, 0], 0.244, undefined, false, 1.47)
  m.ring('#af573a', [0, 0, 0.01], 0.191)
  m.oval('#ffbf35', [0, 0, 0], [0.171, 0.174, 0.13], undefined, 2)
  m.oval('#34203b', [0, 0, 0.126], [0.037, 0.152, 0.022])
  m.oval('#fffde1', [-0.025, 0.056, 0.149], [0.022, 0.024, 0.012], undefined, 2)
}

export function MawEye({ run }: StageProps) {
  const iris = useRef<T.Group>(null)
  const beam = useRef<T.Group>(null)
  useFrame(({ camera }) => {
    const t = run.view.settings.reduced ? 1 : run.beatTime
    const k = ease(t, 2.32, 6.21)
    const g = iris.current!
    g.quaternion.copy(camera.quaternion)
    g.rotateZ(t * 0.22)
    g.scale.y = 1 - 0.89 * (ease(t, 2.22, 2.38) - ease(t, 2.38, 2.63))
    beam.current!.rotation.z = -0.28 * Math.sin(Math.PI * k)
  })
  return (
    <>
      <group ref={iris}>
        <SetPiece build={crown} />
        <Halo at={[0, 0, -0.05]} size={1.32} strength={0.47} />
      </group>
      <group ref={beam}>
        <pointLight
          position-y={-1.17}
          color="#ffce76"
          intensity={3.7}
          distance={3.34}
        />
        <mesh position-y={-0.85}>
          <cylinderGeometry args={[0.033, 0.85, 1.7, 36, 1, true]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            side={T.DoubleSide}
            blending={T.AdditiveBlending}
            vertexShader={`varying float h,f;void main(){vec4 v=modelViewMatrix*vec4(position,1.);
          h=uv.y;f=abs(dot(normalMatrix*normal,normalize(v.xyz)));gl_Position=projectionMatrix*v;}`}
            fragmentShader={`varying float h,f;void main(){
          gl_FragColor=vec4(1.,.61,.14,.35*smoothstep(.0,.19,h)*pow(f,1.2));}`}
          />
        </mesh>
      </group>
    </>
  )
}
