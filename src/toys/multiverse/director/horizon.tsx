import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Cue, V } from './take'

const sky = `
  varying vec3 ray;
  uniform vec3 high, low, sun, glow;
  uniform float brightness, tick, stars;
  float hash(vec2 p) {
    vec3 r=fract(p.xyx*vec3(.1021,.1030,.0973));
    r+=dot(r,r.yzx+33.33);
    return fract((r.x+r.y)*r.z);
  }
  float noise(vec2 p) {
    vec2 cell=floor(p);
    vec2 f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),
      mix(hash(cell+vec2(0,1)),hash(cell+1.),f.x),f.y);
  }
  float mist(vec2 p){
    float n=0.;
    float a=.55;
    for(int i=0;i<6;i++){
      n+=a*noise(p);
      p=mat2(1.71,1.19,-1.19,1.71)*p+14.6;
      a*=.49;
    }
    return n;
  }
  void main(){
    vec3 v=normalize(ray);
    vec2 field=v.xz/(max(0.,v.y+.055)+.18);
    vec2 q=field*1.63+tick*vec2(.023,.007);
    float n=mist(q);
    float n2=mist(q*1.93+n);
    float cloud=smoothstep(.29,.78,n+.47*n2-.235);
    float rim=pow(1.-smoothstep(-.13,.72,v.y),2.3);
    float d=length(v-normalize(sun));
    float halo=exp(-d*4.4);
    vec3 color=mix(high,low,clamp(rim+.23*(n-.36),0.,1.));
    color+=glow*(halo*.9+exp(-d*18.)*2.1+(1.-smoothstep(.029,.032,d))*4.);
    color=mix(color,color*.21+(low*.58+glow*halo*1.17)*n2,cloud*.88);
    vec2 st=v.xz/(1.+max(-.2,v.y))*321.;
    float h=hash(floor(st));
    float star=smoothstep(.997,1.,h)*exp(-50.*dot(fract(st)-.5,fract(st)-.5));
    color+=vec3(.8,1.,1.53)*star*stars*(1.-cloud)*smoothstep(-.04,.16,v.y);
    gl_FragColor=vec4(color*brightness,1.);
  }`

export function Sky({
  take,
  high = '#121430',
  low = '#527eae',
  glow = '#8fa7eb',
  sun = [-0.32, 0.35, -1],
  stars = 1,
  brightness = 1,
}: Cue & {
  high?: string
  low?: string
  glow?: string
  sun?: V
  stars?: number
  brightness?: number
}) {
  const mat = useRef<T.ShaderMaterial>(null)
  useFrame(() => {
    mat.current!.uniforms.tick.value = take.run.t
  })
  return (
    <mesh renderOrder={-22} frustumCulled={false}>
      <sphereGeometry args={[95, 64, 36]} />
      <shaderMaterial
        ref={mat}
        uniforms={{
          high: { value: new T.Color(high) },
          low: { value: new T.Color(low) },
          sun: { value: new T.Vector3(...sun) },
          glow: { value: new T.Color(glow) },
          brightness: { value: brightness },
          stars: { value: stars },
          tick: { value: 0 },
        }}
        side={T.BackSide}
        depthWrite={false}
        vertexShader="varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}"
        fragmentShader={sky}
      />
    </mesh>
  )
}
