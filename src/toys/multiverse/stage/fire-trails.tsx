import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, DoubleSide, type ShaderMaterial } from 'three'
import type { StageProps } from './craft'

const project = `
  uniform vec3 fires[9];
  uniform float level;
  uniform float scale;
  varying vec2 point;
  varying float power;
  varying float seed;
  void main(){
    vec3 fire=fires[gl_InstanceID];
    point=uv;
    seed=fire.x*6.1+fire.y;
    power=cameraPosition.y>level?fire.z:0.;
    vec2 toEye=cameraPosition.xz-fire.xy;
    vec2 side=vec2(toEye.y,-toEye.x)/max(length(toEye),.001);
    float y=max(.01,cameraPosition.y-level);
    float depth=uv.y*2.62*scale;
    float f=depth/(depth+y);
    vec2 pos=fire.xy+f*toEye+side*(uv.x-.5)*2.34*scale*(1.-f);
    gl_Position=projectionMatrix*viewMatrix*vec4(pos.x,level+.012,pos.y,1.);
  }`
const caustics = `
  uniform float time;
  varying vec2 point;
  varying float power;
  varying float seed;
  void main(){
    if(power<.001)discard;
    float y=point.y;
    float flow=seed+y*123.+time*2.3;
    float tilt=sin(6.*point.x+12.*y+.62*time+seed);
    float ripple=.5*sin(flow+tilt*1.7)+.29*sin(flow*1.75+time+tilt)+.21*sin(flow*.51+time*1.6);
    float flake=smoothstep(.34,.57,ripple);
    float x=abs((point.x-.5)*2.+ripple*(.087+.17*y)+.051*tilt);
    float glint=exp(-x*7.1)*exp(-5.*abs(y-.34));
    float tongue=(1.-smoothstep(.036,.14+.062*flake,x+y*.105))*(1.-smoothstep(.37,.79,y));
    float pool=exp(-7.*x*x)*(.33+.9*flake);
    float light=(.45*pool+glint+.57*tongue)*(1.-smoothstep(.45,.99,y))*smoothstep(.01,.18,y);
    vec3 tint=mix(vec3(1.,.22,.035),vec3(1.,.84,.31),glint+.32*tongue);
    gl_FragColor=vec4(tint,light*power*(.63+.33*ripple+.44*flake));
  }`
type Props = StageProps & {
  wide: boolean
  level: number
  centers: number[][]
  brightness: (i: number) => number
}

export function FireTrails({ run, wide, level, centers, brightness }: Props) {
  const u = useMemo(
    () => ({
      level: { value: level },
      time: { value: 0 },
      scale: { value: wide ? 1 : 0.62 },
      fires: {
        value: new Float32Array(centers.flatMap(([x, z]) => [x, z, 0])),
      },
    }),
    [centers, level, wide],
  )
  const mat = useRef<ShaderMaterial>(null)
  useFrame(() => {
    if (!mat.current) return
    const { time, fires } = mat.current.uniforms
    time.value = run.view.settings.reduced ? 0 : run.t
    for (let i = 0; i < 9; i++) fires.value[3 * i + 2] = brightness(i)
  })
  return (
    <instancedMesh
      args={[undefined, undefined, 9]}
      frustumCulled={false}
      renderOrder={1}
    >
      <planeGeometry args={[1, 1, 1, 14]} />
      <shaderMaterial
        ref={mat}
        uniforms={u}
        vertexShader={project}
        fragmentShader={caustics}
        side={DoubleSide}
        forceSinglePass
        blending={AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </instancedMesh>
  )
}
