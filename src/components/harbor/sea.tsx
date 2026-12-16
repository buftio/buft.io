import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { ShaderMaterial } from 'three'

const vertexShader = `
  varying vec2 surface;
  varying vec2 observer;
  void main(){
    surface = vec2(position.x, -position.y);
    observer = normalize(vec2(viewMatrix[0].z, viewMatrix[2].z));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const fragmentShader = `
  varying vec2 surface;
  varying vec2 observer;
  uniform float time;

  float quay(vec2 p, vec2 size) {
    vec2 q = abs(p) - size;
    return max(q.x,q.y);
  }

  void main(){
    vec2 p = surface;
    float tide = sin(p.x*1.37 + p.y*1.93 + time*.39) + .7*sin(p.x*2.2 - p.y*5.12 - time*.58);
    float swell = sin(p.x*2.7 + p.y*7.1 + time*.72 + tide);
    float chop = sin(7.3*p.x - p.y*15. + 1.26*swell - time);
    float wave = sin(1.4*p.x + p.y*31. + chop*1.7 + tide*1.42 + time*1.6);
    float fleck = sin(-11.1*p.x + p.y*64. + wave*1.1 - time*1.9);
    float broken = smoothstep(.24, 1., wave + .38*fleck) * smoothstep(-.71,.82,chop);
    float glint = smoothstep(.85,1.,wave)*smoothstep(.68,1.,chop + .4*fleck);
    float nearPort = exp(-.031*dot(p,p));
    vec3 sea = mix(vec3(.024,.063,.16),vec3(.033,.29,.357),nearPort);
    sea += vec3(.009,.019,.033)*(swell + .45*chop + .12*fleck) + vec3(.021,.072,.109)*broken;
    sea += vec3(.23,.43,.46)*glint*nearPort;

    vec2 across = vec2(observer.y, -observer.x);
    float silver = dot(p, across) + .36*chop + .13*wave + 1.9;
    float moon = exp(-.41*silver*silver)*smoothstep(.5,4.9,-dot(p,observer));
    sea += vec3(.27,.47,.6)*moon*(.12+.42*broken+.94*glint);

    float shore = min(quay(p+vec2(1.15,.56),vec2(2.1,1.48)),
                      quay(p-vec2(2.54,-.18),vec2(.94,1.375)));
    shore = min(shore,quay(p-vec2(-1.27,1.93),vec2(1.81,.415)));
    sea = mix(vec3(.029,.065,.166),sea,smoothstep(-.06,.44,shore));
    sea += vec3(.05,.47,.46)*broken*(1.-smoothstep(.03,.13,abs(shore-.19+.05*chop)));

    float pier = max(abs(p.x+1.27)-1.79,0.) + abs(p.y-2.38);
    float lamps = smoothstep(.2,.97,cos((p.x+1.27)*12.15+chop*.8));
    vec2 beam = p-vec2(2.2,.42);
    float streak = dot(beam,across) + .18*chop + .08*swell;
    float beacon = exp(-10.*streak*streak-.17*dot(beam,beam))*smoothstep(.4,1.1,dot(beam,observer));
    float gold = beacon*(.21+broken+glint)+exp(-2.2*pier)*(.24+.9*broken)*(.19+.81*lamps);
    sea += vec3(1.,.58,.18)*gold;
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
