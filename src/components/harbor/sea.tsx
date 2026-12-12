import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { ShaderMaterial } from 'three'

const vertexShader = `
  varying vec2 surface;
  void main(){
    surface = vec2(position.x, -position.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const fragmentShader = `
  varying vec2 surface;
  uniform float time;

  float quay(vec2 p, vec2 size) {
    vec2 q = abs(p) - size;
    return max(q.x,q.y);
  }

  void main(){
    vec2 p = surface;
    float swell = sin(p.x*3. + p.y*9. + time*.72);
    float chop = sin(4.3*p.x - p.y*18. + swell - time);
    float wave = sin(1.4*p.x + p.y*30. + chop*1.7 + time*2.);
    float broken = smoothstep(.22, .98, wave) * smoothstep(-.92, .82, chop);
    float glint = smoothstep(.83,1.,wave)*smoothstep(.66,1.,chop);
    float nearPort = exp(-.028*dot(p,p));
    vec3 sea = mix(vec3(.041,.09,.185),vec3(.045,.31,.387),nearPort);
    sea += vec3(.015,.024,.032)*swell + vec3(.047,.078,.093)*broken;
    sea += vec3(.34,.41,.38)*glint*nearPort;

    float shore = min(quay(p+vec2(1.15,.56),vec2(2.1,1.48)),
                      quay(p-vec2(2.54,-.18),vec2(.94,1.375)));
    shore = min(shore,quay(p-vec2(-1.27,1.93),vec2(1.81,.415)));
    sea = mix(vec3(.108,.096,.205),sea,smoothstep(-.08,.37,shore));
    sea += vec3(.06,.22,.21)*broken*(1.-smoothstep(.035,.13,abs(shore-.13)));

    float pier = max(abs(p.x+1.27)-1.79,0.) + abs(p.y-2.38);
    float lamps = smoothstep(.2,.97,cos((p.x+1.27)*12.15+chop*.8));
    vec2 beam = p-vec2(2.2+.092*chop,1.27);
    float beacon = exp(-abs(beam.x)*3.95-abs(beam.y)*.96);
    float gold = beacon*(.29+broken+glint)+exp(-2.9*pier)*(.18+broken)*(.19+.81*lamps);
    sea += vec3(.98,.54,.19)*gold;
    gl_FragColor=vec4(sea,1.);
  }
`

export function Sea({ reduced }: { reduced: boolean }) {
  const sea = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ time: { value: 0 } }), [])
  useFrame((_, delta) => {
    if (!reduced && sea.current)
      sea.current.uniforms.time.value += Math.min(delta, 0.06)
  })
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.33}>
      <planeGeometry args={[128, 128]} />
      <shaderMaterial
        ref={sea}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}
