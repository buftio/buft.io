import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type { ShaderMaterial } from 'three'
import { shoreline, moonU } from './shoreline'

const vertexShader = `
  varying vec2 surface;
  varying vec2 observer;
  varying vec2 horizon;
  void main(){
    surface = vec2(position.x, -position.y);
    observer = normalize(vec2(viewMatrix[0].z, viewMatrix[2].z));
    float yaw = atan(observer.x,observer.y);
    float tilt = viewMatrix[1].z;
    horizon.x = dot(surface, vec2(observer.y,-observer.x)) / 23.6 + 0.5738 - yaw / 6.2831853;
    horizon.y = (-dot(surface,observer)-6.14-6.0*smoothstep(.54,.86,tilt))*tilt;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const fragmentShader = `
  varying vec2 surface;
  varying vec2 observer;
  varying vec2 horizon;
  uniform float time;
  uniform float night;
  uniform sampler2D skyline;

  float quay(vec2 p, vec2 size) {
    vec2 q = abs(p) - size;
    return max(q.x,q.y);
  }

  void main(){
    vec2 p = surface;
    if (horizon.y >= 0.) {
      vec3 sky = texture2D(skyline, vec2(horizon.x, horizon.y/5.9)).rgb;
      float dusk = night * (1.-smoothstep(.56,.82,sky.g));
      gl_FragColor = vec4(sky * mix(vec3(1.),vec3(.57,.75,1.),dusk),1.);
      return;
    }
    float tide = sin(p.x*1.37 + p.y*1.93 + time*.39) + .7*sin(p.x*2.2 - p.y*5.12 - time*.58);
    float swell = sin(p.x*2.7 + p.y*7.1 + time*.72 + tide);
    float chop = sin(7.3*p.x - p.y*15. + 1.26*swell - time);
    float wave = sin(1.4*p.x + p.y*31. + chop*1.7 + tide*1.42 + time*1.6);
    float fleck = sin(-11.1*p.x + p.y*64. + wave*1.1 - time*1.9);
    float broken = smoothstep(.24, 1., wave + .38*fleck) * smoothstep(-.71,.82,chop);
    float glint = smoothstep(.85,1.,wave)*smoothstep(.68,1.,chop + .4*fleck);
    float nearPort = exp(-.031*dot(p,p));
    vec3 sea = mix(vec3(.024,.063,.16),vec3(.033,.29,.357),nearPort);
    sea += vec3(.009,.019,.033)*(swell + .45*chop + .12*fleck) + vec3(.014,.053,.082)*broken;
    sea += vec3(.14,.28,.36)*glint*nearPort;

    vec2 across = vec2(observer.y, -observer.x);
    float silver = (fract(horizon.x-${moonU}+.5)-.5)*23.6 + .37*chop + .16*wave;
    float moon = exp(-.41*silver*silver)*smoothstep(.5,4.9,-dot(p,observer));
    sea += vec3(.88,.53,.33)*moon*(.07+.41*broken+.73*glint);
    float coast = exp(2.5 * horizon.y);
    sea = mix(sea,vec3(.196,.191,.34)+vec3(.29,.136,.045)*(broken+.2*fleck),coast);
    sea += vec3(.19,.123,.11)*exp(1.25*horizon.y)*(.55+glint+broken);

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
    vec2 mooring = abs(p-vec2(1.22,2.02))-vec2(.365,.769);
    float hull = length(max(mooring,vec2(0.)));
    sea *= .31+.69*smoothstep(.0,.27,hull);
    sea += vec3(.63,.28,.07)*exp(-5.*hull)*broken;
    gl_FragColor=vec4(sea*mix(vec3(1.),vec3(.87,.82,.99),night),1.);
  }
`

export function Sea({ reduced, night }: { reduced: boolean; night: boolean }) {
  const sea = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      night: { value: 0 },
      skyline: { value: shoreline() },
    }),
    [],
  )
  useEffect(() => () => uniforms.skyline.value.dispose(), [uniforms])
  useFrame((_, delta) => {
    if (!sea.current) return
    const live = sea.current.uniforms
    const dt = Math.min(delta, 0.06)
    if (!reduced) live.time.value += dt
    const goal = Number(night)
    live.night.value = reduced
      ? goal
      : live.night.value + (goal - live.night.value) * (1 - Math.exp(-dt * 4.8))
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
