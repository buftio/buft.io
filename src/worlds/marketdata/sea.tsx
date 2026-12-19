import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { MathUtils, Vector4, type Group, type ShaderMaterial } from 'three'
import type { Channel } from './channel'
import { Pin, type PathPin } from '../../components/paths/pin'
import { shoreline, moonU, observatoryU } from './shoreline'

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
  uniform vec4 ship;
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
    vec2 offset=p-ship.xy;
    vec2 mooring = abs(mat2(ship.z,ship.w,-ship.w,ship.z)*offset)-vec2(.365,.769);
    float hull = length(max(mooring,vec2(0.)));
    sea *= .31+.69*smoothstep(.0,.27,hull);
    sea += vec3(.63,.28,.07)*exp(-5.*hull)*broken;
    vec2 office = p-vec2(5.19,5.21);
    float planks = quay(mat2(.993,.12,-.12,.993)*office+vec2(0.,.18),vec2(1.21,.73));
    sea *= .37+.63*smoothstep(.0,.42,planks);
    float glow = dot(office,across)+chop*.18+swell*.074;
    sea+=vec3(.97,.43,.114)*exp(-1.04*glow*glow-.17*dot(office,office))*smoothstep(.43,.77,dot(office,observer))*(.25+.69*broken+glint);
    gl_FragColor=vec4(sea*mix(vec3(1.),vec3(.87,.82,.99),night),1.);
  }
`

// Invert the shader's panorama at the dome. The sky is drawn on the
// far edge of the sea and the projected point must follow the same orbit.
function Dome({ link }: { link: PathPin }) {
  const town = useRef<Group>(null)
  useFrame(({ camera }) => {
    const matrix = camera.matrixWorld.elements
    const yaw = Math.atan2(matrix[8], matrix[10])
    const tilt = matrix[9]
    const x = (observatoryU - 0.5738 + yaw / (2 * Math.PI)) * 23.6
    const z =
      -6.14 -
      6 * MathUtils.smoothstep(tilt, 0.54, 0.86) -
      (27 * 5.9) / 512 / Math.max(0.01, tilt)
    const a = Math.cos(yaw),
      b = Math.sin(yaw)
    town.current!.position.set(x * a + z * b, x * b - z * a, 0)
  }, -0.1)
  return (
    <group ref={town}>
      <Pin link={link} />
    </group>
  )
}

export function Sea({
  lab,
  reduced,
  channel,
}: {
  reduced: boolean
  channel: Channel
  lab?: PathPin
}) {
  const sea = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      night: { value: 0 },
      ship: { value: new Vector4() },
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
    live.ship.value.set(
      channel.position.x,
      channel.position.z,
      Math.cos(channel.yaw),
      Math.sin(channel.yaw),
    )
    live.night.value = MathUtils.smoothstep(channel.age, 0.4, 3)
  })
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.33}>
      {lab && <Dome link={lab} />}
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
