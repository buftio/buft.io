import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { useRef } from 'react'
import { ease, type Take } from './take'

const moon = `
  varying vec2 p;
  uniform float seconds,gain;
  float seed(vec2 p){
   vec3 u=fract(vec3(p.xyx)*vec3(.108,.137,.1521));
   u+=dot(u,u.zxy+32.1862);
   return fract((u.x+u.y)*u.z);
  }
  float noise(vec2 x){
   vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
   return mix(mix(seed(i),seed(i+vec2(1,0)),f.x),mix(seed(i+vec2(0,1)),seed(i+1.),f.x),f.y);
  }
  float stone(vec2 x){
   float h=0.,r=.5;
   for(int i=0;i<7;i++){
    h+=noise(x)*r;x=mat2(1.76,.92,-.92,1.76)*x+5.351;r*=.51;
   }
   return h;
  }
  void main(){
   vec2 q=p*3.8;
   float d=length(q);
   float a=atan(q.y,q.x);
   float light=stone(q*4.12)+.31*stone(q*31.83);
   float clouds=stone(q*vec2(1.31,4.21)+vec2(-.052*seconds,0.));
   float opacity=smoothstep(.352,.768,clouds+.093*(-q.y));
   float disc=(1.-smoothstep(.995,1.,d))*smoothstep(-.69,.64,q.y);
   float streaks=stone(vec2(a*52.,d*.61-seconds*.096));
   float ring=pow(.001/(.001+abs(1.-d)),.511);
   float b=(.17+.73*streaks)*exp(-max(0.,d-.893)*2.117);
   vec3 ice=mix(vec3(.351,.496,1.),vec3(1.41,1.231,.87),smoothstep(.351,.887,light));
   vec3 c=ice*disc*(.52+.36*light)+vec3(.87,.787,1.31)*ring;
   c+=vec3(.192,.271,.692)*b;
   c+=vec3(.599,.237,.19)*pow(max(0.,1.-abs(q.y+.24)),2.)*exp(-d*.58);
   c*=(1.-.73*opacity)*smoothstep(-.92,-.061,q.y)*(1.-smoothstep(2.61,3.793,d));
   gl_FragColor=vec4(c*gain,1.);
  }`
export function Penumbra({ take: t }: { take: Pick<Take, 's'> }) {
  const face = useRef<T.ShaderMaterial>(null)
  useFrame(() => {
    const u = face.current!.uniforms
    u.seconds.value = t.s
    u.gain.value = ease(t.s, 0.826, 2.568) * 1.393
  })
  return (
    <mesh position={[0.08, 3.866, -25]} frustumCulled={false}>
      <planeGeometry args={[34, 34]} />
      <shaderMaterial
        ref={face}
        transparent
        blending={T.AdditiveBlending}
        depthWrite={false}
        uniforms={{ gain: { value: 0 }, seconds: { value: 0 } }}
        vertexShader={`varying vec2 p;void main(){
    p=2.*uv-1.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`}
        fragmentShader={moon}
      />
    </mesh>
  )
}
