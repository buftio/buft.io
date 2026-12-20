import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { ShaderMaterial } from 'three'
import type { StageProps } from './craft'

export const lid = `
    float upper=.29-.46*x*x+.015*sin(x*4.+1.)-.035*x+breath;
    float lower=-.233+.316*x*x-.035*x+.009*sin(x*8.);
    upper=mix(upper,lower-.015,shut);
    float rim=min(upper-p.y,p.y-lower);
`
const eye = `
  varying vec2 coord;
  uniform float t, aspect;
  float n(vec2 p) {
    vec3 k=fract(vec3(p.xyx)*.1031);
    k+=dot(k,k.yzx+33.33);
    return fract((k.x+k.y)*k.z);
  }
  float rough(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(n(i),n(i+vec2(1.,0.)),f.x),mix(n(i+vec2(0.,1.)),n(i+1.),f.x),f.y);
  }
  float lash(float x,float h,float a){
    return smoothstep(.1,.8,a)*(1.-smoothstep(.001,.009,abs(h+.007*sin(x*65.))));
  }
  void main(){
    vec2 p=coord*vec2(aspect,1.)*min(1.,1.18/aspect);
    float shut=smoothstep(4.86,5.28,t);
    float breath=.008*sin(t*.96);
    float x=p.x;
    ${lid}
    vec2 iris=p-vec2(-.048+.015*sin(.78*t),.062-.01*cos(t));
    float rad=length(iris);
    float angle=atan(iris.y,iris.x);
    float h=rough(p*vec2(44.,91.));
    vec3 normal=normalize(vec3(p, sqrt(max(.01,.99-dot(p,p)))));
    float lum=max(0.,dot(normal,normalize(vec3(-.52,-.3,.71))));
    vec3 white=mix(vec3(.034,.018,.047),vec3(.93,.55,.36),lum*.79);
    white*=.8+.2*h;
    white*=1.-.48*smoothstep(.376,.73,abs(x));
    float ray=rough(vec2(angle*68.,rad*5.))+.53*rough(vec2(angle*130.,rad*20.));
    vec3 color=mix(vec3(.056,.037,.045),vec3(.85,.394,.104),ray*.65);
    color*=.18+.95*smoothstep(.106,.167,rad)*(1.-smoothstep(.226,.295,rad));
    color+=vec3(.46,.22,.037)*exp(-abs(rad-.173)*44.)*ray;
    color=mix(vec3(.018,.012,.021),color,smoothstep(.125,.137,rad));
    color=mix(color,white,smoothstep(.293,.305,rad));
    color*=smoothstep(-.018,.127,upper-p.y);
    color*=.72+.28*smoothstep(.0,.15,p.y-lower);
    vec2 fire=iris+vec2(.052,.071);
    float y=fire.y+.056;
    float wave=sin(y*24.-t*5.6)+.5*sin(y*51.-t*8.);
    float w=(.17-y)*.27;
    float flame=smoothstep(-.024,.041,y)*(1.-smoothstep(.105,.19,y))*(1.-smoothstep(w*.34,w+.006,abs(fire.x+.019*wave)));
    color+=vec3(1.,.53,.105)*(flame*1.54+exp(-length(fire)*17.)*.91);
    color+=vec3(1.,.86,.68)*exp(-length((iris-vec2(.114,.047))*vec2(1.,2.4))*62.);
    color+=vec3(.61,.73,.85)*.59*exp(-abs(rad-.259)*86.)*smoothstep(.12,.22,iris.x);
    vec3 skin=mix(vec3(.063,.036,.052),vec3(.46,.183,.087),.55-.37*x+.22*h);
    skin*=.67+.35*rough(p*vec2(12.,44.));
    skin+=vec3(.215,.097,.047)*exp(-abs(rim+.061)*29.);
    skin*=1.-.85*exp(-abs(rim+.006)*82.);
    skin*=1.-.48*lash(x,p.y-upper-.073,abs(x)*2.);
    float lid=exp(-abs(rim+.015)*105.);
    vec3 face=mix(skin,color,smoothstep(.0,.007,rim));
    face+=vec3(.69,.39,.11)*lid*step(p.y,lower);
    float hood=smoothstep(.33,.84,abs(p.x*.94)+abs(p.y-.08*x)*1.28);
    face=mix(face,vec3(.041,.029,.046),hood);
    face*=1.-smoothstep(5.19,5.92,t);
    gl_FragColor=vec4(face,1.);
  }`
export function Blink({ run }: StageProps) {
  const mat = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({ t: { value: 0 }, aspect: { value: 1 } }),
    [],
  )
  useFrame(({ size }) => {
    if (!mat.current) return
    mat.current.uniforms.t.value = run.since - 30
    mat.current.uniforms.aspect.value = size.width / size.height
  })
  return (
    <mesh frustumCulled={false} renderOrder={999}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        depthTest={false}
        uniforms={uniforms}
        vertexShader={`varying vec2 coord;void main(){coord=position.xy;gl_Position=vec4(position.xy,0.,1.);}`}
        fragmentShader={eye}
      />
    </mesh>
  )
}
